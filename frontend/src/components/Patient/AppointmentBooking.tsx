import React, { useState, useEffect } from 'react';
import { Calendar, Clock, UserCheck, CheckCircle2, Search, Stethoscope } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Horario, Usuario } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const AppointmentBooking: React.FC<{ onBookingSuccess?: () => void }> = ({ onBookingSuccess }) => {
  const { addNotification } = useNotifications();

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [medicos, setMedicos] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros de búsqueda
  const [selectedMedicoId, setSelectedMedicoId] = useState<string>('');
  const [selectedFecha, setSelectedFecha] = useState<string>('');
  const [bookingId, setBookingId] = useState<number | null>(null);

  const fetchMedicos = async () => {
    try {
      const res = await apiFetch('/api/usuarios/medicos');
      setMedicos(res);
    } catch (err) {
      console.error('Error al cargar médicos:', err);
    }
  };

  const fetchHorariosDisponibles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('disponibles', 'true');
      if (selectedMedicoId) params.append('medicoId', selectedMedicoId);
      if (selectedFecha) params.append('fecha', selectedFecha);

      const res = await apiFetch(`/api/horarios?${params.toString()}`);
      setHorarios(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al consultar disponibilidad', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicos();
  }, []);

  useEffect(() => {
    fetchHorariosDisponibles();
  }, [selectedMedicoId, selectedFecha]);

  const handleAgendar = async (horario: Horario) => {
    if (!confirm(`¿Confirma el agendamiento de su cita con el/la Dr(a). ${horario.medico.nombre} para el ${new Date(horario.fecha).toLocaleDateString(undefined, { timeZone: 'UTC' })} de ${horario.horaInicio} a ${horario.horaFin}?`)) {
      return;
    }

    setBookingId(horario.id);
    try {
      await apiFetch('/api/citas', {
        method: 'POST',
        body: JSON.stringify({ horarioId: horario.id }),
      });

      addNotification(
        '¡Cita Agendada Exitosamente!',
        `Su cita con Dr(a). ${horario.medico.nombre} para las ${horario.horaInicio} fue confirmada en la aplicación.`,
        'success',
      );

      fetchHorariosDisponibles();
      if (onBookingSuccess) onBookingSuccess();
    } catch (err: any) {
      addNotification('Error al Agendar', err.message || 'No se pudo agendar la cita', 'error');
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Stethoscope size={24} color="var(--primary-500)" />
          Agendamiento de Citas Médicas (CU-06)
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Selecciona el profesional médico de tu preferencia y la fecha deseada para apartar tu cupo.
        </p>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="glass-card" style={{ padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Filtrar por Profesional Médico
          </label>
          <select
            className="input-field"
            value={selectedMedicoId}
            onChange={(e) => setSelectedMedicoId(e.target.value)}
          >
            <option value="">Todos los médicos disponibles</option>
            {medicos.map((m) => (
              <option key={m.id} value={m.id}>
                Dr(a). {m.nombre} ({m.programaAcademico || 'Medicina General'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Filtrar por Fecha
          </label>
          <input
            type="date"
            className="input-field"
            value={selectedFecha}
            onChange={(e) => setSelectedFecha(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* Tarjetas de Horarios Disponibles */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
          Horarios Disponibles
        </h3>

        {loading ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            Buscando horarios médicos disponibles...
          </p>
        ) : horarios.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px 0', fontSize: '0.9rem' }}>
            No hay horarios disponibles para los filtros seleccionados. Intenta con otra fecha o profesional.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {horarios.map((h) => (
              <div
                key={h.id}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-500)' }}>
                      {new Date(h.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                    <span className="badge badge-paciente">
                      {h.cuposDisponibles} {h.cuposDisponibles === 1 ? 'cupo' : 'cupos'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', fontWeight: 800, margin: '8px 0' }}>
                    <Clock size={20} color="var(--primary-500)" />
                    {h.horaInicio} - {h.horaFin}
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <strong>Dr(a). {h.medico?.nombre}</strong> <br />
                    <span>{h.medico?.programaAcademico || 'Medicina General'}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleAgendar(h)}
                  className="btn-primary"
                  style={{ width: '100%' }}
                  disabled={bookingId === h.id || h.cuposDisponibles <= 0}
                >
                  <CheckCircle2 size={18} />
                  {bookingId === h.id ? 'Agendando...' : 'Agendar Cita Médica'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
