import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { withSessionSsr } from '../../../lib/session';
import { supabase } from '../../../lib/supabase';

const emojis = { seca: '🏜️', normal: '✨', combinada: '🌗', grasa: '💧', sensible: '🌸' };

export default function DetalleClienta({ user, cliente, referencias, seguimientos, productos }) {
  const router = useRouter();

  async function eliminar() {
    if (!confirm('¿Eliminar esta clienta? Esta acción no se puede deshacer.')) return;
    await fetch(`/api/clientes/${cliente.id}`, { method: 'DELETE' });
    router.push('/dashboard');
  }

  const refsBelleza = referencias.filter(r => r.tipo === 'belleza');
  const refsNegocio = referencias.filter(r => r.tipo === 'negocio');

  return (
    <>
      <Head><title>{cliente.nombre_apellido || 'Clienta'} — Mary Kay</title></Head>
      <Layout userName={user.nombre} title="Detalle">

        <div className="page-header">
          <h1 className="page-title">🌸 <span style={{ color: 'var(--pink-500)' }}>{cliente.nombre_apellido || 'Clienta'}</span></h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href={`/clientes/${cliente.id}/editar`} className="btn btn-primary btn-sm">✏️ Editar</Link>
            <Link href="/dashboard" className="btn btn-outline btn-sm">← Volver</Link>
            <button onClick={eliminar} className="btn btn-danger btn-sm">🗑️ Eliminar</button>
          </div>
        </div>

        {/* DATOS PERSONALES */}
        <div className="card">
          <div className="card-title">👤 Datos Personales</div>
          <div className="detail-grid">
            {[
              ['WhatsApp', cliente.whatsapp],
              ['Email', cliente.email],
              ['Redes Sociales', cliente.redes_sociales],
              ['Anfitriona', cliente.anfitriona],
              ['Edad', cliente.edad],
              ['Cumpleaños', cliente.cumpleanos ? new Date(cliente.cumpleanos).toLocaleDateString('es-AR') : null],
              ['Ciudad', cliente.provincia_ciudad],
              ['Dirección', cliente.direccion],
            ].map(([label, value]) => (
              <div className="detail-item" key={label}>
                <label>{label}</label>
                <div className={`value ${!value ? 'empty' : ''}`}>{value || 'Sin datos'}</div>
              </div>
            ))}
          </div>
        </div>

        {/* PIEL Y NECESIDADES */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-title">✨ Tipo de Piel</div>
            {cliente.tipo_piel
              ? <span className={`badge badge-${cliente.tipo_piel}`} style={{ fontSize: '1rem', padding: '8px 18px' }}>
                  {emojis[cliente.tipo_piel]} Piel {cliente.tipo_piel.charAt(0).toUpperCase() + cliente.tipo_piel.slice(1)}
                </span>
              : <p className="value empty">Sin registrar</p>
            }
            <div style={{ marginTop: 16 }}>
              <div className="detail-item">
                <label>Rutina de Limpieza</label>
                <div className="value">
                  {cliente.tiene_rutina_limpieza === true ? '✅ Sí' : cliente.tiene_rutina_limpieza === false ? '❌ No' : '—'}
                </div>
              </div>
              {cliente.reacciones_adversas && (
                <div className="detail-item" style={{ marginTop: 12 }}>
                  <label>Reacciones Adversas</label>
                  <div className="value">{cliente.reacciones_adversas}</div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-title">💄 Necesidades</div>
            {cliente.necesidades?.length > 0
              ? <div className="tags-container">{cliente.necesidades.map(n => <span key={n} className="tag">{n}</span>)}</div>
              : <p className="value empty">Sin registrar</p>
            }
            {cliente.acabado_maquillaje && (
              <div className="detail-item" style={{ marginTop: 16 }}>
                <label>Acabado Preferido</label>
                <div className="value" style={{ fontWeight: 500 }}>
                  {cliente.acabado_maquillaje === 'mate' ? '🌑 Mate' : cliente.acabado_maquillaje === 'natural' ? '🌿 Natural' : '✨ Luminosa'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PRÓXIMO ENCUENTRO */}
        {cliente.proximo_encuentro_tema && (
          <div className="card">
            <div className="card-title">📅 Próximo Encuentro</div>
            <div className="detail-grid">
              <div className="detail-item"><label>Tema</label><div className="value">{cliente.proximo_encuentro_tema.replace('_', ' ')}</div></div>
              <div className="detail-item"><label>Fecha</label><div className="value">{cliente.proximo_encuentro_dia ? new Date(cliente.proximo_encuentro_dia).toLocaleDateString('es-AR') : '—'}</div></div>
              <div className="detail-item"><label>Hora</label><div className="value">{cliente.proximo_encuentro_hora ? cliente.proximo_encuentro_hora.substring(0, 5) : '—'}</div></div>
            </div>
          </div>
        )}

        {/* REFERENCIAS */}
        {(refsBelleza.length > 0 || refsNegocio.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <div className="card-title">💝 Referencias Belleza</div>
              {refsBelleza.length > 0
                ? <table><thead><tr><th>Nombre</th><th>Teléfono</th></tr></thead>
                    <tbody>{refsBelleza.map(r => <tr key={r.id}><td>{r.nombre}</td><td>{r.telefono || '—'}</td></tr>)}</tbody>
                  </table>
                : <p className="value empty">Sin registrar</p>}
            </div>
            <div className="card">
              <div className="card-title">💼 Referencias Negocio</div>
              {refsNegocio.length > 0
                ? <table><thead><tr><th>Nombre</th><th>Teléfono</th></tr></thead>
                    <tbody>{refsNegocio.map(r => <tr key={r.id}><td>{r.nombre}</td><td>{r.telefono || '—'}</td></tr>)}</tbody>
                  </table>
                : <p className="value empty">Sin registrar</p>}
            </div>
          </div>
        )}

        {/* SEGUIMIENTO */}
        <div className="card">
          <div className="card-title">📋 Seguimiento 2-2-2</div>
          <table>
            <thead><tr><th>Período</th><th>Fecha</th><th>Producto / Comentario</th></tr></thead>
            <tbody>
              {[['2_dias', '2 Días'], ['2_semanas', '2 Semanas'], ['2_meses', '2 Meses']].map(([tipo, label]) => {
                const s = seguimientos.find(x => x.tipo === tipo);
                return (
                  <tr key={tipo}>
                    <td><span className="badge" style={{ background: 'var(--pink-100)', color: 'var(--pink-600)' }}>{label}</span></td>
                    <td>{s?.fecha ? new Date(s.fecha).toLocaleDateString('es-AR') : '—'}</td>
                    <td>{s?.producto || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* PRODUCTOS */}
        <div className="card">
          <div className="card-title">🎀 Productos Entregados</div>
          {productos.length > 0
            ? <table>
                <thead><tr><th>Fecha</th><th>Producto</th></tr></thead>
                <tbody>{productos.map(p => (
                  <tr key={p.id}><td>{p.fecha ? new Date(p.fecha).toLocaleDateString('es-AR') : '—'}</td><td>{p.producto}</td></tr>
                ))}</tbody>
              </table>
            : <p className="value empty">Sin productos entregados aún.</p>}
        </div>

        {/* NOTAS */}
        {cliente.notas && (
          <div className="card">
            <div className="card-title">📝 Notas</div>
            <p style={{ color: 'var(--gray-600)', lineHeight: 1.6 }}>{cliente.notas}</p>
          </div>
        )}

      </Layout>
    </>
  );
}

export const getServerSideProps = withSessionSsr(async ({ req, params }) => {
  if (!req.session.user) return { redirect: { destination: '/login', permanent: false } };

  const { data: cliente } = await supabase.from('clientes').select('*').eq('id', params.id).eq('usuario_id', req.session.user.id).single();
  if (!cliente) return { redirect: { destination: '/dashboard', permanent: false } };

  const [{ data: referencias }, { data: seguimientos }, { data: productos }] = await Promise.all([
    supabase.from('referencias').select('*').eq('cliente_id', params.id),
    supabase.from('seguimientos').select('*').eq('cliente_id', params.id),
    supabase.from('productos_entregados').select('*').eq('cliente_id', params.id),
  ]);

  return { props: { user: req.session.user, cliente, referencias: referencias || [], seguimientos: seguimientos || [], productos: productos || [] } };
});
