import { addConfigured, addPlain, cartTotalCents, changeLine, lineKey, plainQuantity } from './cart';

const burger = { id: 1, name: 'Hambúrguer', priceCents: 1000 };
const cheese = { id: 9, question: 'Queijo', priceCents: 200, quantity: 1 };

it('stacks a plain product on one line', () => {
  const once = addPlain([], burger);
  const twice = addPlain(once, burger);
  expect(twice).toHaveLength(1);
  expect(twice[0].quantity).toBe(2);
  expect(plainQuantity(twice, 1)).toBe(2);
});

it('keeps two configurations of the same product apart', () => {
  const plain = addPlain([], burger);
  const withCheese = addConfigured(plain, burger, [cheese], 'sem cebola');
  expect(withCheese).toHaveLength(2);
  expect(lineKey(1, [cheese], 'sem cebola')).not.toBe(lineKey(1, [], ''));
});

it('adds the extra to the price and drops a line at zero', () => {
  const lines = addConfigured([], burger, [cheese], '');
  expect(cartTotalCents(lines)).toBe(1200);
  expect(changeLine(lines, lines[0].key, -1)).toEqual([]);
});
