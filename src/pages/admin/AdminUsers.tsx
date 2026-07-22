import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    userName: '',
    email: '',
    password: '',
    rolId: '',
  });
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');

  // Load roles on mount
  useState(() => {
    api.get('/rol?limit=100')
      .then((r) => setRoles(r.data.data || []))
      .catch(() => {});
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.rol !== 'ADMIN') return;
    setMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register-by-admin', form);
      setMsg(res.data.message || 'Usuario creado exitosamente');
      setMsgType('success');
      setForm({ firstName: '', lastName: '', userName: '', email: '', password: '', rolId: '' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al crear usuario';
      setMsg(msg);
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  if (user?.rol !== 'ADMIN') {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-text-secondary">No tienes permisos para acceder a esta página.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl border border-surface-border shadow-card px-6 py-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin')}
              className="p-2 rounded-lg hover:bg-surface-muted transition-colors"
            >
              <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h2 className="text-xl font-bold text-text-primary">Registrar Usuario</h2>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-surface-border p-6 shadow-card space-y-4">
          {msg && (
            <div className={`p-3 rounded-lg text-sm ${
              msgType === 'success'
                ? 'bg-success-light border border-green-200 text-success-dark'
                : 'bg-error-light border border-red-200 text-error-dark'
            }`}>
              {msg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre</label>
              <input name="firstName" type="text" value={form.firstName} onChange={handleChange}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Apellido</label>
              <input name="lastName" type="text" value={form.lastName} onChange={handleChange}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre de usuario</label>
            <input name="userName" type="text" value={form.userName} onChange={handleChange}
              className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Correo electrónico</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Contraseña</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Rol</label>
            <select name="rolId" value={form.rolId} onChange={handleChange}
              className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm text-text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-blue-50" required>
              <option value="">Seleccionar rol...</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50">
            {loading ? 'Creando...' : 'Crear Usuario'}
          </button>
        </form>
      </div>
    </div>
  );
}
