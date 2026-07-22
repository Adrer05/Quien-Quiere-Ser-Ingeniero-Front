import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import type { CurrentQuestion, AnswerResponse } from '../types';

const TIME_LIMIT_MS = 30000;

export default function GamePlay() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [question, setQuestion] = useState<CurrentQuestion | null>(null);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerResponse | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT_MS);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadQuestion = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setSelectedAnswerId(null);
    setFeedback(null);
    try {
      const res = await api.get<CurrentQuestion>(`/games/${id}/current-question`);
      const q = res.data;
      setQuestion(q);
      setTimeLeft(q.timeRemainingMs);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar la pregunta';
      setError(msg);
      setGameOver(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  // Timer countdown
  useEffect(() => {
    if (!question || feedback || gameOver) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        return next;
      });
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, feedback, gameOver]);

  const handleTimeUp = () => {
    if (!id || !question) return;
    api
      .post<AnswerResponse>(`/games/${id}/answer`, {
        questionId: question.questionId,
        answerId: crypto.randomUUID(),
      })
      .then((res) => {
        setFeedback(res.data);
        setScore(res.data.scoreObtained);
        if (res.data.gameStatus !== 'in_progress') {
          setGameOver(true);
        }
      })
      .catch(() => {});
  };

  const handleConfirm = async () => {
    if (!id || !question || !selectedAnswerId || feedback) return;
    if (timerRef.current) clearInterval(timerRef.current);
    try {
      const res = await api.post<AnswerResponse>(`/games/${id}/answer`, {
        questionId: question.questionId,
        answerId: selectedAnswerId,
      });
      setFeedback(res.data);
      setScore(res.data.scoreObtained);
      if (res.data.gameStatus !== 'in_progress') {
        feedbackTimerRef.current = setTimeout(() => setGameOver(true), 2000);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al enviar respuesta';
      setError(msg);
    }
  };

  const handleNext = () => {
    if (!question) return;
    const answeredCount = question.questionOrder;
    if (answeredCount < question.totalQuestions) {
      loadQuestion();
    } else {
      navigate(`/game/result/${id}`, { replace: true });
    }
  };

  const progressPercent = question ? (timeLeft / TIME_LIMIT_MS) * 100 : 0;
  const timerSeconds = Math.ceil(timeLeft / 1000);

  if (error && gameOver) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-error">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-primary text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-hover text-sm"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-lg font-semibold text-text-primary">Partida finalizada</p>
          <button
            onClick={() => navigate(`/game/result/${id}`)}
            className="mt-4 bg-primary text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-hover text-sm"
          >
            Ver resultados
          </button>
        </div>
      </div>
    );
  }

  if (loading && !question) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-text-secondary mt-2">Cargando pregunta...</p>
        </div>
      </div>
    );
  }

  if (!question) return null;

  const answers = question.answers || [];
  const correctAnswer = feedback?.correctAnswer;

  return (
    <>
      <div className="bg-text-primary px-6 py-3 md:px-8">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg text-sm text-white/80 hover:bg-white/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Salir
          </button>
          <span className="text-sm font-medium text-white/80">
            Pregunta {question.questionOrder} de {question.totalQuestions}
          </span>
          <span className="text-sm font-semibold text-white">Puntaje: {score}</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 md:px-8">
        {/* Timer */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-text-secondary">Tiempo restante</span>
            <span className={`text-sm font-semibold ${timerSeconds <= 5 ? 'text-error' : 'text-text-primary'}`}>
              {timerSeconds}s
            </span>
          </div>
          <div className="w-full h-1.5 bg-surface-border rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                timerSeconds <= 5 ? 'bg-error' : 'bg-primary'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-white rounded-xl border border-surface-border p-6 shadow-card">
          <div className="flex items-start gap-3 mb-5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary-light text-primary text-xs font-bold shrink-0">
              {question.questionOrder}
            </span>
            <p className="text-base font-medium text-text-primary leading-relaxed">
              {question.statement}
            </p>
          </div>

          <div className="space-y-2.5">
            {answers.map((a) => {
              let borderClass = 'border border-surface-border hover:border-primary hover:bg-primary-light';
              let dotClass = 'border-2 border-[#cbd5e1]';
              let labelClass = 'text-text-primary';

              if (feedback) {
                if (selectedAnswerId === a.id && feedback.isCorrect) {
                  borderClass = 'border border-success bg-success-light';
                  dotClass = 'bg-success';
                  labelClass = 'text-text-primary font-medium';
                } else if (selectedAnswerId === a.id && !feedback.isCorrect) {
                  borderClass = 'border border-error bg-error-light';
                  dotClass = 'bg-error';
                  labelClass = 'text-text-primary font-medium';
                } else if (a.statement === correctAnswer && !feedback.isCorrect) {
                  borderClass = 'border border-success bg-success-light';
                  dotClass = 'bg-success';
                  labelClass = 'text-text-primary font-medium';
                } else {
                  borderClass = 'border border-surface-border opacity-60';
                  labelClass = 'text-text-secondary';
                }
              } else if (selectedAnswerId === a.id) {
                borderClass = 'border-2 border-primary bg-primary-light';
                dotClass = 'border-2 border-primary bg-primary';
                labelClass = 'text-text-primary font-medium';
              }

              return (
                <div
                  key={a.id}
                  onClick={() => !feedback && setSelectedAnswerId(a.id)}
                  className={`flex items-center p-3.5 rounded-lg cursor-pointer transition-colors ${borderClass}`}
                >
                  <div className={`w-4 h-4 rounded-full mr-3 shrink-0 flex items-center justify-center ${dotClass}`}>
                    {dotClass.includes('bg-success') && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {dotClass.includes('bg-error') && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm ${labelClass}`}>{a.statement}</span>
                  {feedback && selectedAnswerId === a.id && (
                    <span className={`ml-auto text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      feedback.isCorrect ? 'text-success bg-green-100' : 'text-error bg-red-100'
                    }`}>
                      {feedback.isCorrect ? 'Correcta' : 'Tu respuesta'}
                    </span>
                  )}
                  {feedback && a.statement === correctAnswer && selectedAnswerId !== a.id && !feedback.isCorrect && (
                    <span className="ml-auto text-[10px] font-medium text-success bg-green-100 px-2 py-0.5 rounded-full">
                      Correcta
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Feedback */}
          {feedback && (
            <div className="mt-5 space-y-4">
              <div className={`p-4 rounded-lg border ${
                feedback.isCorrect
                  ? 'bg-success-light border-green-200'
                  : 'bg-error-light border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    feedback.isCorrect ? 'bg-success' : 'bg-error'
                  }`}>
                    {feedback.isCorrect ? (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${
                      feedback.isCorrect ? 'text-success-dark' : 'text-error-dark'
                    }`}>
                      {feedback.isCorrect ? '¡Correcto!' : 'Incorrecto'}
                    </p>
                    {feedback.isCorrect && (
                      <p className="text-xs text-success-dark/70">+ puntos</p>
                    )}
                  </div>
                </div>
              </div>

              {feedback.explanation && (
                <div className="bg-surface border border-surface-border rounded-lg p-4">
                  <p className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                    Explicación
                  </p>
                  <p className="text-sm text-text-secondary leading-relaxed">{feedback.explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Buttons */}
          {!feedback ? (
            <button
              onClick={handleConfirm}
              disabled={!selectedAnswerId}
              className="w-full mt-5 bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirmar Respuesta
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="w-full mt-5 bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary-hover transition-colors text-sm"
            >
              {question.questionOrder < question.totalQuestions ? 'Siguiente Pregunta' : 'Ver Resultados'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
