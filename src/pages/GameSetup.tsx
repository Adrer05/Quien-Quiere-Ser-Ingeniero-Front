import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import type { ApiResponse } from '../types';

interface Carrera { id: string; name: string; }
interface Semestre { id: string; careerNumber: number; career?: { id: string; name: string; }; }
interface Asignatura { id: string; name: string; semester?: { id: string; }; }
interface Tema { id: string; name: string; subject?: { id: string; }; }
interface Difficulty { id: string; name: string; }

export default function GameSetup() {
  const navigate = useNavigate();

  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [semestres, setSemestres] = useState<Semestre[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [temas, setTemas] = useState<Tema[]>([]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);

  const [carreraId, setCarreraId] = useState('');
  const [semestreId, setSemestreId] = useState('');
  const [asignaturaId, setAsignaturaId] = useState('');
  const [temaId, setTemaId] = useState('');
  const [difficultyId, setDifficultyId] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, sRes, aRes, tRes, dRes] = await Promise.all([
          api.get<ApiResponse<Carrera>>('/career?limit=100'),
          api.get<ApiResponse<Semestre>>('/semester?limit=100'),
          api.get<ApiResponse<Asignatura>>('/subjects?limit=100'),
          api.get<ApiResponse<Tema>>('/topics?limit=500'),
          api.get<ApiResponse<Difficulty>>('/difficulties?limit=100'),
        ]);
        setCarreras(cRes.data.data || []);
        setSemestres(sRes.data.data || []);
        setAsignaturas(aRes.data.data || []);
        setTemas(tRes.data.data || []);
        setDifficulties(dRes.data.data || []);
      } catch {
        setError('Error al cargar datos');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredSemestres = semestres.filter(s => s.career?.id === carreraId);
  const filteredAsignaturas = asignaturas.filter(a => a.semester?.id === semestreId);
  const filteredTemas = temas.filter(t => t.subject?.id === asignaturaId);

  const handleCarreraChange = (id: string) => {
    setCarreraId(id);
    setSemestreId('');
    setAsignaturaId('');
    setTemaId('');
  };

  const handleSemestreChange = (id: string) => {
    setSemestreId(id);
    setAsignaturaId('');
    setTemaId('');
  };

  const handleAsignaturaChange = (id: string) => {
    setAsignaturaId(id);
    setTemaId('');
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!temaId || !difficultyId) {
      setError('Selecciona un tema y una dificultad');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await api.post('/games/start', { topicId: temaId, difficultyId });
      navigate(`/game/play/${res.data.gameId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr?.response?.data?.message || (err instanceof Error ? err.message : 'Error al iniciar la partida');
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto">
          <div className="p-8 text-center">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-text-secondary mt-2">Cargando...</p>
          </div>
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
              onClick={() => navigate('/')}
              className="p-2 rounded-lg hover:bg-surface-muted transition-colors"
            >
              <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h2 className="text-xl font-bold text-text-primary">Nueva Partida</h2>
          </div>
        </div>

        <form onSubmit={handleStart} className="bg-white rounded-xl border border-surface-border p-6 shadow-card space-y-4">
          {error && (
            <div className="p-3 bg-error-light border border-red-200 rounded-lg text-sm text-error-dark">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Carrera</label>
              <select
                value={carreraId}
                onChange={e => handleCarreraChange(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
              >
                <option value="">Seleccionar carrera...</option>
                {carreras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Semestre</label>
              <select
                value={semestreId}
                onChange={e => handleSemestreChange(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                disabled={!carreraId}
              >
                <option value="">Seleccionar semestre...</option>
                {filteredSemestres.map(s => (
                  <option key={s.id} value={s.id}>Semestre {s.careerNumber}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Asignatura</label>
              <select
                value={asignaturaId}
                onChange={e => handleAsignaturaChange(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                disabled={!semestreId}
              >
                <option value="">Seleccionar asignatura...</option>
                {filteredAsignaturas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Tema</label>
              <select
                value={temaId}
                onChange={e => setTemaId(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                disabled={!asignaturaId}
              >
                <option value="">Seleccionar tema...</option>
                {filteredTemas.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Dificultad</label>
            <div className="grid grid-cols-3 gap-3">
              {difficulties.filter(d => d.name !== 'INTERMEDIO').sort((a, b) => { const order = ['FACIL','MEDIO','DIFICIL']; return order.indexOf(a.name) - order.indexOf(b.name); }).map(d => (
                <label
                  key={d.id}
                  className={`flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-colors text-sm font-medium ${
                    difficultyId === d.id
                      ? 'border-primary bg-primary-light text-primary'
                      : 'border-surface-border text-text-secondary hover:border-text-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={d.id}
                    checked={difficultyId === d.id}
                    onChange={e => setDifficultyId(e.target.value)}
                    className="sr-only"
                  />
                  {d.name}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
          >
            {saving ? 'Iniciando...' : 'Comenzar Partida'}
          </button>
        </form>
      </div>
    </div>
  );
}
