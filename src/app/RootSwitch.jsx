import { useState } from 'react';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import styles from './RootSwitch.module.css';

export default function RootSwitch() {
  const [verAdmin, setVerAdmin] = useState(true);

  return (
    <>
      <div className={styles.switchWrapper}>
        <button
          type="button"
          className={styles.switchButton}
          onClick={() => setVerAdmin((prev) => !prev)}
        >
          {verAdmin ? 'Ocultar Admin' : 'Ver Admin'}
        </button>
      </div>

      {verAdmin ? (
        <AdminDashboardPage />
      ) : (
        <div className={styles.pausedView}>
          Vista pausada — volvé a tocar &quot;Ver Admin&quot;
        </div>
      )}
    </>
  );
}