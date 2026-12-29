import test, { after, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { format } from 'node:util';
import OpenAI from 'openai';

const from = 'synthetic-user@example.invalid';
const message = 'I want an apple for TestCustomer';
const address = '123 Fictional Street';

// Load storage only after switching to a disposable directory with no .env.
const logs = [];
const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'ordering-'));
process.chdir(dir);
delete process.env.OPENAI_API_KEY;
for (const method of ['log', 'warn', 'error']) {
  mock.method(console, method, (...args) => logs.push(format(...args)));
}
const { db } = await import('../src/db.js');
after(() => {
  db.close();
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
  for (const value of [from, 'TestCustomer', address]) {
    assert.ok(!logs.join('\n').includes(value), 'Customer data appeared in logs');
  }
});

test('server starts without a key and responds to menu navigation', async t => {
  const baileys = createRequire(import.meta.url)('@whiskeysockets/baileys');
  const replies = [];
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  t.mock.method(baileys, 'makeWASocket', () => ({
    ev: { on(event, handler) {
      if (event === 'messages.upsert') resolve(handler);
    } },
    sendMessage: async (_, { text }) => replies.push(text),
  }));
  await import('../src/server.js');
  const receive = await promise;
  for (const conversation of [message, '1', '#', '2', '1', '#', address, 'Cash']) {
    await receive({ messages: [{ key: { remoteJid: from }, message: { conversation } }] });
  }
  assert.match(replies[0], /MAKE A WISH/);
  assert.match(replies[1], /MENU/);
  assert.match(replies[2], /Choose an item/);
  assert.match(replies[6], /Subtotal: R\$ 12.00/);
  assert.match(replies[7], /How would you like to pay/);
  assert.match(replies[8], /Payment preference: Cash/);
});

test('recovery resumes the saved cart and checkout uses individual prices', async () => {
  const { stages } = await import('../src/stages.js');
  const { getState, setState } = await import('../src/storage.js');
  const state = { stage: 99, itens: [{ description: 'Tea', price: 3.25 }] };
  setState(from, state);
  stages[99].stage.exec({ from, state, message: 'yes' });
  assert.equal(getState(from).stage, 2);
  stages[2].stage.exec({ from, state, message: '1' });
  const { receipt } = await import('../src/receipt.js');
  assert.match(receipt(state), /R\$ 9\.25/);
});

test('blank keys disable extraction and AI results and errors stay private', async t => {
  const { NLOrderProcessor } = await import('../src/nlp/index.js');
  const { parseNaturalLanguageOrder } = await import('../src/nlp/openai.js');
  const create = t.mock.method(OpenAI.Chat.Completions.prototype, 'create', async () => {
    const order = { items: [{ id: '2', quantity: 1 }], address };
    const tool = { function: { name: 'create_order', arguments: JSON.stringify(order) } };
    return { choices: [{ message: { tool_calls: [tool] } }] };
  });
  process.env.OPENAI_API_KEY = '  ';
  assert.equal(new NLOrderProcessor().isEnabled(), false);
  assert.equal(await parseNaturalLanguageOrder(message, {}), null);
  assert.equal(create.mock.callCount(), 0);

  process.env.OPENAI_API_KEY = 'synthetic-key';
  const processor = new NLOrderProcessor();
  const client = { sendMessage: async () => {} };
  const state = { stage: 0 };
  const result = await processor.process({ from, message, client, state });
  assert.equal(result.handled, true);
  assert.equal(state.address, address);
  create.mock.mockImplementation(async () => { throw new Error(message); });
  assert.equal(await processor.process({ from, message, client, state: { stage: 0 } }), null);
  assert.ok(logs.some(line => line.includes('extraction failed')));
});
