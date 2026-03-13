/**
 * Módulo de interfaz de usuario.
 * Construye la tabla principal, renderiza resultados, y gestiona la BD visual.
 */

import { NUTRIENT_KEYS, DECIMALS_BY_KEY, ROW_DEFS, WARNINGS } from './constants.js';
import { enteralDiets, oralSupplements, parenteralDiets } from './database.js';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

/** Formatea un número o retorna '-' */
function fmt(val, decimals = 1) {
  if (val === null || val === undefined || isNaN(val) || val === 0) return '-';
  return Number(val).toFixed(decimals);
}

/** Pone texto en un elemento por ID */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// ──────────────────────────────────────────────
// Tabla principal
// ──────────────────────────────────────────────

export function buildMainTable() {
  const tbody = document.getElementById('tableBody');
  let html = '';

  for (const r of ROW_DEFS) {
    const bgClass = ROW_DEFS.indexOf(r) % 2 === 0 ? 'row-label-gray' : 'row-label-white';
    html += `<tr id="row_${r.id}"><td class="${bgClass}" style="font-size:0.82rem;">${r.label}</td>`;

    if (r.dietType === 'enteral') {
      html += buildDietSelect(r.id, enteralDiets, 'name');
      html += buildDoseInput(r.id);
    } else if (r.dietType === 'oral') {
      html += buildDietSelect(r.id, oralSupplements, 'name');
      html += buildDoseInput(r.id);
    } else if (r.dietType === 'parenteral') {
      html += buildDietSelect(r.id, parenteralDiets, 'code');
      html += buildDoseInput(r.id);
    } else if (r.customInput === 'protG') {
      html += `<td style="font-size:0.8rem;color:#888;text-align:center;">-</td>`;
      html += `<td class="input-cell" style="text-align:center;">
        <span style="font-size:0.75rem;">g proteína:</span><br>
        <input type="number" id="inp_modProt" min="0" step="0.1" style="width:70px;">
      </td>`;
    } else if (r.customInput === 'fibraG') {
      html += `<td class="input-cell" style="text-align:center;">
        <span style="font-size:0.75rem;">g fibra/100ml:</span><br>
        <input type="number" id="inp_modFibra_conc" min="0" step="0.1" style="width:70px;">
      </td>`;
      html += `<td class="input-cell">
        <input type="number" id="inp_modFibra_ml" min="0" placeholder="ml">
      </td>`;
    } else if (r.customInput === 'parCustom') {
      html += `<td style="font-size:0.8rem;color:#888;text-align:center;">Manual</td>`;
      html += `<td style="font-size:0.75rem;text-align:center;">
        HC:<input type="number" id="inp_parC_hc" min="0" step="0.1" style="width:55px;">
        Líp:<input type="number" id="inp_parC_lip" min="0" step="0.1" style="width:55px;">
        N&#x2082;:<input type="number" id="inp_parC_n2" min="0" step="0.1" style="width:55px;">
      </td>`;
    } else if (r.customInput === 'glutamina') {
      html += `<td style="font-size:0.8rem;color:#888;text-align:center;">-</td>`;
      html += `<td class="input-cell" style="text-align:center;">
        <span style="font-size:0.75rem;">g proteína:</span><br>
        <input type="number" id="inp_glut" min="0" step="0.1" style="width:70px;">
      </td>`;
    } else if (r.customInput === 'albumina') {
      html += `<td class="input-cell" style="text-align:center;">
        <span style="font-size:0.75rem;">Conc.(%):</span><br>
        <select id="inp_alb_conc" style="width:70px;">
          <option value="">--</option>
          <option value="0.05">5%</option>
          <option value="0.1">10%</option>
          <option value="0.2">20%</option>
          <option value="0.5">50%</option>
        </select>
      </td>`;
      html += `<td class="input-cell">
        <input type="number" id="inp_alb_ml" min="0" placeholder="ml">
      </td>`;
    } else if (r.customInput === 'glucosado') {
      html += `<td class="input-cell" style="text-align:center;">
        <span style="font-size:0.75rem;">Conc.(%):</span><br>
        <select id="inp_glu_conc" style="width:70px;">
          <option value="">--</option>
          <option value="0.05">5%</option>
          <option value="0.1">10%</option>
          <option value="0.2">20%</option>
          <option value="0.5">50%</option>
        </select>
      </td>`;
      html += `<td class="input-cell">
        <input type="number" id="inp_glu_ml" min="0" placeholder="ml">
      </td>`;
    } else if (r.customInput === 'propofol') {
      html += `<td style="font-size:0.8rem;color:#888;text-align:center;">2%</td>`;
      html += `<td class="input-cell">
        <input type="number" id="inp_propofol_ml" min="0" placeholder="ml">
      </td>`;
    } else if (r.customInput === 'citrato') {
      html += `<td style="font-size:0.8rem;color:#888;text-align:center;">ml/h</td>`;
      html += `<td class="input-cell">
        <input type="number" id="inp_citrato_mlh" min="0" step="0.1" placeholder="ml/h">
      </td>`;
    }

    // Celdas de resultado (una por nutriente)
    for (const k of NUTRIENT_KEYS) {
      html += `<td id="res_${r.id}_${k}" style="color:#555;">-</td>`;
    }
    html += '</tr>';
  }

  // Fila TOTAL
  html += `<tr class="total-row"><td style="font-weight:800;">APORTE TOTAL</td><td></td><td id="totalDose"></td>`;
  for (const k of NUTRIENT_KEYS) html += `<td id="total_${k}" style="font-weight:800;">-</td>`;
  html += '</tr>';

  // Fila OBJETIVO
  html += `<tr class="objective-row"><td>OBJETIVO</td><td></td><td></td>`;
  for (const k of NUTRIENT_KEYS) html += `<td id="obj_${k}">-</td>`;
  html += '</tr>';

  // Fila % OBJETIVO
  html += `<tr class="percent-row"><td>% OBJETIVO</td><td></td><td></td>`;
  for (const k of NUTRIENT_KEYS) html += `<td id="pct_${k}">-</td>`;
  html += '</tr>';

  // Fila BALANCE
  html += `<tr class="balance-row"><td>BALANCE</td><td></td><td></td>`;
  for (const k of NUTRIENT_KEYS) html += `<td id="bal_${k}">-</td>`;
  html += '</tr>';

  tbody.innerHTML = html;
}

function buildDietSelect(rowId, diets, keyField) {
  let html = `<td class="input-cell"><select id="diet_${rowId}"><option value="">-- Seleccionar --</option>`;
  for (const d of diets) {
    html += `<option value="${d[keyField]}">${d[keyField]}</option>`;
  }
  html += '</select></td>';
  return html;
}

function buildDoseInput(rowId) {
  return `<td class="input-cell"><input type="number" id="dose_${rowId}" min="0" placeholder="ml"></td>`;
}

// ──────────────────────────────────────────────
// Actualización de la tabla
// ──────────────────────────────────────────────

export function updateRow(rowId, nutrients) {
  for (const k of NUTRIENT_KEYS) {
    const el = document.getElementById(`res_${rowId}_${k}`);
    if (el) el.textContent = fmt(nutrients[k], DECIMALS_BY_KEY[k]);
  }
}

export function updateTotals(totals, totalDose) {
  for (const k of NUTRIENT_KEYS) {
    setText(`total_${k}`, fmt(totals[k], DECIMALS_BY_KEY[k]));
  }
  document.getElementById('totalDose').textContent = totalDose > 0 ? totalDose.toFixed(0) : '-';
}

export function updateObjectiveRow(objectives) {
  for (const k of NUTRIENT_KEYS) {
    setText(`obj_${k}`, fmt(objectives[k], DECIMALS_BY_KEY[k]));
  }
}

export function updatePercentRow(pct) {
  for (const k of NUTRIENT_KEYS) {
    const el = document.getElementById(`pct_${k}`);
    if (el) el.textContent = pct[k] !== null ? pct[k].toFixed(1) + '%' : '-';
  }
}

export function updateBalanceRow(balance) {
  for (const k of NUTRIENT_KEYS) {
    const el = document.getElementById(`bal_${k}`);
    if (el) el.textContent = balance[k] !== null ? fmt(balance[k], DECIMALS_BY_KEY[k]) : '-';
  }
}

// ──────────────────────────────────────────────
// Objetivos panel
// ──────────────────────────────────────────────

export function updateObjectivesPanel(obj) {
  setText('objN2', fmt(obj.n2, 1));
  setText('objKcalProt', fmt(obj.kcalProt, 0));
  setText('objKcalNoProt', fmt(obj.kcalNoProt, 0));
  setText('objRatio', fmt(obj.ratio, 0));
  setText('pctLip', obj.pctLipFrac >= 0 ? (obj.pctLipFrac * 100).toFixed(0) + '%' : '-');
  setText('objHC_kcal', fmt(obj.hcKcal, 0) + ' Kcal');
  setText('objHC_g', fmt(obj.hcG, 1) + ' g');
  setText('objLip_kcal', fmt(obj.lipKcal, 0) + ' Kcal');
  setText('objLip_g', fmt(obj.lipG, 1) + ' g');
}

// ──────────────────────────────────────────────
// Resumen visual
// ──────────────────────────────────────────────

export function updateSummary(totals, objectives) {
  const container = document.getElementById('summaryContent');
  const metrics = [
    { label: 'Kcal Totales', key: 'kcalTotal', unit: 'Kcal' },
    { label: 'Hidratos de Carbono', key: 'hc', unit: 'g' },
    { label: 'Lípidos', key: 'lip', unit: 'g' },
    { label: 'Proteínas', key: 'prot', unit: 'g' },
    { label: 'Nitrógeno', key: 'n2', unit: 'g' },
    { label: 'Fibra Total', key: 'fibraTotal', unit: 'g' },
  ];

  let html = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">';
  for (const m of metrics) {
    const actual = totals[m.key] || 0;
    const obj = objectives[m.key] || 0;
    const pct = obj > 0 ? (actual / obj * 100) : null;
    const pctClass = pct === null ? '' : pct >= 90 && pct <= 110 ? 'pct-ok' : pct < 90 ? 'pct-under' : 'pct-over';
    const pctColor = pctClass === 'pct-ok' ? '#4CAF50' : pctClass === 'pct-under' ? '#FF9800' : '#f44336';

    html += `<div class="result-item">
      <div class="rl">${m.label}</div>
      <div class="rv">${fmt(actual, 1)} ${m.unit}</div>
      <div style="font-size:0.78rem;color:#888;">Obj: ${fmt(obj, 1)} ${m.unit}</div>`;

    if (pct !== null) {
      html += `<div style="font-size:0.85rem;font-weight:600;color:${pctColor};">${pct.toFixed(1)}%</div>
        <div class="pct-bar"><div class="pct-bar-fill ${pctClass}" style="width:${Math.min(pct, 120)}%;"></div></div>`;
    }
    html += '</div>';
  }
  html += '</div>';
  container.innerHTML = html;
}

// ──────────────────────────────────────────────
// Base de datos visual
// ──────────────────────────────────────────────

export function buildDBTables() {
  // Enteral
  let html = '<table class="db-table"><thead><tr><th>Dieta</th><th>Kcal/ml</th><th>Prot</th><th>HC</th><th>Líp</th><th>Fibra</th><th>% Sol</th><th>PO</th><th>SNG</th></tr></thead><tbody>';
  for (const d of enteralDiets) {
    html += `<tr><td>${d.name}</td><td>${d.kcal}</td><td>${d.prot}</td><td>${d.hc}</td><td>${d.lip}</td><td>${d.fibraTotal}</td><td>${(d.fibraSolPct * 100).toFixed(0)}%</td><td>${d.po ? '\u2713' : ''}</td><td>${d.sng ? '\u2713' : ''}</td></tr>`;
  }
  html += '</tbody></table>';
  document.getElementById('db-enteral').innerHTML = html;

  // Oral
  html = '<table class="db-table"><thead><tr><th>Suplemento</th><th>Kcal/ml</th><th>Prot</th><th>HC</th><th>Líp</th><th>Fibra</th><th>% Sol</th><th>PO</th><th>SNG</th></tr></thead><tbody>';
  for (const d of oralSupplements) {
    html += `<tr><td>${d.name}</td><td>${d.kcal}</td><td>${d.prot}</td><td>${d.hc}</td><td>${d.lip}</td><td>${d.fibraTotal}</td><td>${(d.fibraSolPct * 100).toFixed(0)}%</td><td>${d.po ? '\u2713' : ''}</td><td>${d.sng ? '\u2713' : ''}</td></tr>`;
  }
  html += '</tbody></table>';
  document.getElementById('db-oral').innerHTML = html;

  // Parenteral
  html = '<table class="db-table"><thead><tr><th>Código</th><th>N&#x2082;</th><th>Glucosa</th><th>Lípidos</th><th>Vol</th><th>Kcal NP</th><th>%Glu</th><th>%Líp</th><th>Kcalnp/gN</th></tr></thead><tbody>';
  for (const d of parenteralDiets) {
    html += `<tr><td>${d.code}</td><td>${d.n2}</td><td>${d.glu}</td><td>${d.lip}</td><td>${d.vol}</td><td>${d.kcalnp}</td><td>${d.pctGlu}</td><td>${d.pctLip}</td><td>${d.kcalnpGN}</td></tr>`;
  }
  html += '</tbody></table>';
  document.getElementById('db-parenteral').innerHTML = html;
}

export function setupDBTabs() {
  const buttons = document.querySelectorAll('.tab-bar button[data-db]');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const dbType = btn.dataset.db;
      document.getElementById('db-enteral').classList.toggle('hidden', dbType !== 'enteral');
      document.getElementById('db-oral').classList.toggle('hidden', dbType !== 'oral');
      document.getElementById('db-parenteral').classList.toggle('hidden', dbType !== 'parenteral');
    });
  });
}

// ──────────────────────────────────────────────
// Validación visual
// ──────────────────────────────────────────────

export function validateInput(inputEl, { min, max } = {}) {
  const val = parseFloat(inputEl.value);
  inputEl.classList.remove('input-invalid', 'input-warning');

  // Quitar mensaje previo
  const prev = inputEl.parentElement.querySelector('.validation-msg');
  if (prev) prev.remove();

  if (isNaN(val)) return;

  if (min !== undefined && val < min) {
    inputEl.classList.add('input-invalid');
    const msg = document.createElement('span');
    msg.className = 'validation-msg';
    msg.textContent = `Min: ${min}`;
    inputEl.parentElement.appendChild(msg);
  } else if (max !== undefined && val > max) {
    inputEl.classList.add('input-warning');
    const msg = document.createElement('span');
    msg.className = 'validation-msg';
    msg.style.color = '#ff9800';
    msg.textContent = `Valor elevado`;
    inputEl.parentElement.appendChild(msg);
  }
}

// ──────────────────────────────────────────────
// Historial UI
// ──────────────────────────────────────────────

export function renderHistoryList(snapshots, { onLoad, onDelete }) {
  const listEl = document.getElementById('historyList');
  const emptyEl = document.getElementById('historyEmpty');

  if (!snapshots || snapshots.length === 0) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  let html = '';
  for (let i = 0; i < snapshots.length; i++) {
    const s = snapshots[i];
    html += `<div class="history-item">
      <div>
        <span class="hi-date">${s.fecha || 'Sin fecha'}</span>
        <span class="hi-patient">${s.paciente?.nombre || ''}</span>
      </div>
      <div class="hi-actions">
        <button class="btn btn-sm btn-primary" data-load="${i}">Cargar</button>
        <button class="btn btn-sm btn-danger" data-delete="${i}">Eliminar</button>
      </div>
    </div>`;
  }
  listEl.innerHTML = html;

  // Event delegation
  listEl.querySelectorAll('[data-load]').forEach(btn => {
    btn.addEventListener('click', () => onLoad(parseInt(btn.dataset.load)));
  });
  listEl.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => onDelete(parseInt(btn.dataset.delete)));
  });
}

// ──────────────────────────────────────────────
// Print: mostrar datos paciente como texto
// ──────────────────────────────────────────────

export function updatePrintPatientInfo() {
  const name = document.getElementById('patName')?.value || '';
  const nhc = document.getElementById('patNHC')?.value || '';
  const bed = document.getElementById('patBed')?.value || '';
  const date = document.getElementById('patDate')?.value || '';
  const notes = document.getElementById('patNotes')?.value || '';

  const el = document.getElementById('printPatientInfo');
  if (!el) return;
  el.innerHTML = `
    <strong>Paciente:</strong> ${name || '-'} &nbsp;|&nbsp;
    <strong>NHC:</strong> ${nhc || '-'} &nbsp;|&nbsp;
    <strong>Cama:</strong> ${bed || '-'} &nbsp;|&nbsp;
    <strong>Fecha:</strong> ${date || '-'}
    ${notes ? `<br><strong>Notas:</strong> ${notes}` : ''}
  `;
}
