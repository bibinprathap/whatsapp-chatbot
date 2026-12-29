const thread = document.querySelector('#thread');
const choices = document.querySelector('#choices');
const next = document.querySelector('#next');
const products = ['Apple', 'Milk', 'Tomato'];
const counts = new Map();
const money = n => 'R$ ' + (n * 6).toFixed(2);

function say(text, mine = false) {
  const bubble = document.createElement('div');
  bubble.className = mine ? 'bubble mine' : 'bubble';
  bubble.textContent = text;
  thread.append(bubble);
  while (thread.childElementCount > 12) thread.firstChild.remove();
  thread.scrollTop = thread.scrollHeight;
}

function action(text, handler) {
  next.textContent = text;
  next.onclick = handler;
}

function update() {
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  next.disabled = !total;
  action(total ? 'Checkout · ' + money(total) : 'Pick a product to start', () => {
    choices.replaceChildren();
    say('#', true);
    say('Where should we deliver your order?');
    action('Use sample address →', () => {
      say('10 Sample Street', true);
      const lines = [...counts].map(([name, count]) => count + ' × ' + name + '  ·  ' + money(count));
      say(['Order summary', ...lines, 'Subtotal  ·  ' + money(total), 'Delivery fee to be confirmed'].join('\n'));
      action('Try another order ↻', reset);
    });
  });
}

function reset() {
  counts.clear();
  thread.replaceChildren();
  choices.replaceChildren();
  say('Hello! Can I see the menu?', true);
  say('Welcome to Market Street! Pick a product below. Tap again to add another.');
  say('🍎  Apple     ·  R$ 6.00\n🥛  Milk        ·  R$ 6.00\n🍅  Tomato  ·  R$ 6.00');
  for (const name of products) {
    const button = document.createElement('button');
    button.textContent = '+ ' + name;
    button.onclick = () => {
      const n = (counts.get(name) || 0) + 1;
      counts.set(name, n);
      say('+ ' + name, true);
      say(name + ' added. You have ' + n + ' in your cart.');
      update();
    };
    choices.append(button);
  }
  update();
}
document.querySelector('#reset').onclick = reset;
reset();
