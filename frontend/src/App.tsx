import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginModal } from './components/Auth/LoginModal';
import { RegisterModal } from './components/Auth/RegisterModal';
import { ForgotPasswordModal } from './components/Auth/ForgotPasswordModal';
import { PatientDashboard } from './components/Patient/PatientDashboard';
import { DoctorAgenda } from './components/Doctor/DoctorAgenda';
import { DoctorDashboard } from './components/Doctor/DoctorDashboard';
import { ScheduleManager } from './components/Doctor/ScheduleManager';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { UserManagement } from './components/Admin/UserManagement';
import { BitacoraViewer } from './components/Admin/BitacoraViewer';
import { useAuth } from './context/AuthContext';
import { User, ShieldCheck } from 'lucide-react';

export const App: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot'>('login');
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const getRolNombre = (u: any): string => {
    if (!u) return 'Paciente';
    if (typeof u.rol === 'string') return u.rol;
    if (u.rol?.nombre) return u.rol.nombre;
    return 'Paciente';
  };

  const renderContent = () => {
    if (!user) return null;
    const rolNombre = getRolNombre(user);

    switch (activeTab) {
      case 'dashboard':
        if (rolNombre === 'Administrador') {
          return (
            <AdminDashboard
              onGoToUsuarios={() => setActiveTab('usuarios')}
              onGoToHorarios={() => setActiveTab('horarios')}
              onGoToBitacora={() => setActiveTab('reportes')}
            />
          );
        }
        if (rolNombre === 'Médico') {
          return (
            <DoctorDashboard
              onGoToAgenda={() => setActiveTab('agenda')}
              onGoToHorarios={() => setActiveTab('horarios')}
            />
          );
        }
        // Para Paciente: Dashboard directo de citas disponibles y agendamiento
        return <PatientDashboard />;

      case 'calendario':
      case 'agenda':
        if (rolNombre === 'Paciente') return <PatientDashboard />;
        return <DoctorAgenda onGoToGestionar={() => setActiveTab('horarios')} />;

      case 'pacientes':
        if (rolNombre === 'Paciente') return <PatientDashboard />;
        if (rolNombre === 'Médico') return <DoctorAgenda onGoToGestionar={() => setActiveTab('horarios')} />;
        return <UserManagement />;

      case 'medicos':
      case 'horarios':
        if (rolNombre === 'Paciente') return <PatientDashboard />;
        return <ScheduleManager />;

      case 'usuarios':
        return <UserManagement />;

      case 'reportes':
      case 'bitacora':
        return <BitacoraViewer />;

      case 'configuracion':
        return (
          <div className="ui-card" style={{ padding: '32px', maxWidth: '600px', margin: '20px auto' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--azul-deep)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={24} color="var(--azul-institucional)" /> Configuración de Perfil Institucional
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
              <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                <span className="form-label-small">NOMBRE COMPLETO</span>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)', marginTop: '2px' }}>
                  {user.nombre}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <span className="form-label-small">DOCUMENTO</span>
                  <div style={{ fontWeight: 600, marginTop: '2px' }}>
                    {user.tipoDocumento || 'CC'} {user.numeroDocumento || 'Sin registrar'}
                  </div>
                </div>

                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <span className="form-label-small">ROL INSTITUCIONAL</span>
                  <div style={{ fontWeight: 600, color: 'var(--verde-salud-dark)', marginTop: '2px' }}>
                    {rolNombre}
                  </div>
                </div>
              </div>

              <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                <span className="form-label-small">CORREO INSTITUCIONAL</span>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{user.correo}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <span className="form-label-small">TELÉFONO</span>
                  <div style={{ fontWeight: 600, marginTop: '2px' }}>{user.telefono || 'No registrado'}</div>
                </div>

                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <span className="form-label-small">PROGRAMA / ÁREA</span>
                  <div style={{ fontWeight: 600, marginTop: '2px' }}>{user.programaAcademico || 'General'}</div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <PatientDashboard />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--bg-app)' }}>
      {/* 2.2 Barra Lateral de Navegación (SideNavBar) */}
      {isAuthenticated && (
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* 2.1 Barra Superior de Navegación (TopNavBar) */}
        <Navbar />

        {/* Contenido Principal */}
        <main style={{ flex: 1, padding: '32px 32px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          {!isAuthenticated ? (
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            renderContent()
          )}
        </main>
      </div>
    </div>
  );
};
