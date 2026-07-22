import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import type { ApiResponse } from '../../types';

interface Carrera { id: string; name: string; careerCode: number; }
interface Semestre { id: string; careerNumber: number; career?: { id: string; name: string; }; }
interface Asignatura { id: string; name: string; semester?: { id: string; careerNumber: number; career?: { id: string; name: string; }; }; }
interface Tema { id: string; name: string; subject?: { id: string; name: string; }; }
interface Pregunta { id: string; statement: string; topic?: { id: string; name: string; }; difficulty?: { id: string; name: string; }; }
interface Difficulty { id: string; name: string; }

type Tab = 'carreras' | 'semestres' | 'asignaturas' | 'temas' | 'preguntas';

const ALL_TABS: { key: Tab; label: string }[] = [
  { key: 'carreras', label: 'Carreras' },
  { key: 'semestres', label: 'Semestres' },
  { key: 'asignaturas', label: 'Asignaturas' },
  { key: 'temas', label: 'Temas' },
  { key: 'preguntas', label: 'Preguntas' },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('asignaturas');
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');

  // Carreras
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [newCarrera, setNewCarrera] = useState('');
  const [newCarreraCode, setNewCarreraCode] = useState('');

  // Semestres
  const [semestres, setSemestres] = useState<Semestre[]>([]);
  const [newSemestreNum, setNewSemestreNum] = useState('');
  const [newSemestreCarreraId, setNewSemestreCarreraId] = useState('');

  // Asignaturas
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [newAsignatura, setNewAsignatura] = useState('');
  const [asignaturaSemestreId, setAsignaturaSemestreId] = useState('');

  // Temas
  const [temas, setTemas] = useState<Tema[]>([]);
  const [newTema, setNewTema] = useState('');
  const [temaSubjectId, setTemaSubjectId] = useState('');
  const [temaCarreraId, setTemaCarreraId] = useState('');
  const [temaSemestreId, setTemaSemestreId] = useState('');
  const [asignaturaCarreraId, setAsignaturaCarreraId] = useState('');

  // Preguntas
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [formPregunta, setFormPregunta] = useState({ statement: '', topicId: '', difficultyId: '' });
  const [answers, setAnswers] = useState([
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
    { statement: '', isCorrect: false },
  ]);
  const [qCarreraId, setQCarreraId] = useState('');
  const [qSemestreId, setQSemestreId] = useState('');
  const [qAsignaturaId, setQAsignaturaId] = useState('');

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isStaff = user?.rol === 'ADMIN' || user?.rol === 'PROFESOR';

  const canCreate = (_tab: Tab): boolean => {
    return isStaff;
  };

  const canDelete = (_tab: Tab): boolean => {
    return isStaff;
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, aRes, tRes, qRes, dRes] = await Promise.all([
        api.get<ApiResponse<Carrera>>('/career?limit=100'),
        api.get<ApiResponse<Semestre>>('/semester?limit=100'),
        api.get<ApiResponse<Asignatura>>('/subjects?limit=100'),
        api.get<ApiResponse<Tema>>('/topics?limit=100'),
        api.get<ApiResponse<Pregunta>>('/questions?limit=100'),
        api.get<ApiResponse<Difficulty>>('/difficulties?limit=100'),
      ]);
      setCarreras(cRes.data.data || []);
      setSemestres(sRes.data.data || []);
      setAsignaturas(aRes.data.data || []);
      setTemas(tRes.data.data || []);
      setPreguntas(qRes.data.data || []);
      setDifficulties(dRes.data.data || []);
    } catch {
      setMsg('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleAnswerChange = (index: number, field: string, value: unknown) => {
    const updated = [...answers];
    (updated[index] as Record<string, unknown>)[field] = value;
    if (field === 'isCorrect' && value) {
      updated.forEach((a, i) => { if (i !== index) a.isCorrect = false; });
    }
    setAnswers(updated);
  };

  const handleEdit = (item: Carrera | Semestre | Asignatura | Tema | Pregunta) => {
    setEditingId(item.id);
    setShowForm(true);
    setMsg('');
    switch (activeTab) {
      case 'carreras': {
        const c = item as Carrera;
        setNewCarrera(c.name);
        setNewCarreraCode(String(c.careerCode));
        break;
      }
      case 'semestres': {
        const s = item as Semestre;
        setNewSemestreNum(String(s.careerNumber));
        setNewSemestreCarreraId(s.career?.id || '');
        break;
      }
      case 'asignaturas': {
        const a = item as Asignatura;
        setNewAsignatura(a.name);
        setAsignaturaSemestreId(a.semester?.id || '');
        const sem = semestres.find(s => s.id === a.semester?.id);
        setAsignaturaCarreraId(sem?.career?.id || '');
        break;
      }
      case 'temas': {
        const t = item as Tema;
        setNewTema(t.name);
        setTemaSubjectId(t.subject?.id || '');
        const subj = asignaturas.find(a => a.id === t.subject?.id);
        const sem = semestres.find(s => s.id === subj?.semester?.id);
        setTemaSemestreId(subj?.semester?.id || '');
        setTemaCarreraId(sem?.career?.id || '');
        break;
      }
      case 'preguntas': {
        const q = item as Pregunta;
        setFormPregunta({
          statement: q.statement,
          topicId: q.topic?.id || '',
          difficultyId: q.difficulty?.id || '',
        });
        const topic = temas.find(t => t.id === q.topic?.id);
        const subj = asignaturas.find(a => a.id === topic?.subject?.id);
        const sem = semestres.find(s => s.id === subj?.semester?.id);
        setQCarreraId(sem?.career?.id || '');
        setQSemestreId(subj?.semester?.id || '');
        setQAsignaturaId(topic?.subject?.id || '');
        api.get(`/questions/${q.id}`).then(res => {
          const full = res.data;
          if (full.answer && full.answer.length === 4) {
            setAnswers(full.answer.map((a: any) => ({ statement: a.statement, isCorrect: a.isCorrect })));
          }
        }).catch(() => {});
        break;
      }
    }
  };

  const resetFormFields = () => {
    setNewCarrera('');
    setNewCarreraCode('');
    setNewSemestreNum('');
    setNewSemestreCarreraId('');
    setNewAsignatura('');
    setAsignaturaSemestreId('');
    setAsignaturaCarreraId('');
    setNewTema('');
    setTemaSubjectId('');
    setTemaCarreraId('');
    setTemaSemestreId('');
    setFormPregunta({ statement: '', topicId: '', difficultyId: '' });
    setAnswers([
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
      { statement: '', isCorrect: false },
    ]);
    setQCarreraId('');
    setQSemestreId('');
    setQAsignaturaId('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    const isEditing = !!editingId;
    try {
      switch (activeTab) {
        case 'carreras': {
          const payload = { name: newCarrera, careerCode: Number(newCarreraCode) };
          if (isEditing) {
            await api.patch(`/career/${editingId}`, payload);
          } else {
            await api.post('/career', payload);
          }
          break;
        }
        case 'semestres': {
          const payload = { careerNumber: Number(newSemestreNum), careerId: newSemestreCarreraId };
          if (isEditing) {
            await api.patch(`/semester/${editingId}`, payload);
          } else {
            await api.post('/semester', payload);
          }
          break;
        }
        case 'asignaturas': {
          const payload = { name: newAsignatura, semesterId: asignaturaSemestreId };
          if (isEditing) {
            await api.patch(`/subjects/${editingId}`, payload);
          } else {
            await api.post('/subjects', payload);
          }
          break;
        }
        case 'temas': {
          const payload = { name: newTema, subjectId: temaSubjectId };
          if (isEditing) {
            await api.patch(`/topics/${editingId}`, payload);
          } else {
            await api.post('/topics', payload);
          }
          break;
        }
        case 'preguntas': {
          if (!isEditing) {
            if (!answers.some(a => a.isCorrect)) {
              setMsg('Debes marcar una respuesta como correcta');
              setSaving(false);
              return;
            }
            if (answers.some(a => !a.statement.trim())) {
              setMsg('Todas las respuestas deben tener texto');
              setSaving(false);
              return;
            }
          }
          const questionPayload = {
            statement: formPregunta.statement,
            topicId: formPregunta.topicId,
            difficultyId: formPregunta.difficultyId,
          };
          if (isEditing) {
            await api.patch(`/questions/${editingId}`, questionPayload);
          } else {
            const qRes = await api.post('/questions', questionPayload);
            const questionId = qRes.data.id;
            for (const a of answers) {
              await api.post('/answers', { statement: a.statement, isCorrect: a.isCorrect, questionId });
            }
          }
          break;
        }
      }
      setMsg(isEditing ? 'Actualizado exitosamente' : 'Creado exitosamente');
      resetFormFields();
      setEditingId(null);
      loadAll();
      setShowForm(false);
    } catch (err: any) {
      setMsg(err?.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const deleteId = confirmId;
    if (!deleteId) return;
    setMsg('');
    try {
      switch (activeTab) {
        case 'carreras': {
          await api.delete(`/career/${deleteId}`);
          setCarreras(prev => prev.filter(c => c.id !== deleteId));
          break;
        }
        case 'semestres': {
          await api.delete(`/semester/${deleteId}`);
          setSemestres(prev => prev.filter(s => s.id !== deleteId));
          break;
        }
        case 'asignaturas': {
          await api.delete(`/subjects/${deleteId}`);
          setAsignaturas(prev => prev.filter(a => a.id !== deleteId));
          break;
        }
        case 'temas': {
          await api.delete(`/topics/${deleteId}`);
          setTemas(prev => prev.filter(t => t.id !== deleteId));
          break;
        }
        case 'preguntas': {
          await api.delete(`/questions/${deleteId}`);
          setPreguntas(prev => prev.filter(q => q.id !== deleteId));
          break;
        }
      }
    } catch {
      setMsg('Error al eliminar');
    }
  };

  const currentItems = (): (Carrera | Semestre | Asignatura | Tema | Pregunta)[] => {
    switch (activeTab) {
      case 'carreras': return carreras;
      case 'semestres': return semestres;
      case 'asignaturas': return asignaturas;
      case 'temas': return temas;
      case 'preguntas': return preguntas;
    }
  };

  const itemLabel = (item: Carrera | Semestre | Asignatura | Tema | Pregunta): string => {
    if ('careerNumber' in item) {
      const s = item as Semestre;
      return `${s.career?.name || '?'}, Semestre ${s.careerNumber}`;
    }
    if ('statement' in item) return (item as Pregunta).statement;
    if ('name' in item) return (item as Carrera | Asignatura | Tema).name;
    return '';
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-surface-border shadow-card px-6 py-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-3">
              <button
                onClick={() => navigate('/')}
                className="p-2 rounded-lg hover:bg-surface-muted transition-colors mt-0.5"
              >
                <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h2 className="text-xl font-bold text-text-primary">Administración</h2>
              </div>
            </div>
            {canCreate(activeTab) && (
              <button
                onClick={() => {
                  if (showForm) {
                    setShowForm(false);
                    setEditingId(null);
                    resetFormFields();
                  } else {
                    setShowForm(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                {showForm ? 'Cancelar' : editingId ? 'Editando...' : 'Nuevo'}
              </button>
            )}
          </div>
        </div>

        {msg && (
          <div className={`p-3 rounded-lg text-sm mb-4 ${
            msg.includes('Error')
              ? 'bg-error-light border border-red-200 text-error-dark'
              : 'bg-success-light border border-green-200 text-success-dark'
          }`}>
            {msg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b rounded-xl border border-surface-border bg-white border-surface-border">
          {ALL_TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setShowForm(false); setEditingId(null); resetFormFields(); setMsg(''); }}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px shrink-0 ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:text-text-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form */}
        {showForm && canCreate(activeTab) && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl border border-surface-border p-6 shadow-card space-y-4 mb-6">
            {activeTab === 'carreras' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre de la carrera</label>
                  <input
                    type="text"
                    value={newCarrera}
                    onChange={e => setNewCarrera(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    placeholder="Ej: Ingeniería en Computación"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Código de carrera</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newCarreraCode}
                    onChange={e => setNewCarreraCode(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    placeholder="Ej: 101"
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'semestres' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Carrera</label>
                  <select
                    value={newSemestreCarreraId}
                    onChange={e => setNewSemestreCarreraId(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    required
                  >
                    <option value="">Seleccionar carrera...</option>
                    {carreras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Número de semestre</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newSemestreNum}
                    onChange={e => setNewSemestreNum(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    placeholder="Ej: 1"
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'asignaturas' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Carrera</label>
                  <select
                    value={asignaturaCarreraId}
                    onChange={e => { setAsignaturaCarreraId(e.target.value); setAsignaturaSemestreId(''); }}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    required
                  >
                    <option value="">Seleccionar carrera...</option>
                    {carreras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Semestre</label>
                  <select
                    value={asignaturaSemestreId}
                    onChange={e => setAsignaturaSemestreId(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    disabled={!asignaturaCarreraId}
                    required
                  >
                    <option value="">Seleccionar semestre...</option>
                    {semestres.filter(s => s.career?.id === asignaturaCarreraId).map(s => (
                      <option key={s.id} value={s.id}>Semestre {s.careerNumber}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre de la asignatura</label>
                  <input
                    type="text"
                    value={newAsignatura}
                    onChange={e => setNewAsignatura(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    placeholder="Ej: Programación Orientada a Objetos"
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'temas' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Carrera</label>
                  <select
                    value={temaCarreraId}
                    onChange={e => { setTemaCarreraId(e.target.value); setTemaSemestreId(''); setTemaSubjectId(''); }}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    required
                  >
                    <option value="">Seleccionar carrera...</option>
                    {carreras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Semestre</label>
                  <select
                    value={temaSemestreId}
                    onChange={e => { setTemaSemestreId(e.target.value); setTemaSubjectId(''); }}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    disabled={!temaCarreraId}
                    required
                  >
                    <option value="">Seleccionar semestre...</option>
                    {semestres.filter(s => s.career?.id === temaCarreraId).map(s => (
                      <option key={s.id} value={s.id}>Semestre {s.careerNumber}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Asignatura</label>
                  <select
                    value={temaSubjectId}
                    onChange={e => setTemaSubjectId(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    disabled={!temaSemestreId}
                    required
                  >
                    <option value="">Seleccionar asignatura...</option>
                    {asignaturas.filter(a => a.semester?.id === temaSemestreId).map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre del tema</label>
                  <input
                    type="text"
                    value={newTema}
                    onChange={e => setNewTema(e.target.value)}
                    className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    placeholder="Ej: Clases y Objetos"
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'preguntas' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Carrera</label>
                    <select
                      value={qCarreraId}
                      onChange={e => { setQCarreraId(e.target.value); setQSemestreId(''); setQAsignaturaId(''); setFormPregunta({ ...formPregunta, topicId: '' }); }}
                      className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                    >
                      <option value="">Seleccionar carrera...</option>
                      {carreras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Semestre</label>
                    <select
                      value={qSemestreId}
                      onChange={e => { setQSemestreId(e.target.value); setQAsignaturaId(''); setFormPregunta({ ...formPregunta, topicId: '' }); }}
                      className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                      disabled={!qCarreraId}
                    >
                      <option value="">Seleccionar semestre...</option>
                      {semestres.filter(s => s.career?.id === qCarreraId).map(s => (
                        <option key={s.id} value={s.id}>Semestre {s.careerNumber}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Asignatura</label>
                    <select
                      value={qAsignaturaId}
                      onChange={e => { setQAsignaturaId(e.target.value); setFormPregunta({ ...formPregunta, topicId: '' }); }}
                      className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                      disabled={!qSemestreId}
                    >
                      <option value="">Seleccionar asignatura...</option>
                      {asignaturas.filter(a => a.semester?.id === qSemestreId).map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Tema</label>
                    <select
                      value={formPregunta.topicId}
                      onChange={e => setFormPregunta({ ...formPregunta, topicId: e.target.value })}
                      className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                      disabled={!qAsignaturaId}
                      required
                    >
                      <option value="">Seleccionar tema...</option>
                      {temas.filter(t => t.subject?.id === qAsignaturaId).map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Dificultad</label>
                    <select
                      value={formPregunta.difficultyId}
                      onChange={e => setFormPregunta({ ...formPregunta, difficultyId: e.target.value })}
                      className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                      required
                    >
                      <option value="">Seleccionar...</option>
                      {difficulties.filter(d => d.name !== 'INTERMEDIO').map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Enunciado</label>
                  <textarea
                    value={formPregunta.statement}
                    onChange={e => setFormPregunta({ ...formPregunta, statement: e.target.value })}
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
                          onChange={e => handleAnswerChange(i, 'statement', e.target.value)}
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
              </>
            )}

            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : editingId ? 'Actualizar' : `Crear ${activeTab === 'carreras' ? 'Carrera' : activeTab === 'semestres' ? 'Semestre' : activeTab === 'asignaturas' ? 'Asignatura' : activeTab === 'temas' ? 'Tema' : 'Pregunta'}`}
            </button>
          </form>
        )}

        {/* List */}
        <div className="bg-white rounded-xl border border-surface-border shadow-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-text-secondary mt-2">Cargando...</p>
            </div>
          ) : currentItems().length === 0 ? (
            <div className="p-8 text-center text-sm text-text-secondary">
              No hay {activeTab === 'carreras' ? 'carreras' : activeTab === 'semestres' ? 'semestres' : activeTab === 'asignaturas' ? 'asignaturas' : activeTab === 'temas' ? 'temas' : 'preguntas'} registrados
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {currentItems().map(item => (
                <div key={item.id} className="px-6 py-4 flex items-center justify-between hover:bg-surface transition-colors">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium text-text-primary truncate">{itemLabel(item)}</p>
                    {activeTab === 'carreras' && (
                      <p className="text-xs text-text-muted">Código: {(item as Carrera).careerCode}</p>
                    )}
                    {activeTab === 'semestres' && (
                      <p className="text-xs text-text-muted">
                        {(item as Semestre).career?.name || 'Sin carrera'}
                      </p>
                    )}
                    {activeTab === 'asignaturas' && (
                      <p className="text-xs text-text-muted">
                        {(() => {
                          const sem = (item as Asignatura).semester;
                          return sem
                            ? `Semestre ${sem.careerNumber}${sem.career ? ` · ${sem.career.name}` : ''}`
                            : 'Sin semestre';
                        })()}
                      </p>
                    )}
                    {activeTab === 'temas' && (
                      <p className="text-xs text-text-muted">
                        {(item as Tema).subject?.name || 'Sin asignatura'}
                      </p>
                    )}
                    {activeTab === 'preguntas' && (
                      <p className="text-xs text-text-muted">
                        {(item as Pregunta).topic?.name || 'Sin tema'} · {(item as Pregunta).difficulty?.name || 'Sin dificultad'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-1.5 rounded-lg hover:bg-surface-muted transition-colors"
                      title="Editar"
                    >
                      <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    {canDelete(activeTab) && (
                      <button
                        onClick={() => setConfirmId(item.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="Eliminar"
                      >
                        <svg className="w-4 h-4 text-text-muted hover:text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Confirm modal */}
      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 mx-4 max-w-sm w-full">
            <h3 className="text-sm font-semibold text-text-primary mb-2">Confirmar eliminación</h3>
            <p className="text-sm text-text-secondary mb-5">¿Estás seguro que quieres borrar este registro?</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmId(null)}
                className="px-4 py-2 text-sm font-medium text-text-secondary bg-surface rounded-lg hover:bg-surface-muted transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  await handleDelete();
                  setConfirmId(null);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-error rounded-lg hover:bg-red-700 transition-colors"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
