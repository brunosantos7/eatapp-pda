import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFloor } from '../floor/context';
import { formatMoney } from '../money';
import { useOrderEvents } from '../hooks/useOrderEvents';
import { loadOpenTables, loadSession } from '../services/floorApi';

export default function TablesPage() {
  const { slug, sessionId } = useParams();
  const navigate = useNavigate();
  const { currency } = useFloor();
  const [tables, setTables] = useState([]);
  const [error, setError] = useState('');

  const reload = () => {
    if (sessionId) return;
    loadOpenTables()
      .then((data) => setTables(data || []))
      .catch(() => setError('Não foi possível ler as mesas.'));
  };

  useEffect(() => {
    reload();
  }, [sessionId]);
  useOrderEvents(reload);

  if (sessionId) {
    return <TableDetail sessionId={sessionId} currency={currency} onBack={() => navigate(`/${slug}/mesas`)} />;
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Mesas</h2>
      <p className="mt-1 text-sm text-gray-500">Sessões abertas.</p>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <ul className="mt-3 space-y-2">
        {tables.map((table) => (
          <li key={table.sessionId}>
            <button type="button" className="w-full rounded-2xl bg-white px-3 py-2 text-left" onClick={() => navigate(`/${slug}/mesas/${table.sessionId}`)}>
              <span className="flex justify-between text-sm font-semibold">
                <span>Mesa {(table.tableNumbers || [table.tableNumber]).join(', ')}</span>
                <span>{formatMoney(table.totalCents, currency)}</span>
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                {table.memberCount} pessoas · {table.ordersCount} pedidos
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!error && tables.length === 0 && <p className="mt-4 text-sm text-gray-500">Nenhuma sessão aberta.</p>}
    </section>
  );
}

function TableDetail({ sessionId, currency, onBack }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const reload = () => loadSession(sessionId).then(setDetail).catch(() => setError('Não foi possível abrir a conta.'));
  useEffect(() => {
    reload();
  }, [sessionId]);
  useOrderEvents(reload);
  const session = detail?.session;
  return (
    <section>
      <button type="button" className="min-h-11 text-sm font-semibold" onClick={onBack}>Voltar</button>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {session && (
        <>
          <h2 className="text-lg font-semibold">Mesa {(session.tableNumbers || [session.tableNumber]).join(', ')}</h2>
          <p className="text-sm text-gray-500">{session.memberCount} pessoas</p>
          <dl className="mt-3 space-y-1 rounded-2xl bg-white px-3 py-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(session.subtotalCents, currency)}</dd></div>
            <div className="flex justify-between"><dt>Taxa {session.serviceTaxPercent}%</dt><dd>{formatMoney(session.serviceFeeCents, currency)}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatMoney(session.totalCents, currency)}</dd></div>
          </dl>
          <h3 className="mt-4 text-sm font-semibold">Pessoas</h3>
          <ul className="mt-1 text-sm text-gray-700">
            {(detail.members || []).map((member) => (
              <li key={member.placedByStaff ? `staff-${member.name}` : member.id}>
                {member.placedByStaff ? `pedido por empregado ${member.name}` : `${member.name} · mesa ${member.tableNumber}`}
                {' · '}{formatMoney(member.subtotalCents, currency)}
              </li>
            ))}
          </ul>
          <h3 className="mt-4 text-sm font-semibold">Pedidos</h3>
          <ul className="mt-1 space-y-2">
            {(detail.orders || []).map((order) => (
              <li key={order.id} className="rounded-xl bg-white px-3 py-2 text-sm">
                <span className="font-medium">#{order.id} · {order.placedByName ? `pedido por empregado ${order.placedByName}` : (order.guestName || 'Cliente')}</span>
                <ul className="mt-1 text-gray-600">
                  {(order.items || []).map((item) => (
                    <li key={item.id} className={item.removed ? 'line-through' : ''}>
                      {item.quantity}× {item.name}
                      {item.removed ? ' · removido' : ''}
                      {item.observation ? ` · ${item.observation}` : ''}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
