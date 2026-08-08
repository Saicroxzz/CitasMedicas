import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  User,
  Users,
  Clock,
  History,
  Plus,
  LogOut,
  Settings,
  Stethoscope,
  BarChart2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAction?: () => void;
}

export const Sidebar: React.FC<Props> = ({ activeTab, setActiveTab, onOpenAction }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const isPaciente = user.rol?.nombre === 'Paciente' || (user as any).rol === 'Paciente';

  const getRoleDesc = () => {
    const rolNombre = typeof user.rol === 'string' ? user.rol : user.rol?.nombre;
    switch (rolNombre) {
      case 'Administrador':
        return 'Personal Administrativo';
      case 'Médico':
        return 'Médico Especialista';
      default:
        return 'Paciente Institucional';
    }
  };

  return (
    <aside
      style={{
        width: 'var(--sidebar-width)',
        backgroundColor: 'var(--azul-deep)',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 16px',
        minHeight: '100vh',
        position: 'sticky',
        top: 0,
        boxShadow: '4px 0 12px rgba(0, 0, 0, 0.1)',
        zIndex: 60,
      }}
    >
      <div>
        {/* Perfil del Usuario Logueado */}
        <div style={{ paddingBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div className="avatar-circle avatar-circle-lg" style={{ background: 'var(--verde-salud)', color: '#FFFFFF' }}>
              {getInitials(user.nombre)}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user.nombre}
              </h4>
              <p style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '2px' }}>
                {getRoleDesc()}
              </p>
            </div>
          </div>
        </div>

        {/* Menú Simplificado para Paciente vs Completo para Médico/Admin */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'dashboard' ? 700 : 500,
              color: activeTab === 'dashboard' ? '#000000' : '#CBD5E1',
              background: activeTab === 'dashboard' ? 'var(--verde-salud)' : 'transparent',
              transition: 'all 0.15s ease',
            }}
          >
            <LayoutDashboard size={18} color={activeTab === 'dashboard' ? '#000000' : '#CBD5E1'} />
            <span>{isPaciente ? 'Agendar / Mis Citas' : 'Dashboard'}</span>
          </button>

          {!isPaciente && (
            <>
              <button
                onClick={() => setActiveTab('calendario')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === 'calendario' ? 700 : 500,
                  color: activeTab === 'calendario' ? '#000000' : '#CBD5E1',
                  background: activeTab === 'calendario' ? 'var(--verde-salud)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                <Calendar size={18} color={activeTab === 'calendario' ? '#000000' : '#CBD5E1'} />
                <span>Agenda Médica</span>
              </button>

              <button
                onClick={() => setActiveTab('horarios')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === 'horarios' ? 700 : 500,
                  color: activeTab === 'horarios' ? '#000000' : '#CBD5E1',
                  background: activeTab === 'horarios' ? 'var(--verde-salud)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                <Clock size={18} color={activeTab === 'horarios' ? '#000000' : '#CBD5E1'} />
                <span>Gestión Disponibilidad</span>
              </button>

              {user.rol?.nombre === 'Administrador' && (
                <>
                  <button
                    onClick={() => setActiveTab('usuarios')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.875rem',
                      fontWeight: activeTab === 'usuarios' ? 700 : 500,
                      color: activeTab === 'usuarios' ? '#000000' : '#CBD5E1',
                      background: activeTab === 'usuarios' ? 'var(--verde-salud)' : 'transparent',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Users size={18} color={activeTab === 'usuarios' ? '#000000' : '#CBD5E1'} />
                    <span>Usuarios y Roles</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('reportes')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.875rem',
                      fontWeight: activeTab === 'reportes' ? 700 : 500,
                      color: activeTab === 'reportes' ? '#000000' : '#CBD5E1',
                      background: activeTab === 'reportes' ? 'var(--verde-salud)' : 'transparent',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <BarChart2 size={18} color={activeTab === 'reportes' ? '#000000' : '#CBD5E1'} />
                    <span>Bitácora Auditoría</span>
                  </button>
                </>
              )}
            </>
          )}

          <button
            onClick={() => setActiveTab('configuracion')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'configuracion' ? 700 : 500,
              color: activeTab === 'configuracion' ? '#000000' : '#CBD5E1',
              background: activeTab === 'configuracion' ? 'var(--verde-salud)' : 'transparent',
              transition: 'all 0.15s ease',
            }}
          >
            <Settings size={18} color={activeTab === 'configuracion' ? '#000000' : '#CBD5E1'} />
            <span>Mi Perfil</span>
          </button>
        </nav>
      </div>

      {/* Pie de Sidebar */}
      <div>
        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            color: '#F87171',
            fontSize: '0.85rem',
            fontWeight: 600,
            width: '100%',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '16px',
          }}
        >
          <LogOut size={18} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};
