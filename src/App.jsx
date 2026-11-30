import { BrowserRouter, Route, Routes } from 'react-router-dom';
import UpdatePrompt from './components/UpdatePrompt';
import Floor from './floor/Floor';

export default function App() {
  const rawBase = import.meta.env.BASE_URL || '/pda/';
  const basename = rawBase === '/' ? undefined : rawBase.replace(/\/$/, '');
  return (
    <BrowserRouter basename={basename}>
      <UpdatePrompt />
      <Routes>
        <Route path="/:slug/*" element={<Floor />} />
        <Route path="*" element={<main className="p-5 text-sm">Abre o endereço do restaurante, por exemplo /pda/nome-do-restaurante.</main>} />
      </Routes>
    </BrowserRouter>
  );
}
