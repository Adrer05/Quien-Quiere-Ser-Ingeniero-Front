import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import type { ApiResponse } from '../types';

interface GameEntry {
  id: string;
  scoreObtained: number;
  gameStatus: string;
  startedAt: string;
  topicId?: { name: string };
  difficultyId?: { name: string };
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const [games, setGames] = useState<GameEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get<ApiResponse<GameEntry>>(`/games?limit=20&page=${page}`)
      .then((res) => {
        setGames(res.data.data || []);
        setTotalPages(res.data.meta?.lastPage || 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar historial'))
      .finally(() => setLoading(false));
  }, [page]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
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
            <h2 className="text-xl font-bold text-text-primary">Historial de Partidas</h2>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-error-light border border-red-200 rounded-lg text-sm text-error-dark mb-4">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-surface-border shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-surface">
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider">Tema</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Dificultad</th>
                <th className="px-6 py-3 text-right text-[10px] font-semibold text-text-muted uppercase tracking-wider">Puntaje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-text-secondary">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-2">Cargando historial...</p>
                  </td>
                </tr>
              ) : games.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-text-secondary">
                    No hay partidas registradas
                  </td>
                </tr>
              ) : (
                games.map((g) => (
                  <tr key={g.id} className="hover:bg-surface transition-colors">
                    <td className="px-6 py-4 text-sm text-text-secondary">{formatDate(g.startedAt)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-text-primary">{g.topicId?.name || '—'}</td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      {g.difficultyId?.name && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          g.difficultyId.name === 'FACIL' ? 'bg-success-light text-success-dark' :
                          g.difficultyId.name === 'INTERMEDIO' ? 'bg-warning-light text-warning-dark' :
                          'bg-error-light text-error-dark'
                        }`}>
                          {g.difficultyId.name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-text-primary">{g.scoreObtained}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-text-muted">Página {page} de {totalPages}</p>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 border border-surface-border rounded-lg text-xs text-text-secondary hover:bg-surface disabled:opacity-50 transition-colors"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 border border-surface-border rounded-lg text-xs text-text-secondary hover:bg-surface disabled:opacity-50 transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
