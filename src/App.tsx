import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import GameSetup from './pages/GameSetup';
import GamePlay from './pages/GamePlay';
import GameResult from './pages/GameResult';
import RankingPage from './pages/RankingPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/admin/AdminPage';
import AdminUsers from './pages/admin/AdminUsers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Landing (pública, sin layout) */}
          <Route path="/" element={<LandingPage />} />

          {/* Auth (sin sidebar) */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* App (con sidebar, requiere auth) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<HomePage />} />
            <Route path="/game" element={<GameSetup />} />
            <Route path="/game/play/:id" element={<GamePlay />} />
            <Route path="/game/result/:id" element={<GameResult />} />
            <Route path="/ranking" element={<RankingPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['PROFESOR', 'ADMIN']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
