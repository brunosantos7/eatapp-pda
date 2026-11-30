export function orderCode(status) {
  if (status === 'Concluído' || status === 'Concluido' || status === 'COMPLETED') return 'COMPLETED';
  if (status === 'Em Progresso' || status === 'Em preparo' || status === 'IN_PROGRESS') return 'IN_PROGRESS';
  if (status === 'Pronto' || status === 'READY') return 'READY';
  return 'NEW';
}

export function statusLabel(code) {
  if (code === 'COMPLETED') return 'Concluído';
  if (code === 'IN_PROGRESS') return 'Em preparo';
  if (code === 'READY') return 'Pronto';
  return 'Novo';
}

export function toApiStatus(code) {
  if (code === 'COMPLETED') return 'Concluído';
  if (code === 'IN_PROGRESS') return 'Em Progresso';
  if (code === 'READY') return 'Pronto';
  return 'Novo Pedido';
}

export function isToday(iso, now = new Date()) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return false;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return time >= start.getTime() && time < end.getTime();
}

export function ticketLines(items) {
  return (items || []).map((item) => ({
    id: item.id,
    text: `${item.quantity}× ${item.name}`,
    removed: Boolean(item.removed),
  }));
}

export function visibleTickets(orders, filter, now = new Date()) {
  const today = (orders || []).filter((order) => isToday(order.orderedAt || order.createdAt, now));
  if (!filter || filter === 'ALL') {
    return today.filter((order) => orderCode(order.status) !== 'COMPLETED');
  }
  return today.filter((order) => orderCode(order.status) === filter);
}

export function elapsedLabel(iso, now = Date.now()) {
  const mins = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (Number.isNaN(mins)) return '';
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h`;
}
