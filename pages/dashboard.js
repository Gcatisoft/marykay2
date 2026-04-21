import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { withSessionSsr } from '../lib/session';
import { supabase } from '../lib/supabase';

const emojis = { seca: '🏜️', normal: '✨', combinada: '🌗', grasa: '💧', sensible: '🌸' };

export default function Dashboard({ user, clientes }) {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const filtered = clientes.filter(c =>
    (c.nombre_apellido || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.provincia_ciudad || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.whatsapp || '').includes(search)
  );

  const porTipo = {};
  clientes.forEach(c => { if (c.tipo_piel) porTipo[c.tipo_piel] = (porTipo[c.tipo_piel] || 0) + 1; });

  async function eliminar(id) {
    if (!confirm('¿Eliminar esta clienta?')) return;
    await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
    router.replace(router.asPath);
  }

  return (
    <>
      <Head><title>Dashboard — Mary Kay</title></Head>
      <Layout userName={user.nombre} title="Dashboard">

        <div className="page-header">
          <h1 className="page-title">🌸 Dashboard</h1>
          <Link href="/clientes/nuevo" className="btn btn-primary">➕ Nueva Clienta</Link>
        </div>

        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon">👥</span>
            <div className="stat-number">{clientes.length}</div>
            <div className="stat-label">Clientas Totales</div>
          </div>
          {Object.entries(porTipo).map(([tipo, count]) => (
            <div className="stat-card" key={tipo}>
              <span className="stat-icon">{emojis[tipo]}</span>
              <div className="stat-number">{count}</div>
              <div className="stat-label">Piel {tipo.charAt(0).toUpperCase() + tipo.slice(1)}</div>
            </div>
          ))}
        </div>

        {/* TABLE */}
        <div className="card">
          <div className="card-title">👥 Mis Clientas</div>

          {clientes.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🌺</span>
              <p>Todavía no tenés clientas registradas.</p>
              <Link href="/clientes/nuevo" className="btn btn-primary">Agregar primera clienta</Link>
            </div>
          ) : (
            <>
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="🔍 Buscar clienta..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>WhatsApp</th>
                      <th>Ciudad</th>
                      <th>Tipo de Piel</th>
                      <th>Acabado</th>
                      <th>Registrada</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(c => (
                      <tr key={c.id}>
                        <td><strong>{c.nombre_apellido || '—'}</strong></td>
                        <td>{c.whatsapp || '—'}</td>
                        <td>{c.provincia_ciudad || '—'}</td>
                        <td>
                          {c.tipo_piel
                            ? <span className={`badge badge-${c.tipo_piel}`}>{emojis[c.tipo_piel]} {c.tipo_piel.charAt(0).toUpperCase() + c.tipo_piel.slice(1)}</span>
                            : '—'}
                        </td>
                        <td>{c.acabado_maquillaje || '—'}</td>
                        <td>{new Date(c.creado_en).toLocaleDateString('es-AR')}</td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <Link href={`/clientes/${c.id}`} className="btn btn-outline btn-sm">Ver</Link>
                          <Link href={`/clientes/${c.id}/editar`} className="btn btn-sm" style={{ background: 'var(--pink-100)', color: 'var(--pink-600)' }}>Editar</Link>
                          <button onClick={() => eliminar(c.id)} className="btn btn-danger btn-sm">🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </Layout>
    </>
  );
}

export const getServerSideProps = withSessionSsr(async ({ req }) => {
  if (!req.session.user) return { redirect: { destination: '/login', permanent: false } };

  const { data: clientes } = await supabase
    .from('clientes')
    .select('*')
    .eq('usuario_id', req.session.user.id)
    .order('creado_en', { ascending: false });

  return { props: { user: req.session.user, clientes: clientes || [] } };
});
