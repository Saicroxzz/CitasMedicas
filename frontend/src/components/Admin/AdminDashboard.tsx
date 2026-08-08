import React, { useState, useEffect } from 'react';
import { Users, Calendar, ShieldCheck, History, UserPlus, Clock, ArrowRight, RefreshCw, Activity } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Usuario, Cita, BitacoraItem } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onGoToUsuarios: () => void;
  onGoToHorarios: () => void;
  onGoToBitacora: () => void;
}

export const AdminDashboard: React.FC<Props> = ({ onGoToUsuarios, onGoToHorarios, onGoToBitacora }) => {
  const { addNotification } = useNotifications();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [bitacora, setBitacora] = useState<BitacoraItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [uRes, cRes, bRes] = await Promise.all([
        apiFetch('/api/usuarios'),
        apiFetch('/api/citas'),
        apiFetch('/api/bitacora'),
      ]);
      setUsuarios(uRes);
      setCitas(cRes);
      setBitacora(bRes);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalUsuarios = usuarios.length;
  const activosCount = usuarios.filter((u) => u.estado === 'Activo').length;
  const medicosCount = usuarios.filter((u) => u.rol?.nombre === 'Médico').length;
  const citasProgramadas = citas.filter((c) => c.estado === 'Programada').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Encabezado del Dashboard Administrativo */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Panel de Control Administrativo
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
            Visión general y métricas operativas del Dispensario Unitrópico.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchDashboardData} className="btn-secondary">
            <RefreshCw size={16} /> Actualizar Datos
          </button>
          <button onClick={onGoToUsuarios} className="btn-verde">
            <UserPlus size={18} /> Nuevo Usuario
          </button>
        </div>
      </div>

      {/* KPI Widgets (4 Columnas) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid var(--azul-institucional)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">TOTAL USUARIOS</span>
            <Users size={20} color="var(--azul-institucional)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{totalUsuarios}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{activosCount} activos en el sistema</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid var(--verde-salud)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">MÉDICOS ACTIVOS</span>
            <ShieldCheck size={20} color="var(--verde-salud)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{medicosCount}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Especialistas registrados</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid #0EA5E9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">CITAS PROGRAMADAS</span>
            <Calendar size={20} color="#0EA5E9" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{citasProgramadas}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>En agenda actualmente</span>
        </div>

        <div className="ui-card" style={{ padding: '20px', borderLeft: '4px solid #A855F7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="form-label-small">LOGS DE AUDITORÍA</span>
            <History size={20} color="#A855F7" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--azul-deep)' }}>{bitacora.length}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Eventos registrados</span>
        </div>
      </div>

      {/* Bento Grid: Lista Usuarios Recientes + Bitácora en Vivo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {/* Usuarios Registrados Recientes */}
        <div className="ui-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)' }}>Usuarios del Sistema</h3>
            <button onClick={onGoToUsuarios} className="btn-outline-azul" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
              Gestionar Todos <ArrowRight size={14} />
            </button>
          </div>

          <div className="table-container">
            <table className="table-inst">
              <thead>
                <tr>
                  <th>USUARIO</th>
                  <th>ROL</th>
                  <th>ESTADO</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.slice(0, 5).map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong style={{ display: 'block', fontSize: '0.85rem' }}>{u.nombre}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.correo}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{u.rol?.nombre}</span>
                    </td>
                    <td>
                      <span className={`badge-status ${u.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo'}`}>
                        <span className="status-dot" /> {u.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bitácora de Eventos Recientes */}
        <div className="ui-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--azul-deep)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="#A855F7" /> Bitácora de Auditoría
            </h3>
            <button onClick={onGoToBitacora} className="btn-outline-azul" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
              Ver Bitácora <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {bitacora.slice(0, 5).map((b) => (
              <div key={b.id} style={{ padding: '10px 12px', background: '#F8FAFC', borderRadius: '8px', borderLeft: '3px solid var(--azul-institucional)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--azul-institucional)' }}>{b.accion}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(b.fechaCreacion).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-main)' }}>{b.detalle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
