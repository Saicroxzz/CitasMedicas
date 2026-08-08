import React, { useState, useEffect } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Clock, User, CheckCircle2, Stethoscope, GraduationCap, XCircle, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Cita } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onGoToGestionar?: () => void;
}

export const DoctorAgenda: React.FC<Props> = ({ onGoToGestionar }) => {
  const { addNotification } = useNotifications();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFecha, setSelectedFecha] = useState<Date>(new Date());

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
  }, [selectedFecha]);

  const changeDate = (days: number) => {
    const next = new Date(selectedFecha);
    next.setDate(next.getDate() + days);
    setSelectedFecha(next);
  };

  const setToday = () => {
    setSelectedFecha(new Date());
  };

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

  const confirmadasCount = citas.filter((c) => c.estado === 'Programada').length;
  const canceladasCount = citas.filter((c) => c.estado === 'Cancelada').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 5.1 Encabezado del Módulo Médico */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Agenda del Día
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
            {selectedFecha.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {onGoToGestionar && (
          <button onClick={onGoToGestionar} className="btn-azul">
            <Clock size={18} /> Gestionar Disponibilidad
          </button>
        )}
      </div>

      {/* 5.2 Barra Controladora de Fecha e Indicadores de Resumen */}
      <div className="ui-card" style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={() => changeDate(-1)} className="btn-secondary" style={{ padding: '6px 10px' }}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={setToday} className="btn-outline-azul" style={{ padding: '6px 14px' }}>
            Hoy
          </button>
          <button onClick={() => changeDate(1)} className="btn-secondary" style={{ padding: '6px 10px' }}>
            <ChevronRight size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <span className="badge-status badge-confirmada">
            <span className="status-dot" /> {confirmadasCount} Confirmadas
          </span>
          <span className="badge-status badge-cancelada">
            <span className="status-dot" /> {canceladasCount} Canceladas
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* 5.3 Lista de Tarjetas de Citas Programadas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)' }}>
            Citas Programadas
          </h3>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Cargando agenda de pacientes...</p>
          ) : citas.length === 0 ? (
            <div className="ui-card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No hay citas agendadas para este día.
            </div>
          ) : (
            citas.map((c) => (
              <div
                key={c.id}
                className={`hero-cita-card ${c.estado === 'Cancelada' ? 'hero-cita-card-danger' : ''}`}
                style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}
              >
                {/* Bloque de Hora */}
                <div
                  style={{
                    background: '#F8FAFC',
                    padding: '12px 18px',
                    borderRadius: '8px',
                    textAlign: 'center',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--azul-deep)', display: 'block' }}>
                    {c.horario?.horaInicio}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {c.horario?.horaFin}
                  </span>
                </div>

                {/* Detalles del Paciente */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      {c.paciente?.nombre}
                    </h4>
                    <span className={`badge-status ${c.estado === 'Programada' ? 'badge-confirmada' : 'badge-cancelada'}`}>
                      <span className="status-dot" /> {c.estado}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Stethoscope size={14} color="var(--azul-institucional)" />
                      <span>Motivo: Control de Salud</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <GraduationCap size={14} color="var(--verde-salud-dark)" />
                      <span>{c.paciente?.programaAcademico || 'Estudiante Pregrado'}</span>
                    </div>
                  </div>
                </div>

                {/* Acciones */}
                <div>
                  {c.estado === 'Programada' && (
                    <button onClick={() => handleCancelarCitaMedico(c.id)} className="btn-text-danger">
                      <XCircle size={16} /> Cancelar Cita
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* 5.4 Panel Lateral: Pacientes Atendidos Hoy */}
        <div className="ui-card" style={{ padding: '20px', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--azul-deep)' }}>Atendidos Hoy</h3>
            <span style={{ background: 'var(--azul-light)', color: 'var(--azul-institucional)', padding: '2px 8px', borderRadius: '50%', fontSize: '0.75rem', fontWeight: 700 }}>
              {citas.filter((c) => c.estado === 'Completada').length}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: '#F8FAFC', borderRadius: '8px' }}>
              <div className="avatar-circle" style={{ background: 'var(--azul-institucional)', fontSize: '0.75rem' }}>
                MJ
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block' }}>María Jiménez</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>07:30 AM — Revisión</span>
              </div>
              <CheckCircle2 size={18} color="var(--verde-salud)" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: '#F8FAFC', borderRadius: '8px' }}>
              <div className="avatar-circle" style={{ background: 'var(--azul-institucional)', fontSize: '0.75rem' }}>
                JP
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block' }}>Juan Pérez</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>08:45 AM — Curación</span>
              </div>
              <CheckCircle2 size={18} color="var(--verde-salud)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
