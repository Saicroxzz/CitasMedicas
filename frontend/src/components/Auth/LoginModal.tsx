import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, Lock, User, Stethoscope, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onSwitchToRegister: () => void;
  onSwitchToForgot: () => void;
}

export const LoginModal: React.FC<Props> = ({ onSwitchToRegister, onSwitchToForgot }) => {
  const { login } = useAuth();
  const { addNotification } = useNotifications();

  const [usuarioOCorreo, setUsuarioOCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ usuarioOCorreo, contrasena }),
      });

      login(res.token, res.usuario);
      addNotification('Sesión Iniciada', `Bienvenido al sistema, ${res.usuario.nombre}`, 'success');
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '30px auto' }}>
      <div className="glass-card-login" style={{ padding: '36px' }}>
        {/* 3.2 Encabezado del Tarjeta de Login */}
        <div style={{ textAlign: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
          <div
            style={{
              display: 'inline-flex',
              padding: '12px',
              borderRadius: '50%',
              background: 'var(--azul-light)',
              color: 'var(--azul-institucional)',
              marginBottom: '10px',
            }}
          >
            <Stethoscope size={30} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Dispensario Unitrópico
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
            Acceso al Sistema Institucional de Salud
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'var(--badge-danger-bg)',
              border: '1px solid #FECACA',
              color: 'var(--badge-danger-text)',
              padding: '10px 14px',
              borderRadius: '6px',
              marginBottom: '16px',
              fontSize: '0.85rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* 3.3 Campo de Usuario */}
          <div className="form-group">
            <label className="form-label-small">USUARIO INSTITUCIONAL</label>
            <div style={{ position: 'relative' }}>
              <User
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="input-field"
                placeholder="usuario@unitropico.edu.co"
                style={{ paddingLeft: '38px' }}
                value={usuarioOCorreo}
                onChange={(e) => setUsuarioOCorreo(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Campo de Contraseña */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label-small">CONTRASEÑA</label>
              <button
                type="button"
                onClick={onSwitchToForgot}
                style={{ fontSize: '0.78rem', color: 'var(--azul-institucional)', fontWeight: 600 }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                className="input-field"
                placeholder="••••••••"
                style={{ paddingLeft: '38px', paddingRight: '40px' }}
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Botón Principal de Ingreso */}
          <button
            type="submit"
            className="btn-azul"
            style={{ width: '100%', marginTop: '16px', height: '44px', fontSize: '0.95rem' }}
            disabled={loading}
          >
            <LogIn size={18} />
            {loading ? 'Verificando...' : 'Iniciar Sesión'}
          </button>
        </form>

        {/* Sección de Registro (Pie de Tarjeta) */}
        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', textAlign: 'center', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>¿Eres nuevo paciente?</span>{' '}
          <button
            onClick={onSwitchToRegister}
            style={{ color: 'var(--verde-salud-dark)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            Regístrate aquí <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* 3.4 Pie de Página */}
      <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '20px' }}>
        © 2026 Universidad Unitrópico. Todos los derechos reservados.
      </p>
    </div>
  );
};
