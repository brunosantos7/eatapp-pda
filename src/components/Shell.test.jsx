import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { FloorContext } from '../floor/context';
import Shell from './Shell';

it('shows the three floor sections', () => {
  render(
    <FloorContext.Provider value={{ restaurant: { id: 1, name: 'Café' }, currency: 'EUR' }}>
      <MemoryRouter basename="/pda" initialEntries={['/pda/cafe/pedidos']}>
        <Routes>
          <Route path="/:slug/*" element={<Shell restaurantName="Café" onLogout={() => {}} />} />
        </Routes>
      </MemoryRouter>
    </FloorContext.Provider>,
  );

  expect(screen.getByRole('link', { name: 'Pedidos' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Tickets' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Mesas' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Avisos' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Instalar o PDA' })).not.toBeInTheDocument();
});
