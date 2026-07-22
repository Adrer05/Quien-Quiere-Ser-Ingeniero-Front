import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import type { GameResult as GameResultType } from '../types';

export default function GameResult() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<GameResultType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get<GameResultType>(`/games/${id}/result`)
      .then((res) => setResult(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar resultados'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-text-secondary mt-2">Cargando resultados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-error">{error}</p>
          <button onClick={() => navigate('/')} className="mt-4 bg-primary text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-hover text-sm">
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const totalQuestions = result.answers.length;
  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const percent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-3xl mx-auto">
        {/* Score card */}
        <div className="bg-white rounded-xl border border-surface-border p-8 shadow-card text-center mb-6">
          <div className="w-16 h-16 bg-warning-light border border-warning/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text-primary">Partida Completada</h2>
          <div className="mt-3 flex items-baseline justify-center gap-1">
            <span className="text-5xl font-bold text-primary">{result.totalScore}</span>
            <span className="text-lg text-text-muted">pts</span>
          </div>
          <p className="text-sm text-text-secondary mt-1">
            {correctCount} de {totalQuestions} correctas ({percent}%)
          </p>
        </div>

        {/* Summary table */}
        <div className="bg-white rounded-xl border border-surface-border shadow-card overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-surface-border">
            <h3 className="font-semibold text-text-primary">Resumen de preguntas</h3>
          </div>
          <div className="divide-y divide-surface-border">
            {result.answers.map((a, i) => (
              <div key={i} className="px-6 py-3.5 flex items-center gap-4">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  a.isCorrect ? 'bg-success-light' : 'bg-error-light'
                }`}>
                  {a.isCorrect ? (
                    <svg className="w-3.5 h-3.5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{a.questionStatement}</p>
                  <p className="text-xs text-text-muted">
                    {a.isCorrect ? 'Correcto' : `Incorrecto — ${a.correctAnswer || ''}`}
                    {a.timeSpentMs ? ` · ${(a.timeSpentMs / 1000).toFixed(1)}s` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/game')}
            className="flex-1 bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary-hover transition-colors text-sm"
          >
            Volver a Jugar
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 bg-white border border-surface-border text-text-primary font-semibold py-2.5 rounded-lg hover:bg-surface transition-colors text-sm"
          >
            Ir al Inicio
          </button>
        </div>
      </div>
    </div>
  );
}
