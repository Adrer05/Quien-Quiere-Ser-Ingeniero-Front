import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../context/AuthContext';

vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
  },
}));

import api from '../api/client';

const fakeToken = `header.${btoa(JSON.stringify({ sub: '1', username: 'testuser', rol: 'ESTUDIANTE' }))}.signature`;

function TestComponent() {
  const { user, loading, login, register, registerByAdmin, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="user">{user ? user.username : 'no user'}</span>
      <span data-testid="role">{user ? user.rol : ''}</span>
      <button
        data-testid="login-btn"
        onClick={() => {
          login({ username: 'test', password: 'test' }).catch(() => {});
        }}
      >
        Login
      </button>
      <button
        data-testid="register-btn"
        onClick={() => {
          register({
            firstName: 'a',
            lastName: 'b',
            userName: 'c',
            email: 'd@e.com',
            password: 'f',
          }).catch(() => {});
        }}
      >
        Register
      </button>
      <button
        data-testid="register-by-admin-btn"
        onClick={() => {
          registerByAdmin({
            firstName: 'a',
            lastName: 'b',
            userName: 'c',
            email: 'd@e.com',
            password: 'f',
            rolId: '1',
          }).catch(() => {});
        }}
      >
        Register By Admin
      </button>
      <button data-testid="logout-btn" onClick={logout}>
        Logout
      </button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should render children', () => {
    render(
      <AuthProvider>
        <div data-testid="child">child</div>
      </AuthProvider>,
    );
    expect(screen.getByTestId('child')).toHaveTextContent('child');
  });

  it('should throw when used outside AuthProvider', () => {
    function BadComponent() {
      useAuth();
      return null;
    }

    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<BadComponent />)).toThrow(
      'useAuth debe usarse dentro de AuthProvider',
    );
    spy.mockRestore();
  });

  it('should start with loading true and become false', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });
  });

  describe('login', () => {
    it('should call api.post and set user', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: { access_token: fakeToken } });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>,
      );

      const user = userEvent.setup();
      await user.click(screen.getByTestId('login-btn'));

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('testuser');
        expect(screen.getByTestId('role')).toHaveTextContent('ESTUDIANTE');
      });

      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        username: 'test',
        password: 'test',
      });
      expect(localStorage.getItem('token')).toBe(fakeToken);
    });
  });

  describe('register', () => {
    it('should call api.post and return data', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: { message: 'User registered' } });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>,
      );

      const user = userEvent.setup();
      await user.click(screen.getByTestId('register-btn'));

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/auth/register', {
          firstName: 'a',
          lastName: 'b',
          userName: 'c',
          email: 'd@e.com',
          password: 'f',
        });
      });
    });
  });

  describe('registerByAdmin', () => {
    it('should call api.post with extended data', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: { message: 'User created by admin' } });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>,
      );

      const user = userEvent.setup();
      await user.click(screen.getByTestId('register-by-admin-btn'));

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/auth/register-by-admin', {
          firstName: 'a',
          lastName: 'b',
          userName: 'c',
          email: 'd@e.com',
          password: 'f',
          rolId: '1',
        });
      });
    });
  });

  describe('logout', () => {
    it('should clear token and user', async () => {
      localStorage.setItem('token', fakeToken);

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>,
      );

      const user = userEvent.setup();
      await user.click(screen.getByTestId('logout-btn'));

      expect(localStorage.getItem('token')).toBeNull();
      expect(screen.getByTestId('user')).toHaveTextContent('no user');
    });
  });
});
