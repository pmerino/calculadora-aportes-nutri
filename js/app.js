/**
 * Entry point: conecta cálculos, UI, y persistencia.
 */

import { ROW_DEFS } from './constants.js';
import { enteralDiets, oralSupplements, parenteralDiets } from './database.js';
import {
  calcObjectives, calcEnteralOralRow, calcParenteralRow,
  calcModuloProteico, calcModuloFibra, calcParenteralCustom,
  calcGlutamina, calcAlbumina, calcGlucosado, calcPropofol,
  calcCitrato, calcTotals, calcBalance,
} from './calculations.js';
import {
  buildMainTable, updateRow, updateTotals, updateObjectiveRow,
  updatePercentRow, updateBalanceRow, updateObjectivesPanel,
  updateSummary, buildDBTables, setupDBTabs, validateInput,
  renderHistoryList, updatePrintPatientInfo,
} from './ui.js';
import {
  saveState, loadState, clearState, debounce,
  saveSnapshot, getSnapshots, loadSnapshot, deleteSnapshot,
  gatherState, restoreState,
} from './storage.js';

// ──────────────────────────────────────────────
// Helpers para leer inputs
// ──────────────────────────────────────────────

function numVal(id) {
  const el = document.getElementById(id);
  return el ? parseFloat(el.value) : NaN;
}

function strVal(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

// ──────────────────────────────────────────────
// Función principal de recálculo
// ──────────────────────────────────────────────

function recalc() {
  // 1. Calcular objetivos
  const obj = calcObjectives(
    numVal('objKcal'),
    numVal('objProt'),
    numVal('pctHC'),
    numVal('objFibra'),
  );
  updateObjectivesPanel(obj);

  // 2. Calcular cada fila
  const rows = [];

  for (const r of ROW_DEFS) {
    let result = null;

    if (r.dietType === 'enteral') {
      const dietName = strVal(`diet_${r.id}`);
      const dose = numVal(`dose_${r.id}`);
      const diet = enteralDiets.find(d => d.name === dietName);
      result = calcEnteralOralRow(diet, dose);

    } else if (r.dietType === 'oral') {
      const dietName = strVal(`diet_${r.id}`);
      const dose = numVal(`dose_${r.id}`);
      const diet = oralSupplements.find(d => d.name === dietName);
      result = calcEnteralOralRow(diet, dose);

    } else if (r.dietType === 'parenteral') {
      const code = strVal(`diet_${r.id}`);
      const dose = numVal(`dose_${r.id}`);
      const diet = parenteralDiets.find(d => d.code === code);
      result = calcParenteralRow(diet, dose);

    } else if (r.customInput === 'protG') {
      result = calcModuloProteico(numVal('inp_modProt'));

    } else if (r.customInput === 'fibraG') {
      result = calcModuloFibra(numVal('inp_modFibra_conc'), numVal('inp_modFibra_ml'));

    } else if (r.customInput === 'parCustom') {
      result = calcParenteralCustom(
        numVal('inp_parC_hc'), numVal('inp_parC_lip'), numVal('inp_parC_n2')
      );

    } else if (r.customInput === 'glutamina') {
      result = calcGlutamina(numVal('inp_glut'));

    } else if (r.customInput === 'albumina') {
      const conc = parseFloat(strVal('inp_alb_conc') || '');
      result = calcAlbumina(conc, numVal('inp_alb_ml'));

    } else if (r.customInput === 'glucosado') {
      const conc = parseFloat(strVal('inp_glu_conc') || '');
      result = calcGlucosado(conc, numVal('inp_glu_ml'));

    } else if (r.customInput === 'propofol') {
      result = calcPropofol(numVal('inp_propofol_ml'));

    } else if (r.customInput === 'citrato') {
      result = calcCitrato(numVal('inp_citrato_mlh'));
    }

    rows.push(result);
    if (result) updateRow(r.id, result.nutrients);
  }

  // 3. Totales
  const { totals, totalDose } = calcTotals(rows.filter(Boolean));
  updateTotals(totals, totalDose);

  // 4. Objetivo, %, balance
  updateObjectiveRow(obj.asNutrients);
  const { pct, balance } = calcBalance(totals, obj.asNutrients);
  updatePercentRow(pct);
  updateBalanceRow(balance);

  // 5. Resumen visual
  updateSummary(totals, obj.asNutrients);

  // 6. Info paciente para impresión
  updatePrintPatientInfo();

  // 7. Auto-guardar (debounced, se hace desde el listener)
}

// ──────────────────────────────────────────────
// Validación en inputs de objetivos
// ──────────────────────────────────────────────

function setupValidation() {
  const objKcal = document.getElementById('objKcal');
  const objProt = document.getElementById('objProt');
  const pctHC = document.getElementById('pctHC');

  if (objKcal) objKcal.addEventListener('input', () => validateInput(objKcal, { min: 0, max: 5000 }));
  if (objProt) objProt.addEventListener('input', () => validateInput(objProt, { min: 0, max: 300 }));
  if (pctHC) pctHC.addEventListener('input', () => validateInput(pctHC, { min: 0, max: 100 }));

  // Validar dosis negativas en la tabla
  for (const r of ROW_DEFS) {
    const doseEl = document.getElementById(`dose_${r.id}`);
    if (doseEl) {
      doseEl.addEventListener('input', () => validateInput(doseEl, { min: 0 }));
    }
  }
}

// ──────────────────────────────────────────────
// Event wiring
// ──────────────────────────────────────────────

function setupEventListeners() {
  const debouncedSave = debounce(saveState, 500);

  // Cualquier cambio en un input/select → recalcular + guardar
  document.addEventListener('input', () => {
    recalc();
    debouncedSave();
  });
  document.addEventListener('change', () => {
    recalc();
    debouncedSave();
  });

  // Botón imprimir
  document.getElementById('btnPrint')?.addEventListener('click', () => {
    updatePrintPatientInfo();
    window.print();
  });

  // Botón guardar snapshot
  document.getElementById('btnSaveSnapshot')?.addEventListener('click', () => {
    const snapshots = saveSnapshot();
    refreshHistory(snapshots);
    alert('Snapshot guardado correctamente.');
  });

  // Botón toggle historial
  document.getElementById('btnToggleHistory')?.addEventListener('click', () => {
    const panel = document.getElementById('historyPanel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      refreshHistory(getSnapshots());
    }
  });

  // Botón limpiar todo
  document.getElementById('btnClearAll')?.addEventListener('click', () => {
    if (!confirm('Se borrarán todos los campos. ¿Continuar?')) return;
    const inputs = document.querySelectorAll('input, select');
    for (const el of inputs) {
      if (el.type === 'date') {
        el.value = new Date().toISOString().slice(0, 10);
      } else if (el.tagName === 'SELECT') {
        el.selectedIndex = 0;
      } else if (el.id === 'pctHC') {
        el.value = '50';
      } else {
        el.value = '';
      }
    }
    clearState();
    recalc();
  });
}

function refreshHistory(snapshots) {
  renderHistoryList(snapshots, {
    onLoad: (index) => {
      const state = loadSnapshot(index);
      if (state) {
        restoreState(state);
        recalc();
        saveState();
      }
    },
    onDelete: (index) => {
      if (!confirm('¿Eliminar este snapshot?')) return;
      const updated = deleteSnapshot(index);
      refreshHistory(updated);
    },
  });
}

// ──────────────────────────────────────────────
// Inicialización
// ──────────────────────────────────────────────

function init() {
  // Construir UI
  buildMainTable();
  buildDBTables();
  setupDBTabs();

  // Fecha por defecto = hoy
  const dateEl = document.getElementById('patDate');
  if (dateEl && !dateEl.value) {
    dateEl.value = new Date().toISOString().slice(0, 10);
  }

  // Restaurar estado guardado
  const savedState = loadState();
  if (savedState) {
    restoreState(savedState);
  }

  // Configurar eventos
  setupEventListeners();
  setupValidation();

  // Cálculo inicial
  recalc();
}

init();
