export function lineKey(productId, additionals, observation) {
  const extras = (additionals || [])
    .filter((extra) => extra.quantity > 0)
    .slice()
    .sort((left, right) => Number(left.id) - Number(right.id))
    .map((extra) => `${extra.id}:${extra.quantity}`)
    .join(',');
  return `${productId}|${extras}|${(observation || '').trim()}`;
}

export function lineUnitCents(line) {
  const extras = (line.additionals || []).reduce(
    (sum, extra) => sum + (Number(extra.priceCents) || 0) * (Number(extra.quantity) || 0),
    0,
  );
  return (Number(line.unitCents) || 0) + extras;
}

export function cartCount(lines) {
  return (lines || []).reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotalCents(lines) {
  return (lines || []).reduce((sum, line) => sum + lineUnitCents(line) * line.quantity, 0);
}

export function quantityOf(lines, productId) {
  return (lines || []).filter((line) => line.productId === productId).reduce((sum, line) => sum + line.quantity, 0);
}

export function plainQuantity(lines, productId) {
  const key = lineKey(productId, [], '');
  return (lines || []).find((line) => line.key === key)?.quantity || 0;
}

function upsert(lines, next) {
  const index = lines.findIndex((line) => line.key === next.key);
  if (index === -1) return [...lines, next];
  return lines.map((line, position) => (position === index ? { ...line, quantity: line.quantity + next.quantity } : line));
}

export function addPlain(lines, product, amount = 1) {
  if (amount < 1) return lines;
  return upsert(lines || [], {
    key: lineKey(product.id, [], ''),
    productId: product.id,
    name: product.name,
    unitCents: product.priceCents,
    quantity: amount,
    additionals: [],
    observation: '',
  });
}

export function addConfigured(lines, product, additionals, observation) {
  const chosen = (additionals || []).filter((extra) => extra.quantity > 0);
  const note = (observation || '').trim();
  return upsert(lines || [], {
    key: lineKey(product.id, chosen, note),
    productId: product.id,
    name: product.name,
    unitCents: product.priceCents,
    quantity: 1,
    additionals: chosen,
    observation: note,
  });
}

export function changeLine(lines, key, delta) {
  return (lines || [])
    .map((line) => (line.key === key ? { ...line, quantity: line.quantity + delta } : line))
    .filter((line) => line.quantity > 0);
}

export function setObservation(lines, key, observation) {
  const note = observation || '';
  const current = (lines || []).find((line) => line.key === key);
  if (!current) return lines || [];
  const nextKey = lineKey(current.productId, current.additionals, note);
  const rest = lines.filter((line) => line.key !== key && line.key !== nextKey);
  const existing = lines.find((line) => line.key === nextKey && line.key !== key);
  const quantity = current.quantity + (existing?.quantity || 0);
  return [...rest, { ...current, key: nextKey, observation: note.trim(), quantity }];
}

export function toOrderItems(lines) {
  return (lines || []).map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    observation: line.observation || null,
    additionals: (line.additionals || []).map((extra) => ({
      additionalId: extra.id,
      quantity: extra.quantity,
    })),
  }));
}
