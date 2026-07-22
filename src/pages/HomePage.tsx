import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isStaff = user?.rol === 'ADMIN' || user?.rol === 'PROFESOR';
  const [recentGames, setRecentGames] = useState<GameEntry[]>([]);

  useEffect(() => {
    api.get<ApiResponse<GameEntry>>('/games?limit=5&page=1')
      .then(r => setRecentGames(r.data.data || []))
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: 'Jugar Trivia',
      desc: 'Responde preguntas y gana puntos',
      icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664zM21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      color: 'bg-primary-light text-primary',
      onClick: () => navigate('/game'),
    },
    {
      label: 'Ranking',
      desc: 'Consulta la tabla de posiciones',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      color: 'bg-warning-light text-warning',
      onClick: () => navigate('/ranking'),
    },
    ...(isStaff ? [{
      label: 'Administrar',
      desc: 'Gestiona carreras, semestres, asignaturas, temas y preguntas',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
      color: 'bg-purple-50 text-purple-600',
      onClick: () => navigate('/admin'),
    }] : []),
    {
      label: 'Mi Progreso',
      desc: 'Revisa tu historial y estadísticas',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      color: 'bg-success-light text-success',
      onClick: () => navigate('/history'),
    },
  ];

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 86400000) return `Hoy ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    if (diff < 172800000) return 'Ayer';
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  return (
    <>
      <div className="bg-text-primary px-6 py-10 md:px-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">
                Bienvenido, {user?.username}
              </h2>
              <p className="mt-1 text-sm text-text-muted">Selecciona una opción para comenzar</p>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-900/50 text-blue-300">
                {user?.rol}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-6">
        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div
              key={card.label}
              onClick={card.onClick}
              className="bg-white rounded-xl border border-surface-border p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all cursor-pointer shadow-card"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={card.icon} />
                </svg>
              </div>
              <h3 className="font-semibold text-text-primary">{card.label}</h3>
              <p className="text-sm text-text-secondary mt-1 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* Recent games */}
        <div className="mt-8 bg-white rounded-xl border border-surface-border shadow-card">
          <div className="px-6 py-4 border-b border-surface-border flex items-center justify-between">
            <h3 className="font-semibold text-text-primary">Últimas partidas</h3>
            <button
              onClick={() => navigate('/history')}
              className="text-sm text-primary font-medium hover:underline"
            >
              Ver todas
            </button>
          </div>
          <div className="divide-y divide-surface-border">
            {recentGames.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-text-secondary">
                Aún no has jugado ninguna partida
              </div>
            ) : (
              recentGames.map((game) => (
                <div
                  key={game.id}
                  className="px-6 py-3.5 flex items-center justify-between hover:bg-surface transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        game.gameStatus === 'completed' ? 'bg-success-light' : 'bg-error-light'
                      }`}
                    >
                      <svg
                        className={`w-4 h-4 ${game.gameStatus === 'completed' ? 'text-success' : 'text-error'}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        {game.gameStatus === 'completed' ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        )}
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">{game.topicId?.name || 'Partida'}</p>
                      <p className="text-xs text-text-muted">{formatTime(game.startedAt)}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${game.gameStatus === 'completed' ? 'text-success' : 'text-error'}`}>
                    {game.scoreObtained} pts
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
