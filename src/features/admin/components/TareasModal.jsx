import { MECHANIC_STATUS, TASK_STATUS } from '../constants/tallerCatalog';
import styles from './TareasModal.module.css';

const getStatusLabel = (estado) => {
  if (estado === TASK_STATUS.EN_PROCESO) return 'En proceso';
  if (estado === TASK_STATUS.FINALIZADA) return 'Finalizada';
  return 'Pendiente';
};

export default function TareasModal({
  mecanico,
  onClose,
  onChangeTaskStatus,
  onToggleMechanicStatus,
}) {
  if (!mecanico) return null;

  const tarea = mecanico.tareaActual;
  const esActivo = mecanico.estado === MECHANIC_STATUS.ACTIVO;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{mecanico.nombre}</h2>
            <p className={styles.subtitle}>
              Estado: {esActivo ? 'Activo' : 'En descanso'}
            </p>
          </div>
          <button type="button" className={styles.btnClose} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statBox}>
            <div className={styles.statLabel}>Completadas hoy</div>
            <div className={styles.statValue}>{mecanico.completadasHoy}</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statLabel}>Pendientes</div>
            <div className={styles.statValue}>{mecanico.pendientes}</div>
          </div>
        </div>

        {tarea ? (
          <div className={styles.taskCard}>
            <div className={styles.taskTitle}>
              {tarea.vehiculo} ({tarea.patente})
            </div>
            <div className={styles.taskService}>{tarea.servicio}</div>
            <span className={styles.taskState}>{getStatusLabel(tarea.estado)}</span>
          </div>
        ) : (
          <div className={styles.emptyState}>
            No tiene una tarea activa asignada en este momento.
          </div>
        )}

        <div className={styles.actionsCol}>
          {tarea && tarea.estado !== TASK_STATUS.EN_PROCESO && (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => onChangeTaskStatus(mecanico.id, TASK_STATUS.EN_PROCESO)}
            >
              Marcar en proceso
            </button>
          )}

          {tarea && (
            <button
              type="button"
              className={styles.btnSuccess}
              onClick={() => onChangeTaskStatus(mecanico.id, TASK_STATUS.FINALIZADA)}
            >
              Finalizar y liberar cupo
            </button>
          )}

          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => onToggleMechanicStatus(mecanico.id)}
          >
            {esActivo ? 'Pasar a descanso' : 'Activar mecánico'}
          </button>
        </div>
      </div>
    </div>
  );
}