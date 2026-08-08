import React, { useState, useEffect } from 'react';
import { Users, Search, Edit2, ShieldAlert, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Usuario } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const UserManagement: React.FC = () => {
  const { addNotification } = useNotifications();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [nombreFilter, setNombreFilter] = useState('');
  const [correoFilter, setCorreoFilter] = useState('');
  const [rolFilter, setRolFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');

  // Modal Edición
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [editPrimerNombre, setEditPrimerNombre] = useState('');
  const [editSegundoNombre, setEditSegundoNombre] = useState('');
  const [editPrimerApellido, setEditPrimerApellido] = useState('');
  const [editSegundoApellido, setEditSegundoApellido] = useState('');
  const [editTipoDoc, setEditTipoDoc] = useState('CC');
  const [editNumDoc, setEditNumDoc] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editPrograma, setEditPrograma] = useState('');
  const [editCorreo, setEditCorreo] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nombreFilter) params.append('nombre', nombreFilter);
      if (correoFilter) params.append('correo', correoFilter);
      if (rolFilter) params.append('rol', rolFilter);
      if (estadoFilter) params.append('estado', estadoFilter);

      const res = await apiFetch(`/api/usuarios?${params.toString()}`);
      setUsuarios(res);
    } catch (err: any) {
      addNotification('Error', err.message || 'No se pudieron cargar los usuarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, [nombreFilter, correoFilter, rolFilter, estadoFilter]);

  const handleToggleEstado = async (u: Usuario) => {
    const nuevoEstado = u.estado === 'Activo' ? 'Inactivo' : 'Activo';
    try {
      await apiFetch(`/api/usuarios/${u.id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      addNotification('Estado Actualizado', `Usuario ${u.usuario} marcado como ${nuevoEstado}`, 'success');
      fetchUsuarios();
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al cambiar estado', 'error');
    }
  };

  const handleCambiarRol = async (u: Usuario, newRolId: number) => {
    try {
      await apiFetch(`/api/usuarios/${u.id}/rol`, {
        method: 'PATCH',
        body: JSON.stringify({ rolId: newRolId }),
      });
      addNotification('Rol Asignado', `Rol de ${u.usuario} actualizado correctamente`, 'success');
      fetchUsuarios();
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al asignar rol', 'error');
    }
  };

  const handleOpenEdit = (u: Usuario) => {
    setEditingUser(u);
    setEditPrimerNombre(u.primerNombre || '');
    setEditSegundoNombre(u.segundoNombre || '');
    setEditPrimerApellido(u.primerApellido || '');
    setEditSegundoApellido(u.segundoApellido || '');
    setEditTipoDoc(u.tipoDocumento || 'CC');
    setEditNumDoc(u.numeroDocumento || '');
    setEditTelefono(u.telefono || '');
    setEditPrograma(u.programaAcademico || '');
    setEditCorreo(u.correo);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      await apiFetch(`/api/usuarios/${editingUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          primerNombre: editPrimerNombre,
          segundoNombre: editSegundoNombre,
          primerApellido: editPrimerApellido,
          segundoApellido: editSegundoApellido,
          tipoDocumento: editTipoDoc,
          numeroDocumento: editNumDoc,
          telefono: editTelefono,
          programaAcademico: editPrograma,
          correo: editCorreo,
        }),
      });
      addNotification('Usuario Actualizado', 'Información guardada exitosamente', 'success');
      setEditingUser(null);
      fetchUsuarios();
    } catch (err: any) {
      addNotification('Error', err.message || 'Error al actualizar usuario', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={24} color="var(--primary-500)" />
            Gestión de Usuarios (Nombres Normalizados)
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Consulta, edición, activación/desactivación y asignación de roles.
          </p>
        </div>
        <button onClick={fetchUsuarios} className="btn-secondary" style={{ padding: '8px 14px' }}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      {/* Filtros */}
      <div className="glass-card" style={{ padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Nombre o Apellido</label>
          <input
            type="text"
            className="input-field"
            placeholder="Buscar por nombre/apellido/doc..."
            value={nombreFilter}
            onChange={(e) => setNombreFilter(e.target.value)}
          />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Correo</label>
          <input
            type="text"
            className="input-field"
            placeholder="Buscar por correo..."
            value={correoFilter}
            onChange={(e) => setCorreoFilter(e.target.value)}
          />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Rol</label>
          <select
            className="input-field"
            value={rolFilter}
            onChange={(e) => setRolFilter(e.target.value)}
          >
            <option value="">Todos los roles</option>
            <option value="Administrador">Administrador</option>
            <option value="Médico">Médico</option>
            <option value="Paciente">Paciente</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Estado</label>
          <select
            className="input-field"
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="glass-card" style={{ padding: '20px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>Cargando usuarios...</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID / Usuario</th>
                  <th>Nombre Completo Estructurado</th>
                  <th>Documento Identidad</th>
                  <th>Correo Institucional</th>
                  <th>Programa / Teléfono</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No se encontraron usuarios
                    </td>
                  </tr>
                ) : (
                  usuarios.map((u) => (
                    <tr key={u.id}>
                      <td>
                        #{u.id}<br />
                        <strong>{u.usuario}</strong>
                      </td>
                      <td>
                        <strong>{u.nombre}</strong><br />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {u.primerApellido} {u.segundoApellido || ''}, {u.primerNombre} {u.segundoNombre || ''}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                        {u.tipoDocumento || 'CC'} {u.numeroDocumento || 'Sin registrar'}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{u.correo}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {u.programaAcademico || 'N/A'}<br />
                        {u.telefono && `Tel: ${u.telefono}`}
                      </td>
                      <td>
                        <select
                          className="input-field"
                          style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto' }}
                          value={u.rol?.id || 3}
                          onChange={(e) => handleCambiarRol(u, Number(e.target.value))}
                        >
                          <option value={1}>Administrador</option>
                          <option value={2}>Médico</option>
                          <option value={3}>Paciente</option>
                        </select>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleEstado(u)}
                          className={`badge ${u.estado === 'Activo' ? 'badge-active' : 'badge-inactive'}`}
                          title="Haga clic para cambiar estado"
                        >
                          {u.estado === 'Activo' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                          {u.estado}
                        </button>
                      </td>
                      <td>
                        <button
                          onClick={() => handleOpenEdit(u)}
                          className="btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                          title="Editar información"
                        >
                          <Edit2 size={14} /> Editar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Edición de Usuario */}
      {editingUser && (
        <div className="modal-overlay">
          <div className="glass-card modal-content" style={{ padding: '24px', maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
              Editar Usuario: {editingUser.usuario}
            </h3>
            <form onSubmit={handleSaveEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Primer Nombre *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editPrimerNombre}
                    onChange={(e) => setEditPrimerNombre(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Segundo Nombre</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editSegundoNombre}
                    onChange={(e) => setEditSegundoNombre(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Primer Apellido *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editPrimerApellido}
                    onChange={(e) => setEditPrimerApellido(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Segundo Apellido</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editSegundoApellido}
                    onChange={(e) => setEditSegundoApellido(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Tipo Documento</label>
                  <select
                    className="input-field"
                    value={editTipoDoc}
                    onChange={(e) => setEditTipoDoc(e.target.value)}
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
                    value={editNumDoc}
                    onChange={(e) => setEditNumDoc(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Correo Institucional</label>
                <input
                  type="email"
                  className="input-field"
                  value={editCorreo}
                  onChange={(e) => setEditCorreo(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editTelefono}
                    onChange={(e) => setEditTelefono(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Programa Académico</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editPrograma}
                    onChange={(e) => setEditPrograma(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setEditingUser(null)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
