export function receipt(state) {
  const cents = state.itens.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
  return [
    'Items: ' + state.itens.map(item => item.description).join(', '),
    'Subtotal: R$ ' + (cents / 100).toFixed(2),
    'Delivery fee: to be confirmed',
    'Address: ' + state.address,
  ].join('\n');
}
