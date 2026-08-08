import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, Lock, UserCheck } from 'lucide-react';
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
    <div className="glass-card" style={{ padding: '32px', maxWidth: '440px', margin: '40px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div
          style={{
            display: 'inline-flex',
            padding: '12px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--primary-500)',
            marginBottom: '12px',
          }}
        >
          <Lock size={28} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Iniciar Sesión</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
          Ingresa con tu usuario o correo institucional
        </p>
      </div>

      {error && (
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            padding: '10px 14px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '0.85rem',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Usuario o Correo Institucional</label>
          <input
            type="text"
            className="input-field"
            placeholder="ej. usuario o nombre@unitropico.edu.co"
            value={usuarioOCorreo}
            onChange={(e) => setUsuarioOCorreo(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label>Contraseña</label>
            <button
              type="button"
              onClick={onSwitchToForgot}
              style={{ fontSize: '0.78rem', color: 'var(--accent-500)' }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field"
              placeholder="••••••••"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
              style={{ paddingRight: '40px' }}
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

        <button
          type="submit"
          className="btn-primary"
          style={{ width: '100%', marginTop: '12px' }}
          disabled={loading}
        >
          <LogIn size={18} />
          {loading ? 'Verificando...' : 'Ingresar'}
        </button>
      </form>

      <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        ¿No tienes cuenta?{' '}
        <button
          onClick={onSwitchToRegister}
          style={{ color: 'var(--primary-500)', fontWeight: 700 }}
        >
          Regístrate aquí
        </button>
      </div>
    </div>
  );
};
