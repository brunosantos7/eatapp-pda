import { useState } from 'react';
import { NavLink, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { NAV } from '../nav';
import TablesPage from '../pages/TablesPage';
import TicketsPage from '../pages/TicketsPage';
import OrdersPage from '../pages/OrdersPage';
import InstallBanner from './InstallBanner';
import { BellIcon } from './Icons';

export default function Shell({ restaurantName, onLogout }) {
  const { slug } = useParams();
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col bg-[#f8fafc]">
      <InstallBanner />
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-600">EatApp</p>
          <h1 className="truncate text-base font-semibold">{restaurantName || 'PDA'}</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full"
            aria-label="Avisos"
            onClick={() => {
              setAccountOpen(false);
              setNoticesOpen((open) => !open);
            }}
          >
            <BellIcon />
          </button>
          <button
            type="button"
            className="min-h-11 rounded-full bg-primary-500 px-3 text-sm font-semibold text-white"
            aria-label="Conta"
            onClick={() => {
              setNoticesOpen(false);
              setAccountOpen((open) => !open);
            }}
          >
            Conta
          </button>
        </div>
      </header>

      {noticesOpen && (
        <div className="border-b border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
          Sem avisos por agora. Quando um pedido ficar pronto, aparece aqui.
        </div>
      )}
      {accountOpen && (
        <div className="border-b border-gray-200 bg-white px-4 py-3">
          <button type="button" className="min-h-11 text-sm font-semibold text-red-600" onClick={onLogout}>Sair</button>
        </div>
      )}

      <main className="flex-1 px-4 py-4 pb-24">
        <Routes>
          <Route path="pedidos" element={<OrdersPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:orderId" element={<TicketsPage />} />
          <Route path="mesas" element={<TablesPage />} />
          <Route path="mesas/:sessionId" element={<TablesPage />} />
          <Route path="*" element={<Navigate to="pedidos" replace />} />
        </Routes>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-md border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={`/${slug}/${item.to}`}
            className={({ isActive }) =>
              `flex min-h-14 flex-1 items-center justify-center text-sm font-semibold ${
                isActive ? 'text-primary-600' : 'text-gray-500'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
