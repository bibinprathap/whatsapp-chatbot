import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'whatsapp-order-'));
const from = 'sample@example.invalid';
const client = { sendMessage: async (_, { text }) => console.log('Shop ›', text) };
let db;
try {
  process.chdir(dir);
  const storage = await import('../src/storage.js');
  db = storage.db;
  const { stages } = await import('../src/stages.js');
  for (const message of ['Hi', '1', '2', '2', '1', '#', '10 Sample Street', 'Cash']) {
    console.log('\nBuyer ›', message);
    const state = storage.getState(from);
    const text = await stages[state.stage].stage.exec({ from, message, state, client });
    if (text) await client.sendMessage(from, { text });
  }
  assert.equal(storage.getState(from).stage, 5);
  console.log('\nDemo complete. No WhatsApp messages or API calls were made.');
} finally {
  db?.close();
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
}
