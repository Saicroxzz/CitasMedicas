import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Trash2, Edit, AlertCircle, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Horario, Usuario } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const ScheduleManager: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [medicosList, setMedicosList] = useState<Usuario[]>([]);
  const [selectedMedicoId, setSelectedMedicoId] = useState<number | undefined>(
    user?.rol?.nombre === 'Médico' ? user.id : undefined,
  );
  const [loading, setLoading] = useState(true);

  // Formulario Nuevo Horario
  const [fecha, setFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('09:00');
  const [cuposDisponibles, setCuposDisponibles] = useState(1);
  const [medicoFormId, setMedicoFormId] = useState<number | undefined>(user?.id);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchHorarios = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedMedicoId) params.append('medicoId', selectedMedicoId.toString());
      const res = await apiFetch(`/api/horarios?${params.toString()}`);
      setHorarios(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudieron cargar los horarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicos = async () => {
    if (user?.rol?.nombre === 'Administrador') {
      try {
        const res = await apiFetch('/api/usuarios/medicos');
        setMedicosList(res);
        if (res.length > 0 && !medicoFormId) {
          setMedicoFormId(res[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchHorarios();
    fetchMedicos();
  }, [selectedMedicoId]);

  const handleCrearHorario = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await apiFetch('/api/horarios', {
        method: 'POST',
        body: JSON.stringify({
          medicoId: user?.rol?.nombre === 'Administrador' ? medicoFormId : undefined,
          fecha,
          horaInicio,
          horaFin,
          cuposDisponibles: Number(cuposDisponibles),
        }),
      });

      addNotification('Horario Creado', `Bloque para el ${fecha} (${horaInicio}-${horaFin}) creado con exito`, 'success');
      setFecha('');
      fetchHorarios();
    } catch (err: any) {
      setFormError(err.message || 'Error al crear horario');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEliminarHorario = async (id: number) => {
    if (!confirm('¿Desea eliminar este bloque de horario?')) return;
    try {
      await apiFetch(`/api/horarios/${id}`, { method: 'DELETE' });
      addNotification('Horario Eliminado', 'Bloque de horario eliminado correctamente', 'info');
      fetchHorarios();
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudo eliminar el horario', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={24} color="var(--accent-500)" />
            Gestión de Horarios Médicos (CU-03, CU-04, CU-05)
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Definición de franjas de disponibilidad y cupos de atención.
          </p>
        </div>
        <button onClick={fetchHorarios} className="btn-secondary" style={{ padding: '8px 14px' }}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        {/* Formulario de Creación */}
        <div className="glass-card" style={{ padding: '24px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} color="var(--primary-500)" /> Crear Bloque de Atención
          </h3>

          {formError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleCrearHorario}>
            {user?.rol?.nombre === 'Administrador' && (
              <div className="form-group">
                <label>Seleccionar Médico</label>
                <select
                  className="input-field"
                  value={medicoFormId}
                  onChange={(e) => setMedicoFormId(Number(e.target.value))}
                  required
                >
                  {medicosList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} ({m.correo})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Fecha de Atención *</label>
              <input
                type="date"
                className="input-field"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>Hora Inicio *</label>
                <input
                  type="time"
                  className="input-field"
                  value={horaInicio}
                  onChange={(e) => setHoraInicio(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Hora Fin *</label>
                <input
                  type="time"
                  className="input-field"
                  value={horaFin}
                  onChange={(e) => setHoraFin(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Cupos Disponibles *</label>
              <input
                type="number"
                min="1"
                max="20"
                className="input-field"
                value={cuposDisponibles}
                onChange={(e) => setCuposDisponibles(Number(e.target.value))}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={submitting}>
              {submitting ? 'Guardando...' : 'Publicar Horario'}
            </button>
          </form>
        </div>

        {/* Lista de Horarios Creados */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
            Bloques de Horario Configurados
          </h3>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Cargando franjas de atención...</p>
          ) : horarios.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No existen franjas configuradas aún.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
              {horarios.map((h) => (
                <div
                  key={h.id}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-500)' }}>
                        {new Date(h.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="badge badge-paciente">
                        {h.cuposDisponibles} cupos
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', fontWeight: 600 }}>
                      <Clock size={16} color="var(--primary-500)" />
                      {h.horaInicio} - {h.horaFin}
                    </div>

                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                      Dr(a). {h.medico?.nombre}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      onClick={() => handleEliminarHorario(h.id)}
                      className="btn-danger"
                      title="Eliminar bloque de horario"
                    >
                      <Trash2 size={14} /> Eliminar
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
};
