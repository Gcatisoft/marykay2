import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { withSessionSsr } from '../lib/session';

export default function Register() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    const fd = new FormData(e.target);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: fd.get('nombre'),
        email: fd.get('email'),
        password: fd.get('password'),
        confirmPassword: fd.get('confirmPassword'),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    setSuccess('¡Cuenta creada! Redirigiendo...');
    setTimeout(() => router.push('/login'), 1500);
  }

  return (
    <>
      <Head><title>Crear Cuenta — Mary Kay</title></Head>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">
            <span className="flower">🌸</span>
            <div className="brand">Mary Kay</div>
            <div className="sub">Sistema de Gestión</div>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <h2 className="auth-title">Crear cuenta</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tu Nombre</label>
              <input type="text" name="nombre" className="form-control" placeholder="Nombre y Apellido" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" className="form-control" placeholder="tu@email.com" required />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" className="form-control" placeholder="Mínimo 6 caracteres" required />
            </div>
            <div className="form-group">
              <label>Confirmar Contraseña</label>
              <input type="password" name="confirmPassword" className="form-control" placeholder="Repetí la contraseña" required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? '⏳ Creando...' : '✨ Crear Cuenta'}
            </button>
          </form>

          <div className="auth-link">
            ¿Ya tenés cuenta? <a href="/login">Iniciá sesión</a>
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
