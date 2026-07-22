import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../context/AuthContext';
import type { User } from '../types';

const mockUseAuth = vi.mocked(useAuth);

const mockUser: User = {
  sub: '1',
  username: 'testuser',
  rol: 'ESTUDIANTE',
};

const defaultMockReturn = {
  login: vi.fn(),
  register: vi.fn(),
  registerByAdmin: vi.fn(),
  logout: vi.fn(),
};

describe('ProtectedRoute', () => {
  it('shows loading spinner when loading', () => {
    mockUseAuth.mockReturnValue({
      ...defaultMockReturn,
      user: null,
      loading: true,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('redirects to /login when no user', async () => {
    mockUseAuth.mockReturnValue({
      ...defaultMockReturn,
      user: null,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <div>Protected</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
    expect(screen.queryByText('Protected')).not.toBeInTheDocument();
  });

  it('renders children when user exists and no allowedRoles', () => {
    mockUseAuth.mockReturnValue({
      ...defaultMockReturn,
      user: mockUser,
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('redirects to /dashboard when user role not in allowedRoles', async () => {
    mockUseAuth.mockReturnValue({
      ...defaultMockReturn,
      user: { ...mockUser, rol: 'ESTUDIANTE' },
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute allowedRoles={['PROFESOR', 'ADMIN']}>
                <div>Admin Content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
    });
    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
  });

  it('renders children when user role is in allowedRoles', () => {
    mockUseAuth.mockReturnValue({
      ...defaultMockReturn,
      user: { ...mockUser, rol: 'ADMIN' },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['PROFESOR', 'ADMIN']}>
          <div>Admin Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });
});
