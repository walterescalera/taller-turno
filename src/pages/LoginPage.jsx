import LoginForm from "../features/auth/components/LoginForm";
import styles from "./LoginPage.module.css";

export default function LoginPage({ onLoginSuccess }) {
  const handleSuccess = (authResult) => {
    const role =
      authResult?.role ??
      authResult?.user?.role ??
      "admin";

    onLoginSuccess?.({
      ...(typeof authResult === "object" && authResult !== null ? authResult : {}),
      role,
    });
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.logoBlock}>
          <div className={styles.logoRow}>
            <div className={styles.logoIcon} aria-hidden="true">
              🔧
            </div>
            <div className={styles.logoTextWrap}>
              <span>Taller</span>
              <span className={styles.logoAccent}>Turno</span>
            </div>
          </div>
          <p className={styles.subtitle}>Agenda tu reparación y mantenimiento</p>
        </div>

        <div className={styles.header}>
          <h1 className={styles.title}>¡Hola! Bienvenido de nuevo</h1>
          <p className={styles.description}>
            Ingresa para gestionar tus turnos mecánicos
          </p>
        </div>

        <LoginForm
          onSuccess={handleSuccess}
          onForgotPassword={() => {}}
          onRegister={() => {}}
          onOAuthLogin={handleSuccess}
        />
      </section>
    </main>
  );
}