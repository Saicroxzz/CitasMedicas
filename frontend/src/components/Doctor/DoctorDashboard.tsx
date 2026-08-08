import React, { useState, useEffect } from 'react';
import { Calendar, CalendarCheck, Clock, RefreshCw, UserCheck, ArrowRight, Users } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Cita, Horario } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onGoToAgenda?: () => void;
  onGoToHorarios?: () => void;
}

export const DoctorDashboard: React.FC<Props> = ({ onGoToAgenda, onGoToHorarios }) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [loading, setLoading] = useState(true);

  const esHoy = (fecha?: string) => {
    if (!fecha) return false;
    const hoy = new Date();
    const d = new Date(fecha);
    return (
      d.getDate() === hoy.getDate() &&
      d.getMonth() === hoy.getMonth() &&
      d.getFullYear() === hoy.getFullYear()
    );
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, hRes] = await Promise.all([
        apiFetch<Cita[]>('/api/citas'),
        apiFetch<Horario[]>(`/api/horarios${user?.id ? `?medicoId=${user.id}` : ''}`),
      ]);
      setCitas(cRes);
      setHorarios(hRes);
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al cargar el panel del médico', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const hoy = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const citasHoy = citas.filter((c) => c.estado === 'Programada' && esHoy(c.horario?.fecha));
  const citasProgramadas = citas.filter((c) => c.estado === 'Programada');
  const horariosHoy = horarios
    .filter((h) => esHoy(h.fecha))
    .sort((a, b) => (a.horaInicio || '').localeCompare(b.horaInicio || ''));
  const cuposHoy = horariosHoy
    .reduce((acc, h) => acc + (h.cuposDisponibles || 0), 0);
  const pacientesDistintos = new Set(citasProgramadas.map((c) => c.pacienteId)).size;

  const proximasCitas = [...citasProgramadas]
    .sort((a, b) => new Date(a.horario.fecha).getTime() - new Date(b.horario.fecha).getTime())
    .slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Encabezado del Panel del Médico */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Panel del Médico
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px', textTransform: 'capitalize' }}>
            {hoy}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchData} className="btn-secondary">
            <RefreshCw size={16} /> Actualizar Datos
          </button>
          {onGoToHorarios && (
            <button onClick={onGoToHorarios} className="btn-azul">
              <Clock size={18} /> Gestionar Disponibilidad
            </button>
          )}
        </div>
      </div>

      {/* KPI Widgets (4 Columnas) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid var(--azul-institucional)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">CITAS HOY</span>
            <Calendar size={20} color="var(--azul-institucional)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{loading ? '—' : citasHoy.length}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Programadas para el día de hoy</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid var(--verde-salud)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">CUPOS HOY</span>
            <UserCheck size={20} color="var(--verde-salud)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{loading ? '—' : cuposHoy}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Disponibles en horarios del día</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid #0EA5E9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">CITAS PROGRAMADAS</span>
            <CalendarCheck size={20} color="#0EA5E9" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{loading ? '—' : citasProgramadas.length}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>En su agenda actualmente</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid #A855F7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">PACIENTES</span>
            <Users size={20} color="#A855F7" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{loading ? '—' : pacientesDistintos}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Pacientes con citas programadas</span>
        </div>
      </div>

      {/* Próximas Citas + Accesos Rápidos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        <div className="ui-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)' }}>
              Próximas Citas
            </h3>
            {onGoToAgenda && (
              <button onClick={onGoToAgenda} className="btn-outline-azul" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                Ver Agenda <ArrowRight size={14} />
              </button>
            )}
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Cargando citas...</p>
          ) : proximasCitas.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No tiene citas programadas próximamente.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {proximasCitas.map((c) => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#F8FAFC', borderRadius: '8px', borderLeft: '3px solid var(--verde-salud)' }}>
                  <div style={{ background: 'var(--azul-light)', padding: '8px 12px', borderRadius: '6px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--azul-deep)', display: 'block' }}>
                      {c.horario?.horaInicio}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      {new Date(c.horario.fecha).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, display: 'block' }}>{c.paciente?.nombre}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {c.paciente?.programaAcademico || 'Paciente'}
                    </span>
                  </div>
                  <span className={`badge-status badge-confirmada`}>
                    <span className="status-dot" /> {c.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ui-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="var(--azul-institucional)" /> Disponibilidad de Hoy
            </h3>
            {onGoToHorarios && (
              <button onClick={onGoToHorarios} className="btn-outline-azul" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                Gestionar <ArrowRight size={14} />
              </button>
            )}
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Cargando disponibilidad...</p>
          ) : horariosHoy.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No publicó bloques de atención para hoy.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {horariosHoy.map((h) => (
                <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#F8FAFC', borderRadius: '8px', borderLeft: '3px solid var(--azul-institucional)' }}>
                  <div style={{ background: 'var(--azul-light)', padding: '8px 12px', borderRadius: '6px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--azul-deep)', display: 'block' }}>
                      {h.horaInicio}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      {h.horaFin}
                    </span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block' }}>
                      {h.citas?.length || 0} citas agendadas
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Cupo restante: {h.cuposDisponibles}
                    </span>
                  </div>
                  <span className={`badge-status ${(h.cuposDisponibles ?? 0) > 0 ? 'badge-confirmada' : 'badge-cancelada'}`}>
                    <span className="status-dot" /> {(h.cuposDisponibles ?? 0) > 0 ? 'Disponible' : 'Lleno'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
