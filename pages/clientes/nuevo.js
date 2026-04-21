import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import ClienteForm from '../../components/ClienteForm';
import { withSessionSsr } from '../../lib/session';

export default function NuevaClienta({ user }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(data) {
    setLoading(true);
    setError('');
    const res = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setError(json.error || 'Error al guardar.');
    router.push(`/clientes/${json.id}`);
  }

  return (
    <>
      <Head><title>Nueva Clienta — Mary Kay</title></Head>
      <Layout userName={user.nombre} title="Nueva Clienta">
        <div className="page-header">
          <h1 className="page-title">🌸 Nueva <span style={{ color: 'var(--pink-500)' }}>Clienta</span></h1>
          <a href="/dashboard" className="btn btn-outline btn-sm">← Volver</a>
        </div>
        <ClienteForm onSubmit={handleSubmit} loading={loading} error={error} />
      </Layout>
    </>
  );
}

export const getServerSideProps = withSessionSsr(async ({ req }) => {
  if (!req.session.user) return { redirect: { destination: '/login', permanent: false } };
  return { props: { user: req.session.user } };
});
