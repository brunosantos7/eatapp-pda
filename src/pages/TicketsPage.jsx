import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFloor } from '../floor/context';
import { formatMoney } from '../money';
import { elapsedLabel, orderCode, statusLabel, ticketLines, toApiStatus, visibleTickets } from '../ordersView';
import { useOrderEvents } from '../hooks/useOrderEvents';
import { loadOrders, removeOrderItem, restoreOrderItem, updateOrderStatus } from '../services/floorApi';
import { readTicketFilter, writeTicketFilter } from '../ticketFilter';

const FILTERS = [
  ['ALL', 'Todos'],
  ['NEW', 'Novos'],
  ['IN_PROGRESS', 'Em preparo'],
  ['READY', 'Prontos'],
  ['COMPLETED', 'Concluídos'],
];

const MOVES = ['NEW', 'IN_PROGRESS', 'READY', 'COMPLETED'];

export default function TicketsPage() {
  const { slug, orderId } = useParams();
  const navigate = useNavigate();
  const { currency } = useFloor();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState(readTicketFilter);
  const [now, setNow] = useState(() => Date.now());

  const reload = () => loadOrders().then(setOrders).catch(() => setError('Não foi possível ler os tickets.'));

  useEffect(() => {
    reload();
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useOrderEvents(reload);

  const selected = orders.find((order) => String(order.id) === orderId);
  const rows = visibleTickets(orders, filter, new Date(now));

  if (orderId) {
    return (
      <TicketDetail
        order={selected}
        currency={currency}
        missing={!selected && !error}
        onBack={() => navigate(`/${slug}/tickets`)}
        onChanged={reload}
      />
    );
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Tickets</h2>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(([code, label]) => (
          <button
            key={code}
            type="button"
            className={`min-h-9 shrink-0 rounded-full px-3 text-sm font-semibold ${filter === code ? 'bg-primary-500 text-white' : 'bg-white text-gray-600'}`}
            onClick={() => {
              setFilter(code);
              writeTicketFilter(code);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <ul className="mt-3 space-y-2">
        {rows.map((order) => {
          const code = orderCode(order.status);
          return (
            <li key={order.id}>
              <button type="button" className="w-full rounded-2xl bg-white px-3 py-2 text-left" onClick={() => navigate(`/${slug}/tickets/${order.id}`)}>
                <span className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold">#{order.id} · Mesa {order.table}</span>
                  <span className="text-gray-500">{code === 'COMPLETED' ? statusLabel(code) : elapsedLabel(order.orderedAt || order.createdAt, now)}</span>
                </span>
                <span className="mt-1 block text-xs font-semibold text-primary-600">{statusLabel(code)}</span>
                <span className="mt-1 block text-xs leading-5 text-gray-600">
                  {ticketLines(order.items).length === 0 ? 'Sem itens' : ticketLines(order.items).map((item, index) => (
                    <span key={item.id}>
                      {index > 0 ? ' · ' : ''}
                      <span className={item.removed ? 'line-through' : ''}>{item.text}</span>
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!error && rows.length === 0 && <p className="mt-4 text-sm text-gray-500">Nenhum ticket neste filtro.</p>}
    </section>
  );
}

function TicketDetail({ order, currency, onBack, onChanged }) {
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState('');
  const [confirmKitchen, setConfirmKitchen] = useState(false);
  if (!order) {
    return (
      <section>
        <button type="button" className="min-h-11 text-sm font-semibold" onClick={onBack}>Voltar</button>
        <p className="mt-3 text-sm text-gray-500">Este ticket não está na lista de hoje.</p>
      </section>
    );
  }
  const code = orderCode(order.status);
  const move = async (next) => {
    setMessage('');
    try {
      await updateOrderStatus(order.id, toApiStatus(next));
      await onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Não foi possível mudar o estado.');
    }
  };
  const remove = async (item) => {
    try {
      await removeOrderItem(order.id, item.id, { reason: reason.trim() || null, confirmKitchen });
      setPending(null);
      setReason('');
      setConfirmKitchen(false);
      await onChanged();
    } catch (err) {
      if (err.response?.data?.message === 'KITCHEN_STARTED') {
        setConfirmKitchen(true);
        setPending(item);
        setMessage('A cozinha já começou. Confirma para tirar.');
        return;
      }
      setMessage(err.response?.data?.message || 'Não foi possível tirar o item.');
    }
  };
  const restore = async (item) => {
    setMessage('');
    try {
      await restoreOrderItem(order.id, item.id);
      await onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Não foi possível devolver o item.');
    }
  };

  return (
    <section>
      <button type="button" className="min-h-11 text-sm font-semibold" onClick={onBack}>Voltar</button>
      <h2 className="text-lg font-semibold">Pedido #{order.id}</h2>
      <p className="text-sm text-gray-500">
        Mesa {order.table} · {statusLabel(code)}
        {order.placedByName ? ` · empregado ${order.placedByName}` : ''}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {MOVES.map((next) => (
          <button
            key={next}
            type="button"
            className={`min-h-11 rounded-xl text-sm font-semibold ${code === next ? 'bg-primary-500 text-white' : 'bg-white'}`}
            onClick={() => move(next)}
          >
            {next === 'COMPLETED' ? 'Concluir' : statusLabel(next)}
          </button>
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {(order.items || []).map((item) => (
          <li key={item.id} className="flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-sm">
            <div className={`min-w-0 flex-1 ${item.removed ? 'text-gray-400 line-through' : ''}`}>
              <span className="font-medium">{item.quantity}× {item.name}</span>
              {item.observation && <span className="block text-gray-500">{item.observation}</span>}
              {(item.additionals || []).length > 0 && (
                <span className="block text-gray-500">{item.additionals.map((extra) => `${extra.quantity}× ${extra.question}`).join(', ')}</span>
              )}
            </div>
            <span className={`pt-1 ${item.removed ? 'text-gray-400 line-through' : ''}`}>{formatMoney(item.priceCents * item.quantity, currency)}</span>
            {item.removed ? (
              <button type="button" aria-label={`Devolver ${item.name}`} onClick={() => restore(item)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-500">
                <RevertIcon />
              </button>
            ) : (
              <button type="button" aria-label={`Tirar ${item.name}`} onClick={() => remove(item)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-400">
                <RemoveIcon />
              </button>
            )}
          </li>
        ))}
      </ul>
      {pending && (
        <label className="mt-3 block text-sm">
          Motivo
          <input className="mt-1 min-h-11 w-full rounded-xl border border-gray-200 px-3" value={reason} onChange={(event) => setReason(event.target.value)} />
          <button type="button" className="mt-2 min-h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800" onClick={() => remove(pending)}>
            {confirmKitchen ? 'Confirmar e tirar' : 'Tirar item'}
          </button>
        </label>
      )}
      {message && <p className="mt-3 text-sm text-gray-700">{message}</p>}
    </section>
  );
}

function RemoveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function RevertIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 14 4 9l5-5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h10.5a5.5 5.5 0 0 1 0 11H12" />
    </svg>
  );
}
