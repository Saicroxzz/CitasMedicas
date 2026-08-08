import React from 'react';
import { Stethoscope, LogOut, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationCenter } from './NotificationCenter';

export const Navbar: React.FC<{ currentTab?: string; setTab?: (tab: string) => void }> = ({ currentTab, setTab }) => {
  const { user, logout, isAuthenticated } = useAuth();

  const getRoleBadge = (rolName?: string) => {
    switch (rolName) {
      case 'Administrador':
        return <span className="badge badge-admin">Admin</span>;
      case 'Médico':
        return <span className="badge badge-medico">Médico</span>;
      default:
        return <span className="badge badge-paciente">Paciente</span>;
    }
  };

  return (
    <nav
      className="glass-card"
      style={{
        borderRadius: 0,
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, var(--primary-600), var(--accent-600))',
            padding: '10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)',
          }}
        >
          <Stethoscope size={24} color="#ffffff" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
            Dispensario Unitrópico
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Agendamiento de Citas Médicas
          </p>
        </div>
      </div>

      {isAuthenticated && user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <NotificationCenter />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 14px',
              borderRadius: '9999px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-color)',
            }}
          >
            <User size={18} color="var(--primary-500)" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{user.nombre}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.correo}</span>
            </div>
            {getRoleBadge(user.rol?.nombre)}
          </div>

          <button
            onClick={logout}
            className="btn-danger"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            title="Cerrar Sesión"
          >
            <LogOut size={16} />
            <span>Salir</span>
          </button>
        </div>
      )}
    </nav>
  );
};
