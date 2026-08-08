import React, { useState, useEffect } from 'react';
import { Calendar, Clock, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Cita } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const MyAppointments: React.FC = () => {
  const { addNotification } = useNotifications();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtro estado
  const [estadoFilter, setEstadoFilter] = useState('');

  // Modal Cancelación
  const [cancelingCita, setCancelingCita] = useState<Cita | null>(null);
  const [motivo, setMotivo] = useState('');
  const [canceling, setCanceling] = useState(false);

  const fetchCitas = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (estadoFilter) params.append('estado', estadoFilter);
      const res = await apiFetch(`/api/citas?${params.toString()}`);
      setCitas(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al obtener citas', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCitas();
  }, [estadoFilter]);

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelingCita) return;
    setCanceling(true);

    try {
      await apiFetch(`/api/citas/${cancelingCita.id}/cancelar`, {
        method: 'PATCH',
        body: JSON.stringify({ motivoCancelacion: motivo }),
      });

      addNotification(
        'Cita Cancelada',
        `Su cita con Dr(a). ${cancelingCita.horario?.medico?.nombre} ha sido cancelada y el cupo reingresó a la oferta disponible.`,
        'info',
      );

      setCancelingCita(null);
      setMotivo('');
      fetchCitas();
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudo cancelar la cita', 'error');
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={24} color="var(--primary-500)" />
            Mis Citas Médicas e Historial (CU-07, CU-08)
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Consulta de citas programadas, historial anterior y cancelación con liberación de cupo.
          </p>
        </div>
        <button onClick={fetchCitas} className="btn-secondary" style={{ padding: '8px 14px' }}>
          <RefreshCw size={16} /> Recargar Citas
        </button>
      </div>

      {/* Filtro por estado */}
      <div className="glass-card" style={{ padding: '14px', maxWidth: '300px' }}>
        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Filtrar por Estado de Cita
        </label>
        <select
          className="input-field"
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value)}
        >
          <option value="">Todas las citas</option>
          <option value="Programada">Programadas</option>
          <option value="Cancelada">Canceladas</option>
          <option value="Completada">Completadas</option>
        </select>
      </div>

      {/* Listado de Citas */}
      <div className="glass-card" style={{ padding: '20px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Cargando citas...</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID Cita</th>
                  <th>Fecha de Atención</th>
                  <th>Horario</th>
                  <th>Médico Tratante</th>
                  <th>Fecha Agendamiento</th>
                  <th>Estado</th>
                  <th>Acciones / Motivo</th>
                </tr>
              </thead>
              <tbody>
                {citas.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No tienes citas registradas en esta sección
                    </td>
                  </tr>
                ) : (
                  citas.map((c) => (
                    <tr key={c.id}>
                      <td>#{c.id}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-500)' }}>
                        {new Date(c.horario?.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {c.horario?.horaInicio} - {c.horario?.horaFin}
                      </td>
                      <td>
                        <strong>Dr(a). {c.horario?.medico?.nombre}</strong> <br />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {c.horario?.medico?.correo}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {new Date(c.fechaAgendamiento).toLocaleString()}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            c.estado === 'Programada'
                              ? 'badge-active'
                              : c.estado === 'Cancelada'
                              ? 'badge-inactive'
                              : 'badge-medico'
                          }`}
                        >
                          {c.estado}
                        </span>
                      </td>
                      <td>
                        {c.estado === 'Programada' ? (
                          <button
                            onClick={() => setCancelingCita(c)}
                            className="btn-danger"
                            style={{ padding: '6px 12px' }}
                          >
                            <XCircle size={14} /> Cancelar Cita
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {c.motivoCancelacion ? `Motivo: ${c.motivoCancelacion}` : '-'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Confirmar Cancelación */}
      {cancelingCita && (
        <div className="modal-overlay">
          <div className="glass-card modal-content" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}>
              <AlertTriangle size={20} /> Confirmar Cancelación de Cita #{cancelingCita.id}
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Al cancelar la cita con el/la Dr(a). <strong>{cancelingCita.horario?.medico?.nombre}</strong> del día{' '}
              {new Date(cancelingCita.horario?.fecha).toLocaleDateString(undefined, { timeZone: 'UTC' })}, el cupo quedará libre nuevamente para otros usuarios.
            </p>

            <form onSubmit={handleConfirmCancel}>
              <div className="form-group">
                <label>Motivo de la cancelación *</label>
                <textarea
                  className="input-field"
                  rows={3}
                  placeholder="Por favor describa el motivo de la cancelación..."
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setCancelingCita(null)} className="btn-secondary">
                  Volver
                </button>
                <button type="submit" className="btn-danger" disabled={canceling}>
                  {canceling ? 'Cancelando...' : 'Confirmar Cancelación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
