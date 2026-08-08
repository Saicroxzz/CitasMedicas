import React, { useState, useEffect } from 'react';
import { Users, Search, Edit2, ShieldCheck, History, Ban, CheckCircle, XCircle, RefreshCw, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { Usuario } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const UserManagement: React.FC = () => {
  const { addNotification } = useNotifications();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros de búsqueda (Sección 6.2 INTERFAZ.md)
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

  const getInitials = (nombre?: string) => {
    if (!nombre) return 'U';
    const parts = nombre.split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return nombre.substring(0, 2).toUpperCase();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 6.1 Encabezado de Administración */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--azul-deep)' }}>
            Administración de Usuarios
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
            Gestione los accesos, roles y estado del personal en el sistema.
          </p>
        </div>
        <button onClick={fetchUsuarios} className="btn-secondary">
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      {/* 6.2 Barra de Filtros y Búsqueda */}
      <div className="ui-card" style={{ padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        <div style={{ position: 'relative', gridColumn: 'span 2' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            placeholder="Buscar por nombre, correo o cédula..."
            style={{ paddingLeft: '36px' }}
            value={nombreFilter}
            onChange={(e) => setNombreFilter(e.target.value)}
          />
        </div>

        <div>
          <select className="input-field" value={rolFilter} onChange={(e) => setRolFilter(e.target.value)}>
            <option value="">Todos los Roles</option>
            <option value="Administrador">Administrativo</option>
            <option value="Médico">Médico</option>
            <option value="Paciente">Paciente</option>
          </select>
        </div>

        <div>
          <select className="input-field" value={estadoFilter} onChange={(e) => setEstadoFilter(e.target.value)}>
            <option value="">Cualquier Estado</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>
      </div>

      {/* 6.3 Tabla Dense de Usuarios y Roles */}
      <div className="ui-card" style={{ padding: '20px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>Cargando usuarios...</p>
        ) : (
          <div className="table-container">
            <table className="table-inst">
              <thead>
                <tr>
                  <th>USUARIO</th>
                  <th>ROL</th>
                  <th>DEPARTAMENTO / PROGRAMA</th>
                  <th>DOCUMENTO</th>
                  <th>ESTADO</th>
                  <th style={{ textAlign: 'right' }}>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No se encontraron usuarios
                    </td>
                  </tr>
                ) : (
                  usuarios.map((u) => (
                    <tr key={u.id} style={{ opacity: u.estado === 'Inactivo' ? 0.6 : 1 }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="avatar-circle" style={{ background: u.estado === 'Activo' ? 'var(--azul-institucional)' : '#94A3B8' }}>
                            {getInitials(u.nombre)}
                          </div>
                          <div>
                            <strong style={{ display: 'block', color: 'var(--text-main)' }}>{u.nombre}</strong>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.correo}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select
                          className="input-field"
                          style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto' }}
                          value={u.rol?.id || 3}
                          onChange={(e) => handleCambiarRol(u, Number(e.target.value))}
                        >
                          <option value={1}>Administrativo</option>
                          <option value={2}>Médico</option>
                          <option value={3}>Paciente</option>
                        </select>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{u.programaAcademico || 'General'}</td>
                      <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                        {u.tipoDocumento || 'CC'} {u.numeroDocumento || '-'}
                      </td>
                      <td>
                        <span className={`badge-status ${u.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo'}`}>
                          <span className="status-dot" /> {u.estado}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button onClick={() => handleOpenEdit(u)} className="btn-secondary" style={{ padding: '4px 8px' }} title="Editar usuario">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleToggleEstado(u)} className={u.estado === 'Activo' ? 'btn-secondary' : 'btn-outline-azul'} style={{ padding: '4px 8px' }} title={u.estado === 'Activo' ? 'Desactivar usuario' : 'Activar usuario'}>
                            <Ban size={14} color={u.estado === 'Activo' ? '#DC2626' : '#27AE60'} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 6.4 Control de Paginación */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Mostrando 1 a {usuarios.length} de {usuarios.length} usuarios
          </span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button className="btn-secondary" disabled style={{ padding: '4px 8px' }}>
              <ChevronLeft size={16} />
            </button>
            <button className="btn-azul" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>1</button>
            <button className="btn-secondary" disabled style={{ padding: '4px 8px' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Edición de Usuario */}
      {editingUser && (
        <div className="modal-overlay">
          <div className="ui-card modal-content" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px', color: 'var(--azul-deep)' }}>
              Editar Usuario: {editingUser.usuario}
            </h3>
            <form onSubmit={handleSaveEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label-small">Primer Nombre *</label>
                  <input type="text" className="input-field" value={editPrimerNombre} onChange={(e) => setEditPrimerNombre(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label-small">Segundo Nombre</label>
                  <input type="text" className="input-field" value={editSegundoNombre} onChange={(e) => setEditSegundoNombre(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label-small">Primer Apellido *</label>
                  <input type="text" className="input-field" value={editPrimerApellido} onChange={(e) => setEditPrimerApellido(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label-small">Segundo Apellido</label>
                  <input type="text" className="input-field" value={editSegundoApellido} onChange={(e) => setEditSegundoApellido(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label-small">Tipo Documento</label>
                  <select className="input-field" value={editTipoDoc} onChange={(e) => setEditTipoDoc(e.target.value)}>
                    <option value="CC">CC</option>
                    <option value="TI">TI</option>
                    <option value="CE">CE</option>
                    <option value="PASAPORTE">Pasaporte</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label-small">Número Documento</label>
                  <input type="text" className="input-field" value={editNumDoc} onChange={(e) => setEditNumDoc(e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label-small">Correo Institucional</label>
                <input type="email" className="input-field" value={editCorreo} onChange={(e) => setEditCorreo(e.target.value)} required />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setEditingUser(null)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-azul" disabled={saving}>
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
