import React from 'react';
import { Search, Stethoscope, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationCenter } from './NotificationCenter';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <header
      style={{
        height: 'var(--topbar-height)',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      {/* Izquierda: Logotipo y Nombre del Dispensario Unitrópico */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            background: 'var(--azul-institucional)',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Stethoscope size={22} color="#FFFFFF" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--azul-deep)', letterSpacing: '-0.2px' }}>
            Dispensario Unitrópico
          </h1>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            Sistema de Agendamiento de Citas
          </p>
        </div>
      </div>

      {/* Centro: Campo de Búsqueda Rápida */}
      <div style={{ flex: 1, maxWidth: '380px', margin: '0 24px', position: 'relative' }}>
        <Search
          size={16}
          color="var(--text-muted)"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          className="input-field"
          placeholder="Buscar pacientes, citas o médicos..."
          style={{ paddingLeft: '36px', height: '38px', borderRadius: '20px', background: '#F8FAFC' }}
        />
      </div>

      {/* Derecha: Notificaciones y Perfil de Usuario Logueado */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {isAuthenticated && (
          <>
            <NotificationCenter />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: '#F8FAFC',
                border: '1px solid var(--border-color)',
              }}
            >
              <UserIcon size={16} color="var(--azul-institucional)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--azul-deep)' }}>
                {user?.nombre}
              </span>
            </div>
          </>
        )}
      </div>
    </header>
  );
};
