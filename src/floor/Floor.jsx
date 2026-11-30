import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Shell from '../components/Shell';
import LoginPage from '../pages/LoginPage';
import { FloorContext } from './context';
import { logout } from '../services/authService';
import { findRestaurant, loadCurrency } from '../services/floorApi';
import { getSession } from '../services/session';

export default function Floor() {
  const { slug } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [currency, setCurrency] = useState(null);
  const [missing, setMissing] = useState(false);
  const [session, setSession] = useState(() => getSession());

  useEffect(() => {
    let active = true;
    setRestaurant(null);
    setMissing(false);
    findRestaurant(slug)
      .then(async (found) => {
        if (!active) return;
        setRestaurant(found);
        const code = await loadCurrency(found.id).catch(() => null);
        if (active) setCurrency(code);
      })
      .catch(() => {
        if (active) setMissing(true);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const leave = async () => {
    await logout();
    setSession(null);
  };

  if (missing) {
    return <main className="p-5 text-sm">Este restaurante não existe.</main>;
  }
  if (!restaurant) {
    return <main className="p-5 text-sm text-gray-500">A abrir…</main>;
  }
  if (!session) {
    return <LoginPage onEnter={setSession} />;
  }
  if (Number(session.restaurantId) !== Number(restaurant.id)) {
    return (
      <main className="mx-auto max-w-md p-5">
        <p className="text-sm">Esta conta é de outro restaurante.</p>
        <button type="button" className="mt-4 min-h-11 text-sm font-semibold text-red-600" onClick={leave}>Sair</button>
      </main>
    );
  }

  return (
    <FloorContext.Provider value={{ restaurant, currency, session }}>
      <Shell restaurantName={restaurant.name} onLogout={leave} />
    </FloorContext.Provider>
  );
}
