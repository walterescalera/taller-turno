import { MECHANIC_STATUS, TASK_STATUS } from '../constants/tallerCatalog';

const STORAGE_KEY = 'taller_turno_store_v1';

function createInitialState() {
  return {
    mecanicos: [],
    turnosSinAsignar: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      mecanicos: Array.isArray(parsed.mecanicos) ? parsed.mecanicos : [],
      turnosSinAsignar: Array.isArray(parsed.turnosSinAsignar)
        ? parsed.turnosSinAsignar
        : [],
    };
  } catch {
    return createInitialState();
  }
}

function saveState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignorar errores de cuota o modo privado en el prototipo
  }
  return nextState;
}

export function getAdminSnapshot() {
  return loadState();
}

export function resetTallerStore() {
  const initialState = createInitialState();
  return saveState(initialState);
}

export function registrarMecanicoDesdeAuth({ nombre, specialtyId }) {
  const state = loadState();
  const nuevoMecanico = {
    id: `mec-${Date.now()}`,
    nombre,
    specialtyId,
    estado: MECHANIC_STATUS.ACTIVO,
    tareaActual: null,
    completadasHoy: 0,
    pendientes: 0,
  };

  state.mecanicos = [...(state.mecanicos || []), nuevoMecanico];
  return saveState(state);
}

export function asignarTurnoAMecanico(turnoId, mechanicId) {
  const state = loadState();
  const turnos = state.turnosSinAsignar || [];
  const turno = turnos.find((t) => t.id === turnoId);
  if (!turno) {
    return saveState(state);
  }

  state.turnosSinAsignar = turnos.filter((t) => t.id !== turnoId);
  state.mecanicos = (state.mecanicos || []).map((m) => {
    if (m.id !== mechanicId) return m;

    return {
      ...m,
      tareaActual: {
        vehiculo: turno.vehiculo,
        patente: turno.patente,
        servicio: turno.servicio,
        estado: TASK_STATUS.EN_PROCESO,
      },
      pendientes: (m.pendientes || 0) + 1,
    };
  });

  return saveState(state);
}

export function actualizarEstadoTareaMecanico(mechanicId, nuevoEstado) {
  const state = loadState();
  state.mecanicos = (state.mecanicos || []).map((m) => {
    if (m.id !== mechanicId || !m.tareaActual) return m;

    if (nuevoEstado === TASK_STATUS.FINALIZADA) {
      return {
        ...m,
        tareaActual: null,
        completadasHoy: (m.completadasHoy || 0) + 1,
        pendientes: Math.max(0, (m.pendientes || 1) - 1),
      };
    }

    return {
      ...m,
      tareaActual: { ...m.tareaActual, estado: nuevoEstado },
    };
  });

  return saveState(state);
}

export function alternarEstadoMecanico(mechanicId) {
  const state = loadState();
  state.mecanicos = (state.mecanicos || []).map((m) => {
    if (m.id !== mechanicId) return m;
    const siguiente =
      m.estado === MECHANIC_STATUS.ACTIVO
        ? MECHANIC_STATUS.DESCANSO
        : MECHANIC_STATUS.ACTIVO;
    return { ...m, estado: siguiente };
  });

  return saveState(state);
}