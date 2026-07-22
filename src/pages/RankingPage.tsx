import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { ApiResponse } from '../types';

interface RankingEntry {
  id: string;
  position?: number;
  totalScore: number;
  user?: { id: string; userName: string; rol?: { name: string } };
}

export default function RankingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState<'general' | 'semanal'>('general');

  useEffect(() => {
    setLoading(true);
    api.get<ApiResponse<RankingEntry>>(`/ranking?limit=20&page=${page}`)
      .then((res) => {
        setRankings(res.data.data || []);
        setTotalPages(res.data.meta?.lastPage || 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar ranking'))
      .finally(() => setLoading(false));
  }, [page, filter]);

  const getInitials = (name?: string) => (name || '??').slice(0, 2).toUpperCase();

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-surface-border shadow-card px-6 py-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="p-2 rounded-lg hover:bg-surface-muted transition-colors"
              >
                <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h2 className="text-xl font-bold text-text-primary">Ranking Global</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setFilter('general'); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === 'general'
                    ? 'bg-primary-light text-primary'
                    : 'bg-white border border-surface-border text-text-secondary hover:bg-surface'
                }`}
              >
                General
              </button>
            <button
              onClick={() => { setFilter('semanal'); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === 'semanal'
                  ? 'bg-primary-light text-primary'
                  : 'bg-white border border-surface-border text-text-secondary hover:bg-surface'
              }`}
            >
              Semanal
            </button>
          </div>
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
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider">Usuario</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Rol</th>
                <th className="px-6 py-3 text-right text-[10px] font-semibold text-text-muted uppercase tracking-wider">Puntaje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-text-secondary">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-2">Cargando ranking...</p>
                  </td>
                </tr>
              ) : rankings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-text-secondary">
                    Sin datos de ranking
                  </td>
                </tr>
              ) : (
                rankings.map((entry, i) => {
                  const rank = entry.position || i + 1;
                  const isMe = entry.user?.id === user?.sub;
                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors ${isMe ? 'bg-primary-light' : 'hover:bg-surface'}`}
                    >
                      <td className="px-6 py-4">
                        {rank <= 3 ? (
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs ${
                            rank === 1 ? 'bg-yellow-50 border border-yellow-200 text-yellow-700' :
                            rank === 2 ? 'bg-gray-50 border border-gray-200 text-gray-500' :
                            'bg-orange-50 border border-orange-200 text-orange-700'
                          }`}>
                            {rank}
                          </span>
                        ) : (
                          <span className="text-sm text-text-secondary">{rank}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                            isMe ? 'bg-primary text-white' : 'bg-surface-muted text-text-secondary'
                          }`}>
                            {getInitials(entry.user?.userName)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">
                              {entry.user?.userName || 'Desconocido'}
                              {isMe && <span className="text-[10px] text-primary font-medium ml-1">(tú)</span>}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        {entry.user?.rol?.name && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-purple-50 text-purple-700">
                            {entry.user.rol.name}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-text-primary text-sm">
                        {entry.totalScore}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-text-muted">Página {page} de {totalPages}</p>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 border border-surface-border rounded-lg text-xs text-text-secondary hover:bg-surface transition-colors disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 border border-surface-border rounded-lg text-xs text-text-secondary hover:bg-surface transition-colors disabled:opacity-50"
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
