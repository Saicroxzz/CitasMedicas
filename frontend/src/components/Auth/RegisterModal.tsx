import React, { useState } from 'react';
import { UserPlus, ShieldCheck, FileText } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface Props {
  onSwitchToLogin: () => void;
}

export const RegisterModal: React.FC<Props> = ({ onSwitchToLogin }) => {
  const { login } = useAuth();
  const { addNotification } = useNotifications();

  // Nombres normalizados
  const [primerNombre, setPrimerNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [primerApellido, setPrimerApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');

  // Identificación
  const [tipoDocumento, setTipoDocumento] = useState('CC');
  const [numeroDocumento, setNumeroDocumento] = useState('');

  // Credenciales y contacto
  const [correo, setCorreo] = useState('');
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [telefono, setTelefono] = useState('');
  const [programaAcademico, setProgramaAcademico] = useState('');
  const [habeasDataAccepted, setHabeasDataAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!primerNombre.trim() || !primerApellido.trim()) {
      setError('El primer nombre y el primer apellido son campos obligatorios');
      return;
    }

    if (!correo.trim().toLowerCase().endsWith('@unitropico.edu.co')) {
      setError('El correo debe terminar con el dominio institucional @unitropico.edu.co');
      return;
    }

    if (!habeasDataAccepted) {
      setError('Debe autorizar el tratamiento de datos personales para continuar');
      return;
    }

    setLoading(true);

    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          primerNombre,
          segundoNombre,
          primerApellido,
          segundoApellido,
          tipoDocumento,
          numeroDocumento,
          correo: correo.trim().toLowerCase(),
          usuario: usuario.trim(),
          contrasena,
          telefono,
          programaAcademico,
          habeasDataAccepted,
        }),
      });

      login(res.token, res.usuario);
      addNotification('Registro Exitoso', `Bienvenido(a) a la plataforma, ${res.usuario.nombre}`, 'success');
    } catch (err: any) {
      setError(err.message || 'Error al registrar usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '32px', maxWidth: '640px', margin: '20px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div
          style={{
            display: 'inline-flex',
            padding: '12px',
            borderRadius: '50%',
            background: 'rgba(14, 165, 233, 0.1)',
            color: 'var(--accent-500)',
            marginBottom: '10px',
          }}
        >
          <UserPlus size={28} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Registro de Usuario (Estructura Normalizada)</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Formulario de agendamiento para la comunidad de Unitrópico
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
        {/* Nombres */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Primer Nombre *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. Ana"
              value={primerNombre}
              onChange={(e) => setPrimerNombre(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Segundo Nombre (Opcional)</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. María"
              value={segundoNombre}
              onChange={(e) => setSegundoNombre(e.target.value)}
            />
          </div>
        </div>

        {/* Apellidos */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Primer Apellido *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. Gómez"
              value={primerApellido}
              onChange={(e) => setPrimerApellido(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Segundo Apellido (Opcional)</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. Pérez"
              value={segundoApellido}
              onChange={(e) => setSegundoApellido(e.target.value)}
            />
          </div>
        </div>

        {/* Identificación */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
          <div className="form-group">
            <label>Tipo Documento</label>
            <select
              className="input-field"
              value={tipoDocumento}
              onChange={(e) => setTipoDocumento(e.target.value)}
            >
              <option value="CC">Cédula de Ciudadanía (CC)</option>
              <option value="TI">Tarjeta de Identidad (TI)</option>
              <option value="CE">Cédula de Extranjería (CE)</option>
              <option value="PASAPORTE">Pasaporte</option>
            </select>
          </div>

          <div className="form-group">
            <label>Número de Documento</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. 1098765432"
              value={numeroDocumento}
              onChange={(e) => setNumeroDocumento(e.target.value)}
            />
          </div>
        </div>

        {/* Credenciales */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Usuario *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. anagomez"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña *</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Correo Institucional (@unitropico.edu.co) *</label>
          <input
            type="email"
            className="input-field"
            placeholder="ejemplo@unitropico.edu.co"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Teléfono de Contacto</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. 3101234567"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Programa Académico / Área</label>
            <input
              type="text"
              className="input-field"
              placeholder="Ej. Ingeniería de Sistemas"
              value={programaAcademico}
              onChange={(e) => setProgramaAcademico(e.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            margin: '16px 0',
            padding: '12px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
          }}
        >
          <input
            type="checkbox"
            id="habeasData"
            checked={habeasDataAccepted}
            onChange={(e) => setHabeasDataAccepted(e.target.checked)}
            style={{ marginTop: '3px', cursor: 'pointer' }}
          />
          <label htmlFor="habeasData" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            Autorizo el tratamiento de mis datos personales según la <strong>Ley 1581/2012</strong> (Habeas Data) para la gestión médica institucional en Unitrópico.
          </label>
        </div>

        <button
          type="submit"
          className="btn-primary"
          style={{ width: '100%', marginTop: '6px' }}
          disabled={loading}
        >
          <ShieldCheck size={18} />
          {loading ? 'Registrando...' : 'Completar Registro'}
        </button>
      </form>

      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        ¿Ya posees una cuenta?{' '}
        <button onClick={onSwitchToLogin} style={{ color: 'var(--accent-500)', fontWeight: 700 }}>
          Inicia sesión aquí
        </button>
      </div>
    </div>
  );
};
