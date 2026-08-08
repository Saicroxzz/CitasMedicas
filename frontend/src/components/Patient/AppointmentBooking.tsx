import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle2, ShieldAlert, Sparkles, Filter } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Horario, Usuario } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onBookingSuccess: () => void;
}

export const AppointmentBooking: React.FC<Props> = ({ onBookingSuccess }) => {
  const { addNotification } = useNotifications();

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [medicos, setMedicos] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [selectedMedicoId, setSelectedMedicoId] = useState<string>('');
  const [selectedFecha, setSelectedFecha] = useState<string>('');

  // Selección de slot para agendar
  const [selectedHorario, setSelectedHorario] = useState<Horario | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchMedicos = async () => {
    try {
      const res = await apiFetch('/api/usuarios/medicos');
      setMedicos(res);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHorariosDisponibles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('soloDisponibles', 'true');
      if (selectedMedicoId) params.append('medicoId', selectedMedicoId);
      if (selectedFecha) params.append('fecha', selectedFecha);

      const res = await apiFetch(`/api/horarios?${params.toString()}`);
      setHorarios(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al obtener horarios disponibles', 'error');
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

  const handleAgendar = async () => {
    if (!selectedHorario) return;

    setSubmitting(true);
    try {
      await apiFetch('/api/citas', {
        method: 'POST',
        body: JSON.stringify({ horarioId: selectedHorario.id }),
      });

      addNotification(
        'Cita Agendada',
        `Tu cita con Dr(a). ${selectedHorario.medico?.nombre} ha sido confirmada con éxito.`,
        'success',
      );
      onBookingSuccess();
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudo agendar la cita', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
          Agendar Cita Médica
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
          Selecciona un horario de atención disponible publicado por el personal médico.
        </p>
      </div>

      {/* Filtros de Búsqueda de Horarios */}
      <div className="ui-card" style={{ padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div>
          <label className="form-label-small">FILTRAR POR MÉDICO</label>
          <select
            className="input-field"
            value={selectedMedicoId}
            onChange={(e) => setSelectedMedicoId(e.target.value)}
          >
            <option value="">Todos los Médicos Especialistas</option>
            {medicos.map((m) => (
              <option key={m.id} value={m.id}>
                Dr(a). {m.nombre} ({m.programaAcademico || 'Medicina General'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label-small">FILTRAR POR FECHA</label>
          <input
            type="date"
            className="input-field"
            value={selectedFecha}
            onChange={(e) => setSelectedFecha(e.target.value)}
          />
        </div>
      </div>

      {/* Slots de Horarios Disponibles */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>Cargando disponibilidad de agendas...</p>
      ) : horarios.length === 0 ? (
        <div className="ui-card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No hay horarios de atención disponibles con los filtros seleccionados.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {horarios.map((h) => {
            const isSelected = selectedHorario?.id === h.id;
            return (
              <div
                key={h.id}
                onClick={() => setSelectedHorario(h)}
                className={`ui-card ${isSelected ? 'hero-cita-card' : ''}`}
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  borderColor: isSelected ? 'var(--verde-salud)' : 'var(--border-color)',
                  background: isSelected ? 'var(--badge-success-bg)' : 'var(--bg-surface)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--azul-institucional)' }}>
                    {new Date(h.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="badge-status badge-confirmada">
                    <span className="status-dot" /> {h.cuposDisponibles} cupos
                  </span>
                </div>

                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--azul-deep)', marginBottom: '8px' }}>
                  {h.horaInicio} - {h.horaFin}
                </div>

                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Dr(a). {h.medico?.nombre}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {h.medico?.programaAcademico || 'Medicina General'}
                </span>

                {isSelected && (
                  <div style={{ marginTop: '12px', color: 'var(--verde-salud-dark)', fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={16} /> Horario Seleccionado
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Botón de Confirmación con Animación Verde Salud */}
      {selectedHorario && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button
            onClick={handleAgendar}
            className="btn-verde btn-verde-animated"
            style={{ padding: '12px 28px', fontSize: '1rem' }}
            disabled={submitting}
          >
            <Sparkles size={20} />
            {submitting ? 'Confirmando Cita...' : `Confirmar Cita para el ${selectedHorario.horaInicio}`}
          </button>
        </div>
      )}
    </div>
  );
};
