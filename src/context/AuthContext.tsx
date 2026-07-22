import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../api/client';
import type { User, LoginDto, RegisterDto, RegisterByAdminDto } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: LoginDto) => Promise<User>;
  register: (data: RegisterDto) => Promise<{ message: string }>;
  registerByAdmin: (data: RegisterByAdminDto) => Promise<{ message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function decodeToken(token: string): User | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { sub: payload.sub, username: payload.username, rol: payload.rol };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        setUser(decoded);
      } else {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (data: LoginDto): Promise<User> => {
    const res = await api.post('/auth/login', data);
    localStorage.setItem('token', res.data.access_token);
    const decoded = decodeToken(res.data.access_token);
    if (!decoded) throw new Error('Error al decodificar el token');
    setUser(decoded);
    return decoded;
  };

  const register = async (data: RegisterDto) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  };

  const registerByAdmin = async (data: RegisterByAdminDto) => {
    const res = await api.post('/auth/register-by-admin', data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, registerByAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
