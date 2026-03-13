/**
 * UI para la sección de cálculo de necesidades nutricionales.
 * Genera el DOM dinámicamente e inserta después de #patientSection.
 */

import { ACTIVITY_FACTORS, STRESS_FACTORS, PROTEIN_PRESETS, DEFAULT_KCAL_PER_KG } from './constants.js';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function fmt(val, decimals = 1) {
  if (val === null || val === undefined || isNaN(val) || val === 0) return '—';
  return Number(val).toFixed(decimals);
}

// ──────────────────────────────────────────────
// Build section
// ──────────────────────────────────────────────

/**
 * Construye toda la sección "Cálculo de Necesidades Nutricionales"
 * y la inserta en el DOM después de #patientSection.
 */
export function buildNeedsSection() {
  const section = document.createElement('div');
  section.id = 'needsSection';
  section.className = 'section';

  section.innerHTML = `
    <div class="section-title purple" style="display:flex;justify-content:space-between;align-items:center;">
      <span>Cálculo de Necesidades Nutricionales</span>
      <button type="button" id="btnToggleNeeds" class="collapse-toggle" title="Colapsar/expandir">▼</button>
    </div>
    <div id="needsContent">

      <!-- ── Datos Antropométricos ── -->
      <div class="subsection-title">Datos Antropométricos</div>
      <div class="grid-3">
        <div class="form-row">
          <label for="antSex">Sexo</label>
          <select id="antSex">
            <option value="">—</option>
            <option value="M">Hombre</option>
            <option value="F">Mujer</option>
          </select>
        </div>
        <div class="form-row">
          <label for="antAge">Edad (años)</label>
          <input type="number" id="antAge" min="1" max="120" step="1" placeholder="años">
        </div>
        <div class="form-row">
          <label for="antHeight">Talla (cm)</label>
          <input type="number" id="antHeight" min="50" max="250" step="0.1" placeholder="cm">
        </div>
      </div>
      <div class="grid-3">
        <div class="form-row">
          <label for="antWeight">Peso actual (kg)</label>
          <input type="number" id="antWeight" min="1" max="400" step="0.1" placeholder="kg">
        </div>
        <div class="form-row">
          <label>IMC</label>
          <span id="antBMI" class="computed-value">—</span>
          <span id="antBMICat" class="bmi-badge" style="display:none;"></span>
        </div>
        <div class="form-row">
          <label>Pesos calculados</label>
          <span class="computed-weights">
            Ideal: <strong id="antIdealWeight">—</strong> kg &nbsp;|&nbsp;
            Ajustado: <strong id="antAdjustedWeight">—</strong> kg
          </span>
        </div>
      </div>

      <!-- ── Necesidades Calóricas ── -->
      <div class="subsection-title">Necesidades Calóricas</div>
      <div class="needs-grid">
        <div class="needs-inputs">
          <div class="grid-2">
            <div class="form-row">
              <label for="needsActivityFactor">Factor actividad</label>
              <select id="needsActivityFactor">
                ${ACTIVITY_FACTORS.map(f =>
                  `<option value="${f.value}" ${f.id === 'bedrest' ? 'selected' : ''}>${f.label} (${f.value})</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-row">
              <label for="needsStressFactor">Factor estrés</label>
              <select id="needsStressFactor">
                ${STRESS_FACTORS.map(f =>
                  `<option value="${f.value}" ${f.id === 'none' ? 'selected' : ''}>${f.label} (${f.value})</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="form-row" style="margin-top:8px;">
            <label class="checkbox-label">
              <input type="checkbox" id="needsVentilated">
              Paciente ventilado mecánicamente (Penn State)
            </label>
          </div>

          <div id="ventInputs" class="hidden grid-2" style="margin-top:6px;">
            <div class="form-row">
              <label for="needsTmax">T<sub>máx</sub> (°C)</label>
              <input type="number" id="needsTmax" min="34" max="42" step="0.1" placeholder="°C">
            </div>
            <div class="form-row">
              <label for="needsVe">Ve (L/min)</label>
              <input type="number" id="needsVe" min="0" max="30" step="0.1" placeholder="L/min">
            </div>
          </div>

          <div class="form-row" style="margin-top:8px;">
            <label for="needsKcalPerKg">Factor Kcal/kg/día</label>
            <input type="number" id="needsKcalPerKg" min="10" max="50" step="1" value="${DEFAULT_KCAL_PER_KG}" style="width:70px;">
          </div>
        </div>

        <div class="needs-results">
          <table class="needs-results-table" id="caloricResultsTable">
            <thead>
              <tr>
                <th>Fórmula</th>
                <th>GEB (Kcal)</th>
                <th>GET (Kcal)</th>
                <th>Peso usado</th>
              </tr>
            </thead>
            <tbody id="caloricResultsBody">
              <tr><td colspan="4" style="text-align:center;color:#999;font-style:italic;">Introduce datos antropométricos</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── Necesidades Proteicas ── -->
      <div class="subsection-title">Necesidades Proteicas</div>
      <div class="needs-grid">
        <div class="needs-inputs">
          <div class="grid-2">
            <div class="form-row">
              <label for="needsProtFactor">Factor (g/kg/día)</label>
              <input type="number" id="needsProtFactor" min="0.5" max="3" step="0.1" value="1.3" style="width:70px;">
            </div>
            <div class="form-row">
              <label for="needsPathology">Patología</label>
              <select id="needsPathology">
                <option value="">— Seleccionar —</option>
                ${PROTEIN_PRESETS.map(p =>
                  `<option value="${p.id}">${p.label} (${p.factor} g/kg)</option>`
                ).join('')}
              </select>
            </div>
          </div>
          <div class="form-row" style="margin-top:8px;">
            <label for="needsIcuDay">Día de UCI</label>
            <input type="number" id="needsIcuDay" min="1" max="365" step="1" placeholder="día" style="width:70px;">
          </div>
        </div>

        <div class="needs-results">
          <table class="needs-results-table" id="proteinResultsTable">
            <thead>
              <tr>
                <th>Método</th>
                <th>g/día</th>
                <th>Factor</th>
                <th>Peso usado</th>
              </tr>
            </thead>
            <tbody id="proteinResultsBody">
              <tr><td colspan="4" style="text-align:center;color:#999;font-style:italic;">Introduce datos antropométricos</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── Calorimetría Indirecta ── -->
      <div class="subsection-title">Calorimetría Indirecta</div>
      <div class="grid-2">
        <div class="form-row">
          <label for="needsManualREE">GER medido (Kcal/día)</label>
          <input type="number" id="needsManualREE" min="0" max="10000" step="1" placeholder="Kcal/día">
        </div>
        <div class="form-row">
          <label class="checkbox-label">
            <input type="checkbox" id="needsApplyActivityToREE">
            Aplicar factor de actividad al GER medido
          </label>
        </div>
      </div>

      <!-- ── Aplicar a Objetivos ── -->
      <div class="apply-section">
        <div class="grid-2" style="max-width:600px;margin:0 auto;">
          <div class="form-row">
            <label for="needsSelectedKcalFormula">Usar Kcal de</label>
            <select id="needsSelectedKcalFormula">
              <option value="">— Seleccionar fórmula —</option>
            </select>
          </div>
          <div class="form-row">
            <label for="needsSelectedProtMethod">Usar Prot de</label>
            <select id="needsSelectedProtMethod">
              <option value="">— Seleccionar método —</option>
            </select>
          </div>
        </div>
        <button type="button" id="btnApplyNeeds" class="btn btn-green" style="margin-top:10px;">
          ✓ Aplicar a Objetivos
        </button>
      </div>
    </div>
  `;

  // Insertar después de patientSection
  const patient = document.getElementById('patientSection');
  if (patient) {
    patient.insertAdjacentElement('afterend', section);
  } else {
    // Fallback: insertar antes de objectivesSection
    const obj = document.getElementById('objectivesSection');
    obj?.parentElement?.insertBefore(section, obj);
  }

  // Toggle colapsar/expandir
  document.getElementById('btnToggleNeeds')?.addEventListener('click', toggleNeedsSection);

  // Toggle inputs de ventilación
  document.getElementById('needsVentilated')?.addEventListener('change', (e) => {
    toggleVentilationInputs(e.target.checked);
  });
}


// ──────────────────────────────────────────────
// Actualizaciones
// ──────────────────────────────────────────────

/** Actualiza campos computados de antropometría */
export function updateAnthropometrics({ bmi, idealWeight, adjustedWeight, bmiCategory }) {
  const bmiEl = document.getElementById('antBMI');
  const catEl = document.getElementById('antBMICat');
  const idealEl = document.getElementById('antIdealWeight');
  const adjEl = document.getElementById('antAdjustedWeight');

  if (bmiEl) bmiEl.textContent = bmi != null ? bmi.toFixed(1) : '—';

  if (catEl) {
    if (bmiCategory) {
      catEl.textContent = bmiCategory.label;
      catEl.className = `bmi-badge ${bmiCategory.class}`;
      catEl.style.display = 'inline-block';
    } else {
      catEl.style.display = 'none';
    }
  }

  if (idealEl) idealEl.textContent = idealWeight != null ? idealWeight.toFixed(1) : '—';
  if (adjEl) adjEl.textContent = adjustedWeight != null && bmi >= 30 ? adjustedWeight.toFixed(1) : '—';
}


/** Renderiza tabla comparativa de fórmulas calóricas */
export function updateCaloricResults(results) {
  const tbody = document.getElementById('caloricResultsBody');
  const kcalSelect = document.getElementById('needsSelectedKcalFormula');
  if (!tbody) return;

  // Guardar selección previa
  const prevSelected = kcalSelect?.value || '';

  if (!results || results.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#999;font-style:italic;">Introduce datos antropométricos</td></tr>';
    return;
  }

  let html = '';
  for (const r of results) {
    const cls = !r.applicable ? 'not-applicable' : '';
    const beeStr = r.bee != null ? fmt(r.bee, 0) : '—';
    const teeStr = r.tee != null ? fmt(r.tee, 0) : '—';
    const weightStr = r.weightUsed != null ? `${fmt(r.weightUsed, 1)} kg (${r.weightType})` : r.weightType || '—';
    const noteHtml = r.note ? `<br><small style="color:#999;">${r.note}</small>` : '';

    html += `<tr class="${cls}" data-formula-id="${r.id}">
      <td style="text-align:left;">${r.label}${noteHtml}</td>
      <td>${beeStr}</td>
      <td>${teeStr}</td>
      <td style="font-size:0.8rem;">${weightStr}</td>
    </tr>`;
  }
  tbody.innerHTML = html;

  // Actualizar selector de fórmulas Kcal
  if (kcalSelect) {
    const applicableResults = results.filter(r => r.applicable && r.tee != null);
    kcalSelect.innerHTML = '<option value="">— Seleccionar fórmula —</option>' +
      applicableResults.map(r =>
        `<option value="${r.id}" ${r.id === prevSelected ? 'selected' : ''}>${r.label}: ${fmt(r.tee, 0)} Kcal</option>`
      ).join('');

    // Restaurar selección previa si aún existe
    if (prevSelected && kcalSelect.querySelector(`option[value="${prevSelected}"]`)) {
      kcalSelect.value = prevSelected;
    }
  }

  // Almacenar resultados para "Aplicar a Objetivos"
  tbody._caloricResults = results;
}


/** Renderiza tabla de métodos proteicos */
export function updateProteinResults(results) {
  const tbody = document.getElementById('proteinResultsBody');
  const protSelect = document.getElementById('needsSelectedProtMethod');
  if (!tbody) return;

  const prevSelected = protSelect?.value || '';

  if (!results || results.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#999;font-style:italic;">Introduce datos antropométricos</td></tr>';
    return;
  }

  let html = '';
  for (const r of results) {
    const gramsStr = r.grams != null ? fmt(r.grams, 1) : '—';
    const factorStr = r.factor != null ? r.factor.toFixed(1) : '—';
    const weightStr = r.weightUsed != null ? `${fmt(r.weightUsed, 1)} kg (${r.weightType})` : '—';

    html += `<tr data-method-id="${r.id}">
      <td style="text-align:left;">${r.label}</td>
      <td>${gramsStr}</td>
      <td>${factorStr}</td>
      <td style="font-size:0.8rem;">${weightStr}</td>
    </tr>`;
  }
  tbody.innerHTML = html;

  // Actualizar selector de métodos proteicos
  if (protSelect) {
    const validResults = results.filter(r => r.grams != null);
    protSelect.innerHTML = '<option value="">— Seleccionar método —</option>' +
      validResults.map(r =>
        `<option value="${r.id}" ${r.id === prevSelected ? 'selected' : ''}>${r.label}: ${fmt(r.grams, 1)} g</option>`
      ).join('');

    if (prevSelected && protSelect.querySelector(`option[value="${prevSelected}"]`)) {
      protSelect.value = prevSelected;
    }
  }

  // Almacenar resultados
  tbody._proteinResults = results;
}


/** Muestra/oculta inputs de ventilación mecánica */
export function toggleVentilationInputs(show) {
  const el = document.getElementById('ventInputs');
  if (el) {
    el.classList.toggle('hidden', !show);
  }
}

/** Colapsa/expande la sección de necesidades */
export function toggleNeedsSection() {
  const content = document.getElementById('needsContent');
  const btn = document.getElementById('btnToggleNeeds');
  if (content) {
    const collapsed = content.classList.toggle('hidden');
    if (btn) btn.textContent = collapsed ? '▶' : '▼';
  }
}


/**
 * Lee el valor seleccionado de Kcal para "Aplicar a Objetivos".
 * Devuelve el TEE de la fórmula seleccionada, o null.
 */
export function getSelectedKcal() {
  const select = document.getElementById('needsSelectedKcalFormula');
  const tbody = document.getElementById('caloricResultsBody');
  if (!select || !select.value || !tbody?._caloricResults) return null;

  const result = tbody._caloricResults.find(r => r.id === select.value);
  return result?.tee ?? null;
}

/**
 * Lee el valor seleccionado de proteínas para "Aplicar a Objetivos".
 * Devuelve los gramos del método seleccionado, o null.
 */
export function getSelectedProtein() {
  const select = document.getElementById('needsSelectedProtMethod');
  const tbody = document.getElementById('proteinResultsBody');
  if (!select || !select.value || !tbody?._proteinResults) return null;

  const result = tbody._proteinResults.find(r => r.id === select.value);
  return result?.grams ?? null;
}
