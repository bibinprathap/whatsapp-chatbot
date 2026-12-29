import { setState } from '../storage.js';
import { receipt } from '../receipt.js';

export const stageThree = {
  async exec({ from, message, client, state }) {
    if (message === '*') {
      Object.assign(state, { stage: 0, itens: [], address: '' });
      setState(from, state);
      return 'Order canceled.';
    }
    state.address = message;
    state.stage = 4;
    setState(from, state);
    await client.sendMessage(from, { text: '*ORDER SUMMARY*\n' + receipt(state) });
    return 'How would you like to pay? Mention if you need change. Never send card details.';
  },
};
