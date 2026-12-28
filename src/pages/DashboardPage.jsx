import { useAuth } from '../features/auth/hooks/useAuth';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  return (
    <main>
      <h1>Panel de Turnos</h1>
      <p>Hola, {user?.name}</p>
      <button onClick={logout}>Cerrar sesión</button>
    </main>
  );
}