import { useRouter } from 'next/router';

export default function Layout({ children, userName, title }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('active');
  }

  function closeSidebar() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('overlay')?.classList.remove('active');
  }

  return (
    <>
      <button className="hamburger" onClick={toggleSidebar} aria-label="Menú">☰</button>
      <div className="sidebar-overlay" id="overlay" onClick={closeSidebar}></div>

      <div className="app-layout">
        <aside className="sidebar" id="sidebar">
          <div className="sidebar-brand">
            <span className="brand-icon">🌸</span>
            <div className="brand-name">Mary Kay</div>
            <div className="brand-sub">Gestión de Clientas</div>
          </div>
          <div className="sidebar-user">
            <div className="user-name">👤 {userName || 'Consultora'}</div>
            <div className="user-role">✨ Consultora Mary Kay</div>
          </div>
          <nav className="sidebar-nav">
            <a href="/dashboard" className={`nav-item ${title === 'Dashboard' ? 'active' : ''}`} onClick={closeSidebar}>
              <span className="icon">📊</span> Dashboard
            </a>
            <a href="/clientes/nuevo" className="nav-item" onClick={closeSidebar}>
              <span className="icon">➕</span> Nueva Clienta
            </a>
            <a href="/dashboard" className="nav-item" onClick={closeSidebar}>
              <span className="icon">👥</span> Mis Clientas
            </a>
          </nav>
          <div className="sidebar-footer">
            <button onClick={handleLogout} className="btn btn-outline btn-full btn-sm">
              🚪 Cerrar Sesión
            </button>
          </div>
        </aside>

        <main className="main-content">
          {children}
        </main>
      </div>
    </>
  );
}
