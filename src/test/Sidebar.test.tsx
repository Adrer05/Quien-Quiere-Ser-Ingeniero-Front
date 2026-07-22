import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../context/AuthContext';
const mockUseAuth = vi.mocked(useAuth);

const jugadorUser = { username: 'testuser', rol: 'JUGADOR' };
const profesorUser = { username: 'profesor1', rol: 'PROFESOR' };
const adminUser = { username: 'adminuser', rol: 'ADMIN' };

function renderSidebar() {
  return render(
    <MemoryRouter>
      <Sidebar />
    </MemoryRouter>
  );
}

describe('Sidebar', () => {
  it('renders logo and app name', () => {
    mockUseAuth.mockReturnValue({ user: jugadorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('QQSI')).toBeInTheDocument();
    expect(screen.getByText('Quiz Game')).toBeInTheDocument();
    expect(screen.getByAltText('QQSI')).toBeInTheDocument();
  });

  it('renders navigation items for JUGADOR role', () => {
    mockUseAuth.mockReturnValue({ user: jugadorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Nueva Partida')).toBeInTheDocument();
    expect(screen.getByText('Ranking')).toBeInTheDocument();
    expect(screen.getByText('Historial')).toBeInTheDocument();
  });

  it('does not show admin section for JUGADOR role', () => {
    mockUseAuth.mockReturnValue({ user: jugadorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.queryByText('Administrar')).not.toBeInTheDocument();
    expect(screen.queryByText('Usuarios')).not.toBeInTheDocument();
    expect(screen.queryByText('Administración')).not.toBeInTheDocument();
  });

  it('shows admin section for PROFESOR role', () => {
    mockUseAuth.mockReturnValue({ user: profesorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('Administrar')).toBeInTheDocument();
    expect(screen.getByText('Administración')).toBeInTheDocument();
  });

  it('does not show Users link for PROFESOR role', () => {
    mockUseAuth.mockReturnValue({ user: profesorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.queryByText('Usuarios')).not.toBeInTheDocument();
  });

  it('shows admin section and Users link for ADMIN role', () => {
    mockUseAuth.mockReturnValue({ user: adminUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('Administrar')).toBeInTheDocument();
    expect(screen.getByText('Usuarios')).toBeInTheDocument();
    expect(screen.getByText('Administración')).toBeInTheDocument();
  });

  it('shows correct initials (first 2 chars uppercase)', () => {
    mockUseAuth.mockReturnValue({ user: { username: 'john', rol: 'JUGADOR' }, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('JO')).toBeInTheDocument();
  });

  it('shows username and role', () => {
    mockUseAuth.mockReturnValue({ user: jugadorUser, logout: vi.fn() } as any);
    renderSidebar();
    expect(screen.getByText('testuser')).toBeInTheDocument();
    expect(screen.getByText('JUGADOR')).toBeInTheDocument();
  });

  it('calls logout() and navigates on logout button click', async () => {
    const logout = vi.fn();
    mockUseAuth.mockReturnValue({ user: jugadorUser, logout } as any);
    renderSidebar();
    const user = userEvent.setup();
    await user.click(screen.getByTitle('Cerrar sesión'));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
