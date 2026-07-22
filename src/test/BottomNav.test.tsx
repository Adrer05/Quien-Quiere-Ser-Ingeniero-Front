import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../context/AuthContext';
const mockUseAuth = vi.mocked(useAuth);

function renderBottomNav() {
  return render(
    <MemoryRouter>
      <BottomNav />
    </MemoryRouter>
  );
}

describe('BottomNav', () => {
  it('renders base items for JUGADOR role', () => {
    mockUseAuth.mockReturnValue({ user: { username: 'test', rol: 'JUGADOR' } } as any);
    renderBottomNav();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Jugar')).toBeInTheDocument();
    expect(screen.getByText('Ranking')).toBeInTheDocument();
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });

  it('renders admin item for PROFESOR role', () => {
    mockUseAuth.mockReturnValue({ user: { username: 'prof', rol: 'PROFESOR' } } as any);
    renderBottomNav();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Jugar')).toBeInTheDocument();
    expect(screen.getByText('Ranking')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('renders admin item for ADMIN role', () => {
    mockUseAuth.mockReturnValue({ user: { username: 'admin', rol: 'ADMIN' } } as any);
    renderBottomNav();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Jugar')).toBeInTheDocument();
    expect(screen.getByText('Ranking')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });
});
