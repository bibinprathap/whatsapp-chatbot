import { menu } from '../menu.js';
import { setState } from '../storage.js';
import { neighborhoods } from './neighborhoods.js';

export const stageOne = {
  exec({ from, message, state }) {
    if (message === '1') {
      const lines = Object.entries(menu).map(([id, item]) =>
        `${id} · ${item.description} — R$ ${item.price.toFixed(2)}`
      );
      state.stage = 2;
      setState(from, state);
      return ['*MENU*', ...lines, '', 'Send one product number at a time.'].join('\n');
    }
    if (message === '2') {
      return neighborhoods + '\n\n1 — Start an order\n0 — Talk to an attendant';
    }
    if (message === '0') {
      state.stage = 5;
      setState(from, state);
      return 'Automated replies paused. Please wait for an attendant.';
    }
    return 'Choose 1 for the menu, 2 for delivery rates or 0 for an attendant.';
  },
};
