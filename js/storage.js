/**
 * Persistencia con localStorage.
 * - Auto-guardado del estado actual (debounced)
 * - Historial de snapshots por día
 */

const STORAGE_KEY = 'nutri_calc_state';
const HISTORY_KEY = 'nutri_calc_history';

// ──────────────────────────────────────────────
// Estado actual (auto-guardado)
// ──────────────────────────────────────────────

/** Recoge todos los valores de inputs del formulario */
export function gatherState() {
  const state = {};
  const inputs = document.querySelectorAll('input, select');
  for (const el of inputs) {
    if (el.id) state[el.id] = el.value;
  }
  return state;
}

/** Restaura valores a los inputs del formulario */
export function restoreState(state) {
  if (!state) return;
  for (const [id, value] of Object.entries(state)) {
    const el = document.getElementById(id);
    if (el) el.value = value;
  }
}

/** Guarda estado en localStorage */
export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gatherState()));
  } catch (e) {
    console.warn('No se pudo guardar el estado:', e);
  }
}

/** Carga estado de localStorage */
export function loadState() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.warn('No se pudo cargar el estado:', e);
    return null;
  }
}

/** Borra estado actual */
export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Debounce helper */
export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// ──────────────────────────────────────────────
// Historial de snapshots
// ──────────────────────────────────────────────

/** Lee todos los snapshots */
export function getSnapshots() {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

/** Guarda un snapshot del estado actual */
export function saveSnapshot() {
  const state = gatherState();
  const snapshots = getSnapshots();

  const snapshot = {
    fecha: state.patDate || new Date().toISOString().slice(0, 10),
    paciente: {
      nombre: state.patName || '',
      nhc: state.patNHC || '',
      cama: state.patBed || '',
    },
    state,
    timestamp: Date.now(),
  };

  snapshots.unshift(snapshot); // Más reciente primero

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(snapshots));
  } catch (e) {
    console.warn('No se pudo guardar el snapshot:', e);
  }

  return snapshots;
}

/** Carga un snapshot por índice */
export function loadSnapshot(index) {
  const snapshots = getSnapshots();
  if (index < 0 || index >= snapshots.length) return null;
  return snapshots[index].state;
}

/** Elimina un snapshot por índice */
export function deleteSnapshot(index) {
  const snapshots = getSnapshots();
  if (index < 0 || index >= snapshots.length) return snapshots;
  snapshots.splice(index, 1);

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(snapshots));
  } catch (e) {
    console.warn('No se pudo actualizar el historial:', e);
  }

  return snapshots;
}
