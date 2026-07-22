import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

vi.mock('../context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => ({ user: null, loading: false }),
}));

vi.mock('../components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../layouts/AuthLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../layouts/AppLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../pages/LandingPage', () => ({
  default: () => <div>Landing Page</div>,
}));

vi.mock('../pages/LoginPage', () => ({
  default: () => <div>Login Page</div>,
}));

vi.mock('../pages/RegisterPage', () => ({
  default: () => <div>Register Page</div>,
}));

vi.mock('../pages/HomePage', () => ({
  default: () => <div>Home Page</div>,
}));

vi.mock('../pages/GameSetup', () => ({
  default: () => <div>Game Setup</div>,
}));

vi.mock('../pages/GamePlay', () => ({
  default: () => <div>Game Play</div>,
}));

vi.mock('../pages/GameResult', () => ({
  default: () => <div>Game Result</div>,
}));

vi.mock('../pages/RankingPage', () => ({
  default: () => <div>Ranking Page</div>,
}));

vi.mock('../pages/HistoryPage', () => ({
  default: () => <div>History Page</div>,
}));

vi.mock('../pages/admin/AdminPage', () => ({
  default: () => <div>Admin Page</div>,
}));

vi.mock('../pages/admin/AdminUsers', () => ({
  default: () => <div>Admin Users</div>,
}));

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText('Landing Page')).toBeInTheDocument();
  });
});
