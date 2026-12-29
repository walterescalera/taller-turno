import { useRef, useState } from 'react';
import styles from './AdminDashboardPage.module.css';
import NuevoRolModal from '../features/admin/components/NuevoRolModal';
import TareasModal from '../features/admin/components/TareasModal';
import {
  MECHANIC_STATUS,
  ROLES,
  SPECIALTIES,
  TASK_STATUS,
} from '../features/admin/constants/tallerCatalog';
import {
  actualizarEstadoTareaMecanico,
  alternarEstadoMecanico,
  asignarTurnoAMecanico,
  getAdminSnapshot,
  registrarMecanicoDesdeAuth,
  resetTallerStore,
} from '../features/admin/services/tallerStore';

function getLocalTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AdminDashboardPage() {
  const [snapshot, setSnapshot] = useState(() => getAdminSnapshot());
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [mostrarModalRol, setMostrarModalRol] = useState(false);
  const [mecanicoSeleccionadoId, setMecanicoSeleccionadoId] = useState(null);

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  const [avisoMenu, setAvisoMenu] = useState('');

  const dateInputRef = useRef(null);
  const todayIso = getLocalTodayIso();
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const { mecanicos, turnosSinAsignar } = snapshot;

  const mecanicoSeleccionado =
    mecanicos.find((m) => m.id === mecanicoSeleccionadoId) || null;

  const mecActivos = mecanicos.filter((m) => m.estado === MECHANIC_STATUS.ACTIVO).length;
  const totalMec = mecanicos.length;
  const totalTareas =
    mecanicos.reduce((acc, m) => acc + (m.tareaActual ? 1 : 0), 0) + turnosSinAsignar.length;

  const aceiterosActivos = mecanicos.filter(
    (m) => m.specialtyId === 'aceite_filtros' && m.estado === MECHANIC_STATUS.ACTIVO
  ).length;
  const frenosActivos = mecanicos.filter(
    (m) => m.specialtyId === 'frenos' && m.estado === MECHANIC_STATUS.ACTIVO
  ).length;

  const getSpecialtyBadge = (specialtyId) => {
    const found = SPECIALTIES.find((s) => s.id === specialtyId);
    return found ? found.badge : specialtyId;
  };

  const getTaskStatusLabel = (estado) => {
    if (estado === TASK_STATUS.EN_PROCESO) return 'En proceso';
    if (estado === TASK_STATUS.FINALIZADA) return 'Finalizada';
    return 'Pendiente';
  };

  const mecanicosFiltrados = mecanicos.filter((m) => {
    if (filtro === 'aceite_filtros' && m.specialtyId !== 'aceite_filtros') return false;
    if (filtro === 'frenos' && m.specialtyId !== 'frenos') return false;

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const coincideNombre = m.nombre.toLowerCase().includes(q);
      const coincideAuto = m.tareaActual
        ? `${m.tareaActual.vehiculo} ${m.tareaActual.patente} ${m.tareaActual.servicio}`
            .toLowerCase()
            .includes(q)
        : false;
      return coincideNombre || coincideAuto;
    }

    return true;
  });

  const handleAsignarPrimerTurno = () => {
    const turno = turnosSinAsignar[0];
    if (!turno) return;

    const candidato =
      mecanicos.find(
        (m) =>
          m.specialtyId === turno.specialtyId &&
          m.estado === MECHANIC_STATUS.ACTIVO &&
          !m.tareaActual
      ) ||
      mecanicos.find(
        (m) => m.specialtyId === turno.specialtyId && m.estado === MECHANIC_STATUS.ACTIVO
      );

    if (!candidato) {
      alert('No hay mecánicos activos para esa especialidad.');
      return;
    }

    setSnapshot(asignarTurnoAMecanico(turno.id, candidato.id));
  };

  const handleCrearRol = ({ nombre, role, specialtyId }) => {
    if (role === ROLES.MECANICO) {
      registrarMecanicoDesdeAuth({ nombre, specialtyId });
      setSnapshot(getAdminSnapshot());
    } else {
      alert(`Administrador "${nombre}" registrado para el prototipo.`);
    }
  };

  const handleChangeTaskStatus = (mechanicId, nuevoEstado) => {
    setSnapshot(actualizarEstadoTareaMecanico(mechanicId, nuevoEstado));
    if (nuevoEstado === TASK_STATUS.FINALIZADA) {
      setMecanicoSeleccionadoId(null);
    }
  };

  const handleToggleMechanicStatus = (mechanicId) => {
    setSnapshot(alternarEstadoMecanico(mechanicId));
  };

  const handleResetDemo = () => {
    setMecanicoSeleccionadoId(null);
    setSelectedDate(getLocalTodayIso());
    setSnapshot(resetTallerStore());
  };

  const handleCerrarSesion = () => {
    setPerfilAbierto(false);
    setMenuAbierto(false);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    sessionStorage.clear();
    window.location.replace('/');
  };

  const handleOpenCalendar = () => {
    const input = dateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  };

  const dateLabel =
    selectedDate === todayIso
      ? 'Hoy'
      : selectedDate.split('-').reverse().join('/');

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => {
                setAvisoMenu('');
                setMenuAbierto(true);
              }}
              aria-label="Abrir menú de gestión"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>

            <div className={styles.logoArea}>
              <svg className={styles.wrenchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#28B8F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
              <strong>Taller Turno</strong>
              <span className={styles.logoBadge}>Administrador</span>
            </div>
          </div>

          <div className={styles.topBarRight}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setPerfilAbierto((prev) => !prev)}
              aria-label="Perfil del administrador"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <button type="button" className={styles.iconBtn} aria-label="Notificaciones">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            {perfilAbierto && (
              <div className={styles.perfilDropdown}>
                <div className={styles.perfilHeader}>
                  <div className={styles.perfilUser}>Administrador</div>
                  <div className={styles.perfilEmail}>admin@taller.com</div>
                </div>
                <button
                  type="button"
                  className={styles.perfilAction}
                  onClick={handleCerrarSesion}
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.greetingArea}>
          <h1>Hola, Administrador</h1>
          <p>Gestión de Equipo y Tareas</p>
        </div>

        <div className={styles.actionRow}>
          <div className={styles.datePickerWrap}>
            <button
              type="button"
              className={styles.dateBadge}
              onClick={handleOpenCalendar}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>{dateLabel}</span>
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getLocalTodayIso())}
              className={styles.dateInputHidden}
              tabIndex={-1}
            />
          </div>

          <div className={styles.headerActions}>
            <button type="button" className={styles.btnReset} onClick={handleResetDemo}>
              Reset
            </button>
            <button
              type="button"
              className={styles.btnNuevoRol}
              onClick={() => setMostrarModalRol(true)}
            >
              + Nuevo Rol
            </button>
          </div>
        </div>
      </header>

      <div className={styles.searchBox}>
        <input
          type="text"
          placeholder="Buscar mecánico, tarea, patente..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <section className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricLabel}>Equipo</div>
          <div className={styles.metricValue}>
            {mecActivos} / {totalMec}
          </div>
          <div className={styles.metricSub}>Mecánicos activos</div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricLabel}>Tareas del día</div>
          <div className={styles.metricValue}>{totalTareas} total</div>
          <div className={styles.metricSub}>{turnosSinAsignar.length} sin asignar</div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricLabel}>Aceite y filtros</div>
          <div className={styles.metricValue}>{aceiterosActivos} act.</div>
          <div className={styles.metricSub}>Aceiteros</div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricLabel}>Frenos</div>
          <div className={styles.metricValue}>{frenosActivos} act.</div>
          <div className={styles.metricSub}>Pastillas de freno</div>
        </div>
      </section>

      <div className={styles.filtersScroll}>
        <button
          type="button"
          className={`${styles.filterBtn} ${filtro === 'todos' ? styles.filterBtnActive : ''}`}
          onClick={() => setFiltro('todos')}
        >
          Todos ({totalMec})
        </button>
        <button
          type="button"
          className={`${styles.filterBtn} ${
            filtro === 'aceite_filtros' ? styles.filterBtnActive : ''
          }`}
          onClick={() => setFiltro('aceite_filtros')}
        >
          Aceite y filtros ({mecanicos.filter((m) => m.specialtyId === 'aceite_filtros').length})
        </button>
        <button
          type="button"
          className={`${styles.filterBtn} ${filtro === 'frenos' ? styles.filterBtnActive : ''}`}
          onClick={() => setFiltro('frenos')}
        >
          Pastillas de freno ({mecanicos.filter((m) => m.specialtyId === 'frenos').length})
        </button>
      </div>

      <h2 className={styles.sectionTitle}>Monitoreo de mecánicos y tareas</h2>

      <div className={styles.listContainer}>
        {turnosSinAsignar.length > 0 && filtro === 'todos' && (
          <div className={styles.alertCard}>
            <div className={styles.alertHeader}>
              <span className={styles.alertTitle}>
                ⚠️ {turnosSinAsignar.length} turnos sin asignar
              </span>
              <span className={styles.alertBadge}>Acción requerida</span>
            </div>
            <p className={styles.alertText}>
              Próximo: {turnosSinAsignar[0].vehiculo} ({turnosSinAsignar[0].patente}) -{' '}
              {turnosSinAsignar[0].servicio}
            </p>
            <button type="button" className={styles.btnAsignar} onClick={handleAsignarPrimerTurno}>
              Asignar mecánico
            </button>
          </div>
        )}

        {mecanicosFiltrados.map((m) => (
          <div key={m.id} className={styles.mecanicoCard}>
            <div className={styles.cardHeader}>
              <div className={styles.mecanicoInfo}>
                <span className={styles.mecanicoName}>{m.nombre}</span>
                <span className={styles.specBadge}>{getSpecialtyBadge(m.specialtyId)}</span>
              </div>
              <span
                className={`${styles.statusDot} ${
                  m.estado === MECHANIC_STATUS.ACTIVO
                    ? styles.statusActivo
                    : styles.statusDescanso
                }`}
              >
                ● {m.estado === MECHANIC_STATUS.ACTIVO ? 'Activo' : 'En descanso'}
              </span>
            </div>

            {m.tareaActual ? (
              <div className={styles.taskBox}>
                <div className={styles.taskHeader}>
                  <div className={styles.taskVehicle}>
                    {m.tareaActual.vehiculo} ({m.tareaActual.patente})
                  </div>
                  <span className={styles.taskStatusBadge}>
                    {getTaskStatusLabel(m.tareaActual.estado)}
                  </span>
                </div>
                <div className={styles.taskDesc}>{m.tareaActual.servicio}</div>
              </div>
            ) : (
              <div className={styles.taskEmpty}>Sin tarea asignada en este momento</div>
            )}

            <div className={styles.cardFooter}>
              <span>
                {m.completadasHoy} completadas hoy • {m.pendientes} pendientes
              </span>
              <button
                type="button"
                className={styles.btnVerTareas}
                onClick={() => setMecanicoSeleccionadoId(m.id)}
              >
                Ver tareas
              </button>
            </div>
          </div>
        ))}
      </div>

      <nav className={styles.bottomNav}>
        <div className={`${styles.navItem} ${styles.navItemActive}`}>
          <span>🏠</span>
          <span>Inicio</span>
        </div>
        <div className={styles.navItem}>
          <span>👥</span>
          <span>Mecánicos</span>
        </div>
        <div className={styles.navItem}>
          <span>📋</span>
          <span>Roles</span>
        </div>
        <div className={styles.navItem}>
          <span>📜</span>
          <span>Historial</span>
        </div>
      </nav>

      {menuAbierto && (
        <div className={styles.drawerOverlay} onClick={() => setMenuAbierto(false)}>
          <div className={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div className={styles.drawerTitle}>Gestión del taller</div>
              <button
                type="button"
                className={styles.drawerClose}
                onClick={() => setMenuAbierto(false)}
              >
                ×
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.drawerSection}>
                <h3>Operación del taller</h3>
                <button
                  type="button"
                  className={styles.drawerItem}
                  onClick={() =>
                    setAvisoMenu('Catálogo: Aceite y filtros • Pastillas de freno')
                  }
                >
                  Catálogo de servicios
                </button>
                <button
                  type="button"
                  className={styles.drawerItem}
                  onClick={() =>
                    setAvisoMenu('Boxes: 2 boxes activos • Turno 08:00 a 18:00')
                  }
                >
                  Horarios y boxes
                </button>
              </div>

              {avisoMenu && <div className={styles.drawerNotice}>{avisoMenu}</div>}

              <div className={styles.drawerFooter}>
                <div className={styles.drawerMeta}>admin@taller.com · Local</div>
                <button
                  type="button"
                  className={styles.drawerLogout}
                  onClick={handleCerrarSesion}
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mostrarModalRol && (
        <NuevoRolModal
          onClose={() => setMostrarModalRol(false)}
          onCreate={handleCrearRol}
        />
      )}

      {mecanicoSeleccionado && (
        <TareasModal
          mecanico={mecanicoSeleccionado}
          onClose={() => setMecanicoSeleccionadoId(null)}
          onChangeTaskStatus={handleChangeTaskStatus}
          onToggleMechanicStatus={handleToggleMechanicStatus}
        />
      )}
    </div>
  );
}