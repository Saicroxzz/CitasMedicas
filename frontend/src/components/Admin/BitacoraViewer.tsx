import React, { useState, useEffect } from 'react';
import { ShieldCheck, History, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { BitacoraItem } from '../../types';

export const BitacoraViewer: React.FC = () => {
  const [logs, setLogs] = useState<BitacoraItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBitacora = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/bitacora');
      setLogs(res);
    } catch (err: any) {
      console.error('Error al obtener bitácora:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBitacora();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <History size={24} color="#c084fc" />
            Bitácora de Eventos y Auditoría (`TGBitacora`)
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Registro inmutable de inicio de sesión, cambios de estado, agendamiento y cancelaciones.
          </p>
        </div>
        <button onClick={fetchBitacora} className="btn-secondary" style={{ padding: '8px 14px' }}>
          <RefreshCw size={16} /> Recargar Logs
        </button>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>Cargando bitácora...</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Fecha y Hora</th>
                  <th>Acción</th>
                  <th>Usuario Auditoría</th>
                  <th>Detalle de Evento</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                      No hay registros en la bitácora
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {new Date(log.fechaCreacion).toLocaleString()}
                      </td>
                      <td>
                        <span
                          style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: log.accion.includes('LOGIN')
                              ? 'rgba(14, 165, 233, 0.15)'
                              : log.accion.includes('AGENDAR')
                              ? 'rgba(16, 185, 129, 0.15)'
                              : log.accion.includes('CANCELAR')
                              ? 'rgba(239, 68, 68, 0.15)'
                              : 'rgba(168, 85, 247, 0.15)',
                            color: log.accion.includes('LOGIN')
                              ? '#38bdf8'
                              : log.accion.includes('AGENDAR')
                              ? '#34d399'
                              : log.accion.includes('CANCELAR')
                              ? '#f87171'
                              : '#c084fc',
                          }}
                        >
                          {log.accion}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {log.usuario ? (
                          <>
                            <strong>{log.usuario.nombre}</strong> <br />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              ({log.usuario.correo})
                            </span>
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Sistema / Anónimo</span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{log.detalle}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
