import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Edit2, Calendar, User, ShieldAlert, Sparkles } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Horario, Usuario } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const ScheduleManager: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [medicos, setMedicos] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Formulario Nuevo Horario
  const [medicoId, setMedicoId] = useState<number | ''>('');
  const [fecha, setFecha] = useState<string>('');
  const [horaInicio, setHoraInicio] = useState<string>('');
  const [horaFin, setHoraFin] = useState<string>('');
  const [cuposDisponibles, setCuposDisponibles] = useState<number>(1);
  const [creating, setCreating] = useState(false);

  const fetchHorarios = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/horarios');
      setHorarios(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al cargar los horarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicos = async () => {
    if (user?.rol?.nombre === 'Administrador') {
      try {
        const res = await apiFetch('/api/usuarios/medicos');
        setMedicos(res);
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchHorarios();
    fetchMedicos();
  }, []);

  const isFormValid = fecha.length > 0 && horaInicio.length > 0 && horaFin.length > 0 && horaInicio < horaFin && cuposDisponibles > 0;

  const handleCrearHorario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setCreating(true);
    try {
      const bodyPayload: any = {
        fecha,
        horaInicio,
        horaFin,
        cuposDisponibles: Number(cuposDisponibles),
      };

      if (user?.rol?.nombre === 'Administrador' && medicoId) {
        bodyPayload.medicoId = Number(medicoId);
      }

      await apiFetch('/api/horarios', {
        method: 'POST',
        body: JSON.stringify(bodyPayload),
      });

      addNotification('Bloque Creado', 'Horario de atención publicado con éxito', 'success');
      setFecha('');
      setHoraInicio('');
      setHoraFin('');
      setCuposDisponibles(1);
      fetchHorarios();
    } catch (err: any) {
      addNotification('Error al Crear', err.message || 'Solapamiento o conflicto de horarios', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este bloque de horario de atención?')) return;
    try {
      await apiFetch(`/api/horarios/${id}`, {
        method: 'DELETE',
      });
      addNotification('Eliminado', 'Bloque de horario eliminado correctamente', 'info');
      fetchHorarios();
    } catch (err: any) {
      addNotification('Error', err.message || 'No se puede eliminar el horario', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
          Gestión de Horarios y Disponibilidad
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
          Creación y modificación de bloques de atención para la comunidad.
        </p>
      </div>

      {/* Formulario de Creación de Horarios */}
      <div className="ui-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={20} color="var(--azul-institucional)" /> Crear Nuevo Bloque de Atención
        </h3>

        <form onSubmit={handleCrearHorario}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            {user?.rol?.nombre === 'Administrador' && (
              <div className="form-group">
                <label className="form-label-small">Médico *</label>
                <select className="input-field" value={medicoId} onChange={(e) => setMedicoId(Number(e.target.value))} required>
                  <option value="">Seleccione Médico...</option>
                  {medicos.map((m) => (
                    <option key={m.id} value={m.id}>
                      Dr(a). {m.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="form-label-small">Fecha de Atención *</label>
              <input type="date" className="input-field" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label-small">Hora Inicio *</label>
              <input type="time" className="input-field" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label-small">Hora Fin *</label>
              <input type="time" className="input-field" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label-small">Cupos *</label>
              <input type="number" min={1} max={20} className="input-field" value={cuposDisponibles} onChange={(e) => setCuposDisponibles(Number(e.target.value))} required />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button type="submit" className={`btn-azul ${isFormValid ? 'btn-verde-animated' : ''}`} disabled={creating}>
              <Sparkles size={18} /> {creating ? 'Guardando...' : 'Publicar Horario de Atención'}
            </button>
          </div>
        </form>
      </div>

      {/* Lista de Horarios Creados */}
      <div className="ui-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)', marginBottom: '16px' }}>
          Bloques de Atención Creados
        </h3>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Cargando bloques...</p>
        ) : (
          <div className="table-container">
            <table className="table-inst">
              <thead>
                <tr>
                  <th>FECHA</th>
                  <th>MÉDICO</th>
                  <th>FRANJA HORARIA</th>
                  <th>CUPOS DISPONIBLES</th>
                  <th style={{ textAlign: 'right' }}>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {horarios.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No hay horarios publicados registrados
                    </td>
                  </tr>
                ) : (
                  horarios.map((h) => (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 600 }}>
                        {new Date(h.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td>Dr(a). {h.medico?.nombre}</td>
                      <td style={{ fontWeight: 700, color: 'var(--azul-deep)' }}>
                        {h.horaInicio} - {h.horaFin}
                      </td>
                      <td>
                        <span className="badge-status badge-confirmada">
                          <span className="status-dot" /> {h.cuposDisponibles} cupos
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button onClick={() => handleEliminar(h.id)} className="btn-text-danger">
                          <Trash2 size={16} /> Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
