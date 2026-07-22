import { useState, useEffect } from 'react';
import api from '../../api/client';
import type { ApiResponse } from '../../types';

interface Topic {
  id: string;
  name: string;
  subjectId?: { id: string; name: string };
}

interface Subject {
  id: string;
  name: string;
}

export default function AdminTopics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubjectId, setNewSubjectId] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setNewName('');
    setNewSubjectId('');
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, sRes] = await Promise.all([
        api.get<ApiResponse<Topic>>('/topics?limit=100'),
        api.get<ApiResponse<Subject>>('/subjects?limit=100'),
      ]);
      setTopics(tRes.data.data || []);
      setSubjects(sRes.data.data || []);
    } catch {
      setMsg('Error al cargar datos');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleEdit = (t: Topic) => {
    setEditingId(t.id);
    setNewName(t.name);
    setNewSubjectId(t.subjectId?.id || '');
    setShowForm(true);
    setMsg('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSubjectId) return;
    setSaving(true);
    setMsg('');
    const isEditing = !!editingId;
    try {
      if (isEditing) {
        await api.patch(`/topics/${editingId}`, { name: newName, subjectId: newSubjectId });
        setMsg('Tema actualizado exitosamente');
      } else {
        await api.post('/topics', { name: newName, subjectId: newSubjectId });
        setMsg('Tema creado exitosamente');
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
    if (!confirm('¿Eliminar este tema?')) return;
    try {
      await api.delete(`/topics/${id}`);
      setTopics((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setMsg('Error al eliminar');
      setMsgType('error');
    }
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary">Gestionar Temas</h2>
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
            {showForm ? 'Cancelar' : editingId ? 'Editando...' : 'Nuevo Tema'}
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

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl border border-surface-border p-6 shadow-card space-y-4 mb-6 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Materia</label>
              <select
                value={newSubjectId}
                onChange={(e) => setNewSubjectId(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                required
              >
                <option value="">Seleccionar materia...</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Nombre del tema</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full border border-surface-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-50"
                placeholder="Ej: Fundamentos de Programación"
                required
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : editingId ? 'Actualizar Tema' : 'Crear Tema'}
            </button>
          </form>
        )}

        <div className="bg-white rounded-xl border border-surface-border shadow-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : topics.length === 0 ? (
            <div className="p-8 text-center text-sm text-text-secondary">No hay temas registrados</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-surface">
                  <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-3 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Materia</th>
                  <th className="px-6 py-3 text-right text-[10px] font-semibold text-text-muted uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {topics.map((t) => (
                  <tr key={t.id} className="hover:bg-surface transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-text-primary">{t.name}</td>
                    <td className="px-6 py-4 text-sm text-text-secondary hidden sm:table-cell">{t.subjectId?.name || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleEdit(t)} className="text-xs text-primary font-medium hover:underline mr-3">Editar</button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="text-xs text-error font-medium hover:underline"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
