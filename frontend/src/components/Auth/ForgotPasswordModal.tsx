import React, { useState } from 'react';
import { KeyRound, ArrowLeft, CheckCircle } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onSwitchToLogin: () => void;
}

export const ForgotPasswordModal: React.FC<Props> = ({ onSwitchToLogin }) => {
  const { addNotification } = useNotifications();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [correo, setCorreo] = useState('');
  const [codigoTemporal, setCodigoTemporal] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ correo }),
      });

      setCodigoTemporal(res.codigoTemporal);
      setTokenInput(res.codigoTemporal);
      setStep('reset');
      addNotification(
        'Código Generado',
        `Código de recuperación temporal: ${res.codigoTemporal} (Válido por 30 min)`,
        'info',
      );
    } catch (err: any) {
      setError(err.message || 'Error al solicitar el código');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: tokenInput, nuevaContrasena }),
      });

      addNotification('Contraseña Actualizada', res.mensaje, 'success');
      onSwitchToLogin();
    } catch (err: any) {
      setError(err.message || 'Error al actualizar contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '32px', maxWidth: '440px', margin: '40px auto' }}>
      <button
        onClick={onSwitchToLogin}
        style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', marginBottom: '16px' }}
      >
        <ArrowLeft size={16} /> Volver al Login
      </button>

      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div
          style={{
            display: 'inline-flex',
            padding: '12px',
            borderRadius: '50%',
            background: 'rgba(168, 85, 247, 0.1)',
            color: '#c084fc',
            marginBottom: '10px',
          }}
        >
          <KeyRound size={28} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Recuperar Contraseña</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
          {step === 'request'
            ? 'Ingresa tu correo institucional registrado para generar un código temporal'
            : 'Ingresa el código temporal y tu nueva contraseña'}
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

      {step === 'request' ? (
        <form onSubmit={handleRequestCode}>
          <div className="form-group">
            <label>Correo Institucional</label>
            <input
              type="email"
              className="input-field"
              placeholder="ejemplo@unitropico.edu.co"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={loading}>
            {loading ? 'Generando código...' : 'Generar Código de Recuperación'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword}>
          {codigoTemporal && (
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px dashed #10b981',
                padding: '14px',
                borderRadius: '10px',
                textAlign: 'center',
                marginBottom: '16px',
              }}
            >
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>
                Código Temporal Generado (Simulación en pantalla):
              </span>
              <strong style={{ fontSize: '1.5rem', letterSpacing: '4px', color: '#34d399' }}>
                {codigoTemporal}
              </strong>
            </div>
          )}

          <div className="form-group">
            <label>Código de Recuperación (Token)</label>
            <input
              type="text"
              className="input-field"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Nueva Contraseña</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={loading}>
            <CheckCircle size={18} />
            {loading ? 'Actualizando...' : 'Establecer Nueva Contraseña'}
          </button>
        </form>
      )}
    </div>
  );
};
