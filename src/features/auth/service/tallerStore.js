import { MECHANIC_STATUS, TASK_STATUS } from '../constants/tallerCatalog';
import { MECANICOS_MOCK, TURNOS_SIN_ASIGNAR_MOCK } from './turnosService';

const STORAGE_KEYS = {
  MECANICOS: 'taller_turno_mecanicos',
  TURNOS: 'taller_turno_sin_asignar',
};

// Lee datos de localStorage; si es la primera vez, carga la semilla inicial (mock)
function leerStorage(key, fallbackData) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallbackData));
      return fallbackData;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackData;
  }
}

function guardarStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// 1. Obtener foto actual del taller para el Admin Dashboard
export function getAdminSnapshot() {
  return {
    mecanicos: leerStorage(STORAGE_KEYS.MECANICOS, MECANICOS_MOCK),
    turnosSinAsignar: leerStorage(STORAGE_KEYS.TURNOS, TURNOS_SIN_ASIGNAR_MOCK),
  };
}

// 2. Se llama cuando se registra un mecánico nuevo desde Auth
export function registrarMecanicoDesdeAuth({ nombre, specialtyId }) {
  const mecanicos = leerStorage(STORAGE_KEYS.MECANICOS, MECANICOS_MOCK);
  const nuevoMecanico = {
    id: Date.now(),
    nombre,
    role: 'mecanico',
    specialtyId, // 'aceite_filtros' | 'frenos'
    estado: MECHANIC_STATUS.ACTIVO,
    completadasHoy: 0,
    pendientes: 0,
    tareaActual: null,
  };

  const actualizados = [...mecanicos, nuevoMecanico];
  guardarStorage(STORAGE_KEYS.MECANICOS, actualizados);
  return nuevoMecanico;
}

// 3. Se llama cuando un cliente pide un turno
export function crearTurnoDesdeCliente({ vehiculo, patente, servicio, specialtyId, hora }) {
  const turnos = leerStorage(STORAGE_KEYS.TURNOS, TURNOS_SIN_ASIGNAR_MOCK);
  const nuevoTurno = {
    id: `turno-${Date.now()}`,
    vehiculo,
    patente,
    servicio,
    specialtyId,
    hora: hora || 'A confirmar',
  };

  const actualizados = [nuevoTurno, ...turnos];
  guardarStorage(STORAGE_KEYS.TURNOS, actualizados);
  return nuevoTurno;
}

// 4. Se llama cuando el Admin le asigna un turno pendiente a un mecánico
export function asignarTurnoAMecanico(turnoId, mecanicoId) {
  const turnos = leerStorage(STORAGE_KEYS.TURNOS, TURNOS_SIN_ASIGNAR_MOCK);
  const mecanicos = leerStorage(STORAGE_KEYS.MECANICOS, MECANICOS_MOCK);

  const turno = turnos.find((t) => t.id === turnoId);
  if (!turno) return getAdminSnapshot();

  const turnosActualizados = turnos.filter((t) => t.id !== turnoId);

  const mecanicosActualizados = mecanicos.map((m) => {
    if (m.id !== mecanicoId) return m;
    return {
      ...m,
      pendientes: m.pendientes + 1,
      tareaActual: m.tareaActual ?? {
        id: `task-${Date.now()}`,
        vehiculo: turno.vehiculo,
        patente: turno.patente,
        servicio: turno.servicio,
        estado: TASK_STATUS.PENDIENTE,
      },
    };
  });

  guardarStorage(STORAGE_KEYS.TURNOS, turnosActualizados);
  guardarStorage(STORAGE_KEYS.MECANICOS, mecanicosActualizados);

  return { mecanicos: mecanicosActualizados, turnosSinAsignar: turnosActualizados };
}

// Extra útil para pruebas: volver a los datos iniciales
export function resetTallerStore() {
  guardarStorage(STORAGE_KEYS.MECANICOS, MECANICOS_MOCK);
  guardarStorage(STORAGE_KEYS.TURNOS, TURNOS_SIN_ASIGNAR_MOCK);
  return getAdminSnapshot();
}