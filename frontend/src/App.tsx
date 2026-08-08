import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LoginModal } from './components/Auth/LoginModal';
import { RegisterModal } from './components/Auth/RegisterModal';
import { ForgotPasswordModal } from './components/Auth/ForgotPasswordModal';
import { UserManagement } from './components/Admin/UserManagement';
import { BitacoraViewer } from './components/Admin/BitacoraViewer';
import { ScheduleManager } from './components/Doctor/ScheduleManager';
import { DoctorAgenda } from './components/Doctor/DoctorAgenda';
import { AppointmentBooking } from './components/Patient/AppointmentBooking';
import { MyAppointments } from './components/Patient/MyAppointments';
import { useAuth } from './context/AuthContext';
import { apiFetch } from './services/api';
import { useNotifications } from './context/NotificationContext';
import { Users, Calendar, History, BookOpen, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  const { user, isAuthenticated, login } = useAuth();
  const { addNotification } = useNotifications();

  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot'>('login');
  const [activeTab, setActiveTab] = useState<string>('');

  // Demo Login Helper
  const handleDemoLogin = async (usuarioOCorreo: string, contrasena: string) => {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ usuarioOCorreo, contrasena }),
      });
      login(res.token, res.usuario);
      addNotification('Acceso Demo', `Iniciaste sesión como ${res.usuario.nombre} (${res.usuario.rol})`, 'success');
    } catch (err: any) {
      addNotification('Error Demo', err.message || 'Asegúrate de que Docker esté corriendo', 'error');
    }
  };

  // Render Tabs por Rol
  const renderDashboardContent = () => {
    if (!user) return null;

    const rol = user.rol?.nombre;

    if (rol === 'Administrador') {
      const current = activeTab || 'usuarios';
      return (
        <div>
          <div className="glass-card" style={{ padding: '8px 12px', marginBottom: '24px', display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setActiveTab('usuarios')}
              className={current === 'usuarios' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            >
              <Users size={16} /> Usuarios y Roles (CU-09..CU-12)
            </button>
            <button
              onClick={() => setActiveTab('horarios')}
              className={current === 'horarios' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            >
              <Clock size={16} /> Gestión Horarios Médicos (CU-03..CU-05)
            </button>
            <button
              onClick={() => setActiveTab('bitacora')}
              className={current === 'bitacora' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            >
              <History size={16} /> Bitácora de Auditoría (TGBitacora)
            </button>
          </div>

          {current === 'usuarios' && <UserManagement />}
          {current === 'horarios' && <ScheduleManager />}
          {current === 'bitacora' && <BitacoraViewer />}
        </div>
      );
    }

    if (rol === 'Médico') {
      const current = activeTab || 'horarios';
      return (
        <div>
          <div className="glass-card" style={{ padding: '8px 12px', marginBottom: '24px', display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setActiveTab('horarios')}
              className={current === 'horarios' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            >
              <Clock size={16} /> Mis Bloques de Horario (CU-03..CU-05)
            </button>
            <button
              onClick={() => setActiveTab('agenda')}
              className={current === 'agenda' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            >
              <BookOpen size={16} /> Agenda de Pacientes
            </button>
          </div>

          {current === 'horarios' && <ScheduleManager />}
          {current === 'agenda' && <DoctorAgenda />}
        </div>
      );
    }

    // Default: Paciente
    const current = activeTab || 'agendar';
    return (
      <div>
        <div className="glass-card" style={{ padding: '8px 12px', marginBottom: '24px', display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setActiveTab('agendar')}
            className={current === 'agendar' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
          >
            <Calendar size={16} /> Agendar Nueva Cita (CU-06)
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={current === 'historial' ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
          >
            <History size={16} /> Mis Citas e Historial (CU-07, CU-08)
          </button>
        </div>

        {current === 'agendar' && <AppointmentBooking onBookingSuccess={() => setActiveTab('historial')} />}
        {current === 'historial' && <MyAppointments />}
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '32px 24px' }}>
        {!isAuthenticated ? (
          <div>
            {/* Tarjeta de Inicio Rápido Demo */}
            <div
              className="glass-card"
              style={{
                padding: '16px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                background: 'rgba(16, 185, 129, 0.05)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Sparkles size={22} color="var(--primary-500)" />
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>Prueba Rápida (Demostración)</strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Accede directamente con un clic a cualquiera de las 3 cuentas preconfiguradas:
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleDemoLogin('admin@unitropico.edu.co', 'Admin123*')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  <ShieldCheck size={14} color="#c084fc" /> Admin Demo
                </button>
                <button
                  onClick={() => handleDemoLogin('medico@unitropico.edu.co', 'Medico123*')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  <Clock size={14} color="#38bdf8" /> Médico Demo
                </button>
                <button
                  onClick={() => handleDemoLogin('paciente@unitropico.edu.co', 'Paciente123*')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  <Calendar size={14} color="#34d399" /> Paciente Demo
                </button>
              </div>
            </div>

            {authView === 'login' && (
              <LoginModal
                onSwitchToRegister={() => setAuthView('register')}
                onSwitchToForgot={() => setAuthView('forgot')}
              />
            )}
            {authView === 'register' && (
              <RegisterModal onSwitchToLogin={() => setAuthView('login')} />
            )}
            {authView === 'forgot' && (
              <ForgotPasswordModal onSwitchToLogin={() => setAuthView('login')} />
            )}
          </div>
        ) : (
          renderDashboardContent()
        )}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '20px',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
        }}
      >
        Dispensario Unitrópico — Sistema de Agendamiento de Citas Médicas © 2026
      </footer>
    </div>
  );
};
