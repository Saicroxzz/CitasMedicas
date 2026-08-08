import React, { useState, useEffect } from 'react';
import { CalendarCheck, User, Phone, BookOpen, RefreshCw, XCircle } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Cita } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const DoctorAgenda: React.FC = () => {
  const { addNotification } = useNotifications();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAgenda = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/citas');
      setCitas(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al obtener la agenda', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgenda();
  }, []);

  const handleCancelarCitaMedico = async (citaId: number) => {
    const motivo = prompt('Ingrese el motivo de cancelación de la cita:');
    if (!motivo) return;

    try {
      await apiFetch(`/api/citas/${citaId}/cancelar`, {
        method: 'PATCH',
        body: JSON.stringify({ motivoCancelacion: motivo }),
      });
      addNotification('Cita Cancelada', 'Cita cancelada correctamente y cupo liberado', 'info');
      fetchAgenda();
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al cancelar la cita', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarCheck size={24} color="var(--primary-500)" />
            Agenda Pacientes Atendidos
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Listado de pacientes con citas agendadas en tus horarios.
          </p>
        </div>
        <button onClick={fetchAgenda} className="btn-secondary" style={{ padding: '8px 14px' }}>
          <RefreshCw size={16} /> Recargar Agenda
        </button>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Cargando agenda...</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Fecha Atencion</th>
                  <th>Horario</th>
                  <th>Paciente</th>
                  <th>Contacto / Programa</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citas.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No tienes pacientes agendados aún
                    </td>
                  </tr>
                ) : (
                  citas.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, color: 'var(--accent-500)' }}>
                        {new Date(c.horario?.fecha).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                      </td>
                      <td>
                        {c.horario?.horaInicio} - {c.horario?.horaFin}
                      </td>
                      <td>
                        <strong>{c.paciente?.nombre}</strong> <br />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {c.paciente?.correo}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {c.paciente?.programaAcademico || 'N/A'} <br />
                        {c.paciente?.telefono && `Tel: ${c.paciente.telefono}`}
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
                        {c.estado === 'Programada' && (
                          <button
                            onClick={() => handleCancelarCitaMedico(c.id)}
                            className="btn-danger"
                            title="Cancelar cita médica"
                          >
                            <XCircle size={14} /> Cancelar
                          </button>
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
    </div>
  );
};
