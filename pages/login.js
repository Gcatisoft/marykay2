import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { withSessionSsr } from '../lib/session';

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const fd = new FormData(e.target);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.push('/dashboard');
  }

  return (
    <>
      <Head><title>Iniciar Sesión — Mary Kay</title></Head>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">
            <span className="flower">🌸</span>
            <div className="brand">Mary Kay</div>
            <div className="sub">Sistema de Gestión</div>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <h2 className="auth-title">Bienvenida de vuelta</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" className="form-control" placeholder="tu@email.com" required />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" className="form-control" placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? '⏳ Ingresando...' : '🌸 Iniciar Sesión'}
            </button>
          </form>

          <div className="auth-link">
            ¿No tenés cuenta? <a href="/register">Registrate aquí</a>
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps = withSessionSsr(async ({ req }) => {
  if (req.session.user) return { redirect: { destination: '/dashboard', permanent: false } };
  return { props: {} };
});
