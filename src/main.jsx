import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './features/auth/context/AuthContext'; // ajustá a la ruta real
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';
import './index.css';

function RootApp() {
  const [session, setSession] = useState(null);

  if (!session) {
    return (
      <LoginPage
        onLoginSuccess={(userSession) => {
          setSession(userSession);
        }}
      />
    );
  }

  if (session.role === 'admin') {
    return (
      <>
        <AdminDashboardPage />
        <button type="button" onClick={() => setSession(null)}>
          Cerrar sesión
        </button>
      </>
    );
  }

  return (
    <div>
      <p>Rol sin acceso al panel de administrador.</p>
      <button type="button" onClick={() => setSession(null)}>
        Volver al login
      </button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RootApp />
    </AuthProvider>
  </StrictMode>
);