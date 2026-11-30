import { filterProducts, toggleCategory } from './catalog';

const products = [
  { id: 1, name: 'Água', categoryName: 'Bebidas' },
  { id: 2, name: 'Hambúrguer', categoryName: 'Pratos' },
];

it('toggles a category back to all', () => {
  expect(toggleCategory('ALL', 'Bebidas')).toBe('Bebidas');
  expect(toggleCategory('Bebidas', 'Bebidas')).toBe('ALL');
  expect(toggleCategory('Bebidas', 'ALL')).toBe('ALL');
});

it('filters by category and by name', () => {
  expect(filterProducts(products, { category: 'Bebidas', query: '' }).map((item) => item.id)).toEqual([1]);
  expect(filterProducts(products, { category: 'ALL', query: 'ham' }).map((item) => item.id)).toEqual([2]);
});
