import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return (
    <div className="min-h-screen bg-surface">
      {/* Hero */}
      <div className="bg-text-primary">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-24 md:px-10">
          <div className="flex flex-col items-center text-center">
            <img src="/logo.png" alt="QQSI" className="w-32 h-32 rounded-2xl object-contain" />
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight">
              Aprende jugando con<br />
              <span className="text-primary">QQSI</span>
            </h1>
            <p className="mt-4 text-base md:text-lg text-text-muted max-w-xl leading-relaxed">
              Una plataforma de trivia educativa diseñada para estudiantes universitarios.
              Pon a prueba tus conocimientos, compite con tus compañeros y alcanza la cima del ranking.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <Link
                to="/login"
                className="bg-primary text-white font-semibold px-8 py-3 rounded-lg hover:bg-primary-hover transition-colors text-sm text-center"
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/register"
                className="bg-white/10 text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/20 transition-colors text-sm text-center border border-white/20"
              >
                Crear Cuenta
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 -mt-8 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-surface-border p-6 shadow-card text-center">
            <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary">Preguntas por Temas</h3>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Selecciona tu carrera, semestre y materia. Cada partida se adapta a tu plan de estudios.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-surface-border p-6 shadow-card text-center">
            <div className="w-12 h-12 bg-warning-light rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary">Tiempo y Puntaje</h3>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              30 segundos por pregunta. A mayor dificultad, más puntos. Las respuestas incluyen explicación.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-surface-border p-6 shadow-card text-center">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary">Ranking Global</h3>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Compite con toda la universidad. Cada partida suma puntos para tu posición en el ranking.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-surface-border py-6">
        <div className="max-w-5xl mx-auto px-6 md:px-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="QQSI" className="w-12 h-12 rounded object-contain" />
            <span className="text-sm font-medium text-text-primary">QQSI</span>
          </div>
          <p className="text-xs text-text-muted">© 2026 — Quiz Game</p>
        </div>
      </div>
    </div>
  );
}
