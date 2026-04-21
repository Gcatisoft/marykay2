import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import ClienteForm from '../../../components/ClienteForm';
import { withSessionSsr } from '../../../lib/session';
import { supabase } from '../../../lib/supabase';

export default function EditarClienta({ user, cliente, referencias, seguimientos, productos }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(data) {
    setLoading(true);
    setError('');
    const res = await fetch(`/api/clientes/${cliente.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setError(json.error || 'Error al guardar.');
    router.push(`/clientes/${cliente.id}`);
  }

  return (
    <>
      <Head><title>Editar {cliente.nombre_apellido || 'Clienta'} — Mary Kay</title></Head>
      <Layout userName={user.nombre} title="Editar">
        <div className="page-header">
          <h1 className="page-title">✏️ Editar <span style={{ color: 'var(--pink-500)' }}>{cliente.nombre_apellido || 'Clienta'}</span></h1>
          <a href={`/clientes/${cliente.id}`} className="btn btn-outline btn-sm">← Volver</a>
        </div>
        <ClienteForm
          inicial={cliente}
          referencias={referencias}
          seguimientos={seguimientos}
          productos={productos}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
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
