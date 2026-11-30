export function productsIn(categories) {
  return (categories || []).flatMap((category) =>
    (category.products || []).map((product) => ({ ...product, categoryName: category.name })),
  );
}

export function toggleCategory(current, name) {
  if (!name || name === 'ALL' || current === name) return 'ALL';
  return name;
}

export function filterProducts(products, { query, category }) {
  const text = (query || '').trim().toLowerCase();
  return (products || []).filter((product) => {
    const inCategory = !category || category === 'ALL' || product.categoryName === category;
    const matches = !text || product.name.toLowerCase().includes(text);
    return inCategory && matches;
  });
}
