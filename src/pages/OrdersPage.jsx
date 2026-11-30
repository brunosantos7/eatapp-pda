import { useEffect, useMemo, useState } from 'react';
import { addConfigured, addPlain, cartCount, cartTotalCents, changeLine, lineUnitCents, plainQuantity, quantityOf, setObservation, toOrderItems } from '../cart';
import { filterProducts, productsIn, toggleCategory } from '../catalog';
import { CartIcon } from '../components/Icons';
import { useFloor } from '../floor/context';
import { formatMoney } from '../money';
import { createOrder, loadMenu } from '../services/floorApi';

export default function OrdersPage() {
  const { restaurant, currency } = useFloor();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [lines, setLines] = useState([]);
  const [configuring, setConfiguring] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [table, setTable] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');

  useEffect(() => {
    let active = true;
    loadMenu(restaurant.id)
      .then((data) => {
        if (active) setCategories(data || []);
      })
      .catch(() => {
        if (active) setError('Não foi possível ler o cardápio.');
      });
    return () => {
      active = false;
    };
  }, [restaurant.id]);

  const products = useMemo(() => productsIn(categories), [categories]);
  const visible = filterProducts(products, { query, category });
  const names = [...new Set(categories.map((item) => item.name))].sort((left, right) => left.localeCompare(right, 'pt'));
  const choose = (name) => {
    setCategory((current) => toggleCategory(current, name));
    setFiltersOpen(false);
  };
  const count = cartCount(lines);
  const money = (cents) => formatMoney(cents, currency);

  const add = (product) => {
    if ((product.additionals || []).length > 0) {
      setConfiguring(product);
      return;
    }
    setLines((current) => addPlain(current, product));
  };

  const removePlain = (product) => {
    const key = lines.find((line) => line.productId === product.id && line.additionals.length === 0 && !line.observation)?.key;
    if (!key) return;
    setLines((current) => changeLine(current, key, -1));
  };

  const send = async () => {
    const tableNumber = Number(table);
    if (!tableNumber) {
      setSent('Indica a mesa.');
      return;
    }
    setSending(true);
    setSent('');
    try {
      const order = await createOrder({ table: tableNumber, items: toOrderItems(lines) });
      setLines([]);
      setCartOpen(false);
      setSent(`Pedido #${order.id} enviado para a mesa ${tableNumber}.`);
    } catch (err) {
      setSent(err.response?.data?.message || 'Não foi possível enviar.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section>
      <h2 className="text-lg font-semibold">Pedidos</h2>
      <input
        className="mt-3 min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm"
        placeholder="Procurar produto"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={`min-h-9 rounded-full px-3 text-sm font-semibold ${category === 'ALL' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600'}`}
          onClick={() => choose('ALL')}
        >
          Todos
        </button>
        {category !== 'ALL' && (
          <button type="button" className="min-h-9 rounded-full bg-primary-500 px-3 text-sm font-semibold text-white" onClick={() => choose(category)}>
            {category}
          </button>
        )}
        <button type="button" className="min-h-9 rounded-full bg-white px-3 text-sm font-semibold text-gray-700" onClick={() => setFiltersOpen(true)}>
          Filtros
        </button>
      </div>
      {filtersOpen && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/30">
          <div className="max-h-[70%] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-4 pb-8">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Filtros</h3>
              <button type="button" className="min-h-11 min-w-11 text-lg" aria-label="Fechar filtros" onClick={() => setFiltersOpen(false)}>×</button>
            </div>
            <ul className="mt-2">
              {names.map((name) => (
                <li key={name}>
                  <button type="button" className="min-h-11 w-full text-left text-sm font-medium" onClick={() => choose(name)}>
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {sent && <p className="mt-3 text-sm text-gray-700">{sent}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {visible.map((product) => {
          const qty = quantityOf(lines, product.id);
          const plain = plainQuantity(lines, product.id);
          return (
            <article key={product.id} className="flex min-h-28 flex-col justify-between rounded-2xl bg-white p-3">
              <div>
                <h3 className="text-sm font-semibold leading-5">{product.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{money(product.priceCents)}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <button type="button" className="min-h-11 min-w-11 rounded-full bg-gray-100 text-lg" aria-label={`Tirar ${product.name}`} onClick={() => removePlain(product)} disabled={plain < 1}>
                  −
                </button>
                <span className="text-sm font-semibold">{qty}</span>
                <button type="button" className="min-h-11 min-w-11 rounded-full bg-primary-500 text-lg text-white" aria-label={`Adicionar ${product.name}`} onClick={() => add(product)}>
                  +
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {count > 0 && !cartOpen && (
        <button
          type="button"
          className="fixed bottom-20 right-4 z-20 flex min-h-12 items-center gap-2 rounded-full bg-primary-500 px-4 text-sm font-semibold text-white shadow-lg"
          onClick={() => setCartOpen(true)}
        >
          <CartIcon />
          {count} · {money(cartTotalCents(lines))}
        </button>
      )}
      {configuring && (
        <ConfigureSheet
          product={configuring}
          money={money}
          onClose={() => setConfiguring(null)}
          onAdd={(additionals, observation) => {
            setLines((current) => addConfigured(current, configuring, additionals, observation));
            setConfiguring(null);
          }}
        />
      )}
      {cartOpen && (
        <CartSheet
          lines={lines}
          money={money}
          table={table}
          sending={sending}
          onTable={setTable}
          onChange={(key, delta) => setLines((current) => changeLine(current, key, delta))}
          onNote={(key, note) => setLines((current) => setObservation(current, key, note))}
          onClose={() => setCartOpen(false)}
          onSend={send}
        />
      )}
    </section>
  );
}

function ConfigureSheet({ product, money, onClose, onAdd }) {
  const [counts, setCounts] = useState({});
  const [note, setNote] = useState('');
  const additionals = (product.additionals || []).map((extra) => ({
    ...extra,
    quantity: counts[extra.id] || 0,
  }));
  const extraCents = additionals.reduce((sum, extra) => sum + extra.priceCents * extra.quantity, 0);

  return (
    <Sheet title={product.name} onClose={onClose}>
      <p className="text-sm text-gray-500">Os adicionais são opcionais. A observação fica nesta unidade.</p>
      <ul className="mt-3 space-y-2">
        {additionals.map((extra) => (
          <li key={extra.id} className="flex items-center justify-between gap-2 text-sm">
            <span>
              {extra.question}
              <span className="block text-gray-500">{extra.priceCents ? `+ ${money(extra.priceCents)}` : 'grátis'}</span>
            </span>
            <span className="flex items-center gap-2">
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-gray-100" onClick={() => setCounts((current) => ({ ...current, [extra.id]: Math.max(0, (current[extra.id] || 0) - 1) }))}>−</button>
              <span className="w-4 text-center">{extra.quantity}</span>
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-gray-100" onClick={() => setCounts((current) => ({ ...current, [extra.id]: (current[extra.id] || 0) + 1 }))}>+</button>
            </span>
          </li>
        ))}
      </ul>
      <label className="mt-3 block text-sm font-medium">
        Observação
        <textarea className="mt-1 min-h-16 w-full rounded-xl border border-gray-200 px-3 py-2" maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <button type="button" className="mt-3 min-h-11 w-full rounded-xl bg-primary-500 text-sm font-semibold text-white" onClick={() => onAdd(additionals, note)}>
        Adicionar · {money(product.priceCents + extraCents)}
      </button>
    </Sheet>
  );
}

function CartSheet({ lines, money, table, sending, onTable, onChange, onNote, onClose, onSend }) {
  return (
    <Sheet title="Pedido" onClose={onClose}>
      <label className="block text-sm font-medium">
        Mesa
        <input className="mt-1 min-h-11 w-full rounded-xl border border-gray-200 px-3" inputMode="numeric" value={table} onChange={(event) => onTable(event.target.value)} />
      </label>
      <ul className="mt-3 space-y-3">
        {lines.map((line) => (
          <li key={line.key} className="text-sm">
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium">
                {line.quantity}× {line.name}
                {line.additionals.length > 0 && (
                  <span className="block font-normal text-gray-500">
                    {line.additionals.map((extra) => `${extra.quantity}× ${extra.question}`).join(', ')}
                  </span>
                )}
              </span>
              <span>{money(lineUnitCents(line) * line.quantity)}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-gray-100" onClick={() => onChange(line.key, -1)}>−</button>
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-gray-100" onClick={() => onChange(line.key, 1)}>+</button>
            </div>
            <input
              className="mt-2 min-h-11 w-full rounded-xl border border-gray-200 px-3"
              placeholder="Observação"
              value={line.observation}
              onChange={(event) => onNote(line.key, event.target.value)}
            />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm font-semibold">Total {money(cartTotalCents(lines))}</p>
      <button type="button" className="mt-3 min-h-11 w-full rounded-xl bg-primary-500 text-sm font-semibold text-white disabled:opacity-60" disabled={sending} onClick={onSend}>
        {sending ? 'A enviar…' : 'Enviar'}
      </button>
    </Sheet>
  );
}

function Sheet({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/30">
      <div className="max-h-[85%] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-4 pb-8">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button type="button" className="min-h-11 px-2 text-sm" onClick={onClose}>Fechar</button>
        </div>
        {children}
      </div>
    </div>
  );
}
