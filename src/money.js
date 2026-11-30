export function formatMoney(cents, currency) {
  const amount = (Number(cents) || 0) / 100;
  if (!currency) {
    return amount.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return amount.toLocaleString('pt-PT', { style: 'currency', currency });
}
