import { useState, useEffect } from 'react';
import api from '../../api/client';
import type { ApiResponse } from '../../types';

interface Question {
  id: string;
  statement: string;
  topicId?: { id: string; name: string };
  difficulty?: { id: string; name: string };
}

interface Topic {
  id: string;
  name: string;
}

interface Difficulty {
  id: string;
  name: string;
}

export default function AdminQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ statement: '', topicId: '', difficultyId: '' });
  const [answers, setAnswers] = useState([
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
  ]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setForm({ statement: '', topicId: '', difficultyId: '' });
    setAnswers([
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
    ]);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, tRes, dRes] = await Promise.all([
        api.get<ApiResponse<Question>>('/questions?limit=100'),
        api.get<ApiResponse<Topic>>('/topics?limit=100'),
        api.get<ApiResponse<Difficulty>>('/difficulties?limit=100'),
      ]);
      setQuestions(qRes.data.data || []);
      setTopics(tRes.data.data || []);
      setDifficulties(dRes.data.data || []);
    } catch {
      setMsg('Error al cargar datos');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAnswerChange = (index: number, field: string, value: unknown) => {
    const updated = [...answers];
    (updated[index] as Record<string, unknown>)[field] = value;
    if (field === 'isCorrect' && value) {
      updated.forEach((a, i) => { if (i !== index) a.isCorrect = false; });
    }
    setAnswers(updated);
  };

  const handleEdit = (q: Question) => {
    setEditingId(q.id);
    setForm({
      statement: q.statement,
      topicId: q.topicId?.id || '',
      difficultyId: q.difficulty?.id || '',
    });
    setShowForm(true);
    setMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const isEditing = !!editingId;
    if (!isEditing) {
      if (!answers.some((a) => a.isCorrect)) {
        setMsg('Debes marcar una respuesta como correcta');
        setMsgType('error');
        return;
      }
      if (answers.some((a) => !a.statement.trim())) {
        setMsg('Todas las respuestas deben tener texto');
        setMsgType('error');
        return;
      }
    }
    setSaving(true);
    try {
      if (isEditing) {
        await api.patch(`/questions/${editingId}`, {
          statement: form.statement,
          topicId: form.topicId,
          difficultyId: form.difficultyId,
        });
        setMsg('Pregunta actualizada exitosamente');
      } else {
        const qRes = await api.post('/questions', {
          statement: form.statement,
          topicId: form.topicId,
          difficultyId: form.difficultyId,
        });
        const questionId = qRes.data.id;
        for (const a of answers) {
          await api.post('/answers', { statement: a.statement, isCorrect: a.isCorrect, questionId });
        }
        setMsg('Pregunta y respuestas creadas exitosamente');
      }
      setMsgType('success');
      resetForm();
      setEditingId(null);
      loadData();
      setShowForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al guardar';
      setMsg(msg);
      setMsgType('error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta pregunta?')) return;
    try {
      await api.delete(`/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch {
      setMsg('Error al eliminar');
      setMsgType('error');
    }
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary">Gestionar Preguntas</h2>
          <button
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                setEditingId(null);
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {showForm ? 'Cancelar' : editingId ? 'Editando...' : 'Nueva'}
          </button>
        </div>

        {msg && (
          <div className={`p-3 rounded-lg text-sm mb-4 ${
            msgType === 'success'
              ? 'bg-success-light border border-green-200 text-success-dark'
              : 'bg-error-light border border-red-200 text-error-dark'
          }`}>
            {msg}
          </div>
        )}

        {/* Create form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-surface-border p-6 shadow-card space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Tema</label>
                <select
                  value={form.topicId}
                  onChange={(e) => setForm({ ...form, topicId: e.target.value })}
                  className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                  required
                >
                  <option value="">Seleccionar...</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Dificultad</label>
                <select
                  value={form.difficultyId}
                  onChange={(e) => setForm({ ...form, difficultyId: e.target.value })}
                  className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                  required
                >
                  <option value="">Seleccionar...</option>
                  {difficulties.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Enunciado</label>
              <textarea
                value={form.statement}
                onChange={(e) => setForm({ ...form, statement: e.target.value })}
                rows={3}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                placeholder="Escribe la pregunta..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Respuestas</label>
              <div className="space-y-2">
                {answers.map((a, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={a.isCorrect}
                      onChange={() => handleAnswerChange(i, 'isCorrect', true)}
                      className="w-4 h-4 text-primary shrink-0"
                    />
                    <input
                      type="text"
                      value={a.statement}
                      onChange={(e) => handleAnswerChange(i, 'statement', e.target.value)}
                      className="flex-1 border border-surface-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                      placeholder={`Respuesta ${i + 1}`}
                      required
                    />
                    {a.isCorrect && (
                      <span className="text-[10px] font-medium text-success bg-green-100 px-2 py-0.5 rounded-full shrink-0">
                        Correcta
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : editingId ? 'Actualizar Pregunta' : 'Guardar Pregunta'}
            </button>
          </form>
        )}

        {/* Questions list */}
        <div className="bg-white rounded-xl border border-surface-border shadow-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-text-secondary mt-2">Cargando preguntas...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="p-8 text-center text-sm text-text-secondary">No hay preguntas registradas</div>
          ) : (
            <div className="divide-y divide-surface-border">
              {questions.map((q) => (
                <div key={q.id} className="px-6 py-4 flex items-center justify-between hover:bg-surface transition-colors">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium text-text-primary truncate">{q.statement}</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {q.topicId?.name || 'Sin tema'} · {q.difficulty?.name || 'Sin dificultad'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleEdit(q)}
                      className="p-1.5 rounded-lg hover:bg-surface-muted transition-colors"
                      title="Editar"
                    >
                      <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      title="Eliminar"
                    >
                      <svg className="w-4 h-4 text-text-muted hover:text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
