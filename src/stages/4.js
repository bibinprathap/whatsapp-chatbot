import { setState } from '../storage.js';
import { receipt } from '../receipt.js';

export const stageFour = {
  exec({ from, message, state }) {
    state.stage = 5;
    setState(from, state);
    return '*ORDER REQUEST*\n' + receipt(state) + '\nPayment preference: ' + message +
      '\nPlease wait for an attendant to confirm the delivery fee.';
  },
};
