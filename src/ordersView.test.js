import { ticketLines, visibleTickets } from './ordersView';

const now = new Date('2026-11-27T15:00:00');

it('hides concluded tickets on Todos and keeps today only', () => {
  const orders = [
    { id: 1, status: 'Novo Pedido', orderedAt: '2026-11-27T14:00:00' },
    { id: 2, status: 'Concluído', orderedAt: '2026-11-27T13:00:00' },
    { id: 3, status: 'Pronto', orderedAt: '2026-11-26T13:00:00' },
  ];
  expect(visibleTickets(orders, 'ALL', now).map((order) => order.id)).toEqual([1]);
  expect(visibleTickets(orders, 'COMPLETED', now).map((order) => order.id)).toEqual([2]);
});

it('keeps a removed item in the ticket with a strike mark', () => {
  expect(ticketLines([
    { id: 1, quantity: 1, name: 'Pudim', removed: true },
    { id: 2, quantity: 2, name: 'Água' },
  ])).toEqual([
    { id: 1, text: '1× Pudim', removed: true },
    { id: 2, text: '2× Água', removed: false },
  ]);
});
