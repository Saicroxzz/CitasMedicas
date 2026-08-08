import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle2, XCircle, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Cita, Horario } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [horariosDisponibles, setHorariosDisponibles] = useState<Horario[]>([]);
  const [citasAgendadas, setCitasAgendadas] = useState<Cita[]>([]);
  const [selectedHorario, setSelectedHorario] = useState<Horario | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hRes, cRes] = await Promise.all([
        apiFetch('/api/horarios?soloDisponibles=true'),
        apiFetch('/api/citas'),
      ]);
      setHorariosDisponibles(hRes);
      setCitasAgendadas(cRes);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAgendar = async () => {
    if (!selectedHorario) return;

    setSubmitting(true);
    try {
      await apiFetch('/api/citas', {
        method: 'POST',
        body: JSON.stringify({ horarioId: selectedHorario.id }),
      });

      addNotification(
        'Cita Agendada Exitosamente',
        `Cita confirmada con Dr(a). ${selectedHorario.medico?.nombre}`,
        'success',
      );
      setSelectedHorario(null);
      fetchData();
    } catch (err: any) {
      addNotification('Error al Agendar', err.message || 'No se pudo completar el agendamiento', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelar = async (citaId: number) => {
    const motivo = prompt('Por favor ingrese el motivo de cancelación de la cita:');
    if (!motivo) return;

    try {
      await apiFetch(`/api/citas/${citaId}/cancelar`, {
        method: 'PATCH',
        body: JSON.stringify({ motivoCancelacion: motivo }),
      });
      addNotification('Cita Cancelada', 'Su cita ha sido cancelada y el cupo reingresó a disponibilidad', 'info');
      fetchData();
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudo cancelar la cita', 'error');
    }
  };

  const proximaCita = citasAgendadas.find((c) => c.estado === 'Programada');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Encabezado Directo del Paciente */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Hola, {user?.primerNombre || user?.nombre || 'Paciente'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '2px' }}>
            Selecciona una cita disponible de la lista para agendar tu atención médica.
          </p>
        </div>

        <button onClick={fetchData} className="btn-secondary">
          <RefreshCw size={16} /> Actualizar Disponibilidad
        </button>
      </div>

      {/* Bloque 1: Si el Paciente ya tiene una Cita Programada */}
      {proximaCita && (
        <div className="hero-cita-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--azul-institucional)' }}>
              <Calendar size={20} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Tu Cita Programada Actual</h3>
            </div>
            <span className="badge-status badge-confirmada">
              <span className="status-dot" /> Confirmada
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', margin: '16px 0' }}>
            <div>
              <span className="form-label-small">FECHA Y HORA</span>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--azul-deep)', marginTop: '4px' }}>
                {new Date(proximaCita.horario?.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric' })}, {proximaCita.horario?.horaInicio}
              </div>
            </div>

            <div>
              <span className="form-label-small">MÉDICO ESPECIALISTA</span>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px' }}>
                Dr(a). {proximaCita.horario?.medico?.nombre}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {proximaCita.horario?.medico?.programaAcademico || 'Medicina General'}
              </span>
            </div>
          </div>

          <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => handleCancelar(proximaCita.id)} className="btn-text-danger">
              <XCircle size={16} /> Cancelar Cita Actual
            </button>
          </div>
        </div>
      )}

      {/* Bloque 2: Citas / Horarios Disponibles para Agendar Directamente */}
      <div className="ui-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--azul-deep)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={20} color="var(--verde-salud-dark)" /> Horarios Médicos Disponibles para Agendar
        </h3>

        {loading ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>Consultando agenda de médicos...</p>
        ) : horariosDisponibles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
            No hay horarios de atención disponibles en este momento.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {horariosDisponibles.map((h) => {
              const isSelected = selectedHorario?.id === h.id;
              return (
                <div
                  key={h.id}
                  onClick={() => setSelectedHorario(h)}
                  className={`ui-card ${isSelected ? 'hero-cita-card' : ''}`}
                  style={{
                    padding: '18px',
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--verde-salud)' : 'var(--border-color)',
                    background: isSelected ? 'var(--badge-success-bg)' : '#FFFFFF',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--azul-institucional)' }}>
                      {new Date(h.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="badge-status badge-confirmada">
                      <span className="status-dot" /> {h.cuposDisponibles} cupos
                    </span>
                  </div>

                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--azul-deep)', marginBottom: '6px' }}>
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

        {/* Botón de Confirmar y Agendar con animación verde */}
        {selectedHorario && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
            <button
              onClick={handleAgendar}
              className="btn-verde btn-verde-animated"
              style={{ padding: '12px 28px', fontSize: '1rem' }}
              disabled={submitting}
            >
              <Sparkles size={20} />
              {submitting ? 'Confirmando...' : `Confirmar y Agendar Cita (${selectedHorario.horaInicio})`}
            </button>
          </div>
        )}
      </div>

      {/* Historial Corto de Citas Pasadas */}
      <div className="ui-card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--azul-deep)', marginBottom: '12px' }}>
          Historial de Citas Pasadas
        </h3>
        <div className="table-container">
          <table className="table-inst">
            <thead>
              <tr>
                <th>FECHA</th>
                <th>MÉDICO</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {citasAgendadas.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '16px' }}>
                    Sin historial previo
                  </td>
                </tr>
              ) : (
                citasAgendadas.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>
                      {new Date(c.horario?.fecha).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric' })}, {c.horario?.horaInicio}
                    </td>
                    <td>Dr(a). {c.horario?.medico?.nombre}</td>
                    <td>
                      <span className={`badge-status ${c.estado === 'Programada' ? 'badge-confirmada' : c.estado === 'Cancelada' ? 'badge-cancelada' : 'badge-realizada'}`}>
                        <span className="status-dot" /> {c.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
