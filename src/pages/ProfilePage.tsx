import { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

interface Profile {
  sub: string;
  username: string;
  rol: string;
  iat?: number;
  exp?: number;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Profile>('/auth/profile')
      .then((res) => setProfile(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const initials = (profile?.username || user?.username || '??').slice(0, 2).toUpperCase();

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-text-primary mb-6">Mi Perfil</h2>

        <div className="bg-white rounded-xl border border-surface-border p-8 shadow-card">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-surface-muted rounded-full flex items-center justify-center text-2xl font-bold text-text-secondary mb-4">
                  {initials}
                </div>
                <h3 className="text-lg font-bold text-text-primary">{profile?.username || user?.username}</h3>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-primary mt-2">
                  {profile?.rol || user?.rol}
                </span>
              </div>

              <div className="mt-8 space-y-5">
                <div className="pb-4 border-b border-surface-border">
                  <label className="block text-xs text-text-muted font-medium mb-1">Nombre de usuario</label>
                  <p className="text-sm font-medium text-text-primary">{profile?.username || user?.username}</p>
                </div>
                <div className="pb-4 border-b border-surface-border">
                  <label className="block text-xs text-text-muted font-medium mb-1">Rol</label>
                  <p className="text-sm font-medium text-text-primary">{profile?.rol || user?.rol}</p>
                </div>
                <div>
                  <label className="block text-xs text-text-muted font-medium mb-1">ID de usuario</label>
                  <p className="text-sm font-medium text-text-primary font-mono">{profile?.sub || user?.sub}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
