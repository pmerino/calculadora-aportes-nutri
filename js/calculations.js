/**
 * Lógica de cálculos nutricionales — funciones puras, sin dependencia del DOM.
 *
 * Cada función recibe datos y retorna un objeto con los nutrientes calculados.
 * Esto permite testear los cálculos independientemente de la interfaz.
 */

import {
  KCAL_PER_G_PROTEIN, KCAL_PER_G_HC, KCAL_PER_G_LIPID,
  PROTEIN_TO_N2, GLUTAMINE_N2_RATIO, PROPOFOL_2PCT_LIPID_PER_ML,
  CITRATE_CONCENTRATION, CITRATE_KCAL_PER_G, HOURS_PER_DAY,
  KCAL_PER_G_GLUCOSE_IV, NUTRIENT_KEYS,
} from './constants.js';

/** Crea un objeto de nutrientes con todos los campos a 0 */
export function emptyNutrients() {
  const n = {};
  for (const k of NUTRIENT_KEYS) n[k] = 0;
  return n;
}

/** Retorna true si el objeto tiene algún valor > 0 */
export function hasValues(nutrients) {
  return NUTRIENT_KEYS.some(k => nutrients[k] > 0);
}

// ──────────────────────────────────────────────
// Cálculos de objetivos
// ──────────────────────────────────────────────

/**
 * Calcula objetivos derivados a partir de los objetivos primarios.
 * @param {number} objKcal - Kcal totales objetivo
 * @param {number} objProt - g proteínas objetivo
 * @param {number} pctHC   - % Kcal no proteicas de HC (0-100)
 * @param {number} objFibra - g fibra total objetivo
 */
export function calcObjectives(objKcal, objProt, pctHC, objFibra) {
  const pctHCfrac = (pctHC || 0) / 100;
  const pctLipFrac = 1 - pctHCfrac;

  const n2 = objProt ? objProt / PROTEIN_TO_N2 : 0;
  const kcalProt = objProt ? objProt * KCAL_PER_G_PROTEIN : 0;
  const kcalNoProt = (objKcal && objProt) ? objKcal - kcalProt : 0;
  const ratio = n2 > 0 ? kcalNoProt / n2 : 0;

  const hcKcal = kcalNoProt * pctHCfrac;
  const hcG = hcKcal / KCAL_PER_G_HC;
  const lipKcal = kcalNoProt * pctLipFrac;
  const lipG = lipKcal / KCAL_PER_G_LIPID;

  return {
    objKcal: objKcal || 0,
    objProt: objProt || 0,
    n2,
    kcalProt,
    kcalNoProt,
    ratio,
    pctHCfrac,
    pctLipFrac,
    hcKcal, hcG,
    lipKcal, lipG,
    objFibra: objFibra || 0,
    // Objetivo como objeto nutriente (para comparar con totales)
    asNutrients: {
      kcalTotal: objKcal || 0,
      hc: hcG,
      lip: lipG,
      prot: objProt || 0,
      n2,
      kcalNP: kcalNoProt,
      ratioKcalNP_N2: ratio,
      kcalProt,
      fibraSol: (objFibra || 0) / 2,
      fibraInsol: (objFibra || 0) / 2,
      fibraTotal: objFibra || 0,
    },
  };
}

// ──────────────────────────────────────────────
// Cálculos por fila — dietas enterales y orales
// ──────────────────────────────────────────────

/**
 * Calcula nutrientes para una dieta enteral u oral.
 * BUG FIX: usa diet.fibraSolPct real en vez de 50/50.
 *
 * @param {object} diet - Entrada de enteralDiets u oralSupplements
 * @param {number} dose - Volumen en ml
 * @returns {{ nutrients: object, dose: number }}
 */
export function calcEnteralOralRow(diet, dose) {
  if (!diet || !dose || dose <= 0) return { nutrients: emptyNutrients(), dose: 0 };

  const hc = dose * diet.hc / 100;
  const lip = dose * diet.lip / 100;
  const prot = dose * diet.prot / 100;
  const n2 = prot / PROTEIN_TO_N2;
  const kcalNP = hc * KCAL_PER_G_HC + lip * KCAL_PER_G_LIPID;
  const kcalProt = prot * KCAL_PER_G_PROTEIN;
  const kcalTotal = dose * diet.kcal;

  // FIX: Fibra usando fibraSolPct de la base de datos
  const fibraTotal = dose * diet.fibraTotal / 100;
  const fibraSol = fibraTotal * (diet.fibraSolPct || 0);
  const fibraInsol = fibraTotal * (1 - (diet.fibraSolPct || 0));

  return {
    nutrients: {
      kcalTotal,
      hc, lip, prot, n2,
      kcalNP,
      ratioKcalNP_N2: n2 > 0 ? kcalNP / n2 : 0,
      kcalProt,
      fibraSol, fibraInsol, fibraTotal,
    },
    dose,
  };
}

// ──────────────────────────────────────────────
// Cálculos por fila — nutrición parenteral
// ──────────────────────────────────────────────

/**
 * Calcula nutrientes para una fórmula parenteral estándar.
 * Los datos de la BD son totales por bolsa → se escalan por dosis/volumen.
 */
export function calcParenteralRow(diet, dose) {
  if (!diet || !dose || dose <= 0 || !diet.vol) return { nutrients: emptyNutrients(), dose: 0 };

  const scaleFactor = dose / diet.vol;
  const n2 = diet.n2 * scaleFactor;
  const hc = diet.glu * scaleFactor;
  const lip = diet.lip * scaleFactor;
  const prot = n2 * PROTEIN_TO_N2;
  const kcalNP = hc * KCAL_PER_G_HC + lip * KCAL_PER_G_LIPID;
  const kcalProt = prot * KCAL_PER_G_PROTEIN;
  const kcalTotal = kcalNP + kcalProt;

  return {
    nutrients: {
      kcalTotal, hc, lip, prot, n2,
      kcalNP,
      ratioKcalNP_N2: n2 > 0 ? kcalNP / n2 : 0,
      kcalProt,
      fibraSol: 0, fibraInsol: 0, fibraTotal: 0,
    },
    dose,
  };
}

// ──────────────────────────────────────────────
// Cálculos por fila — módulos y otros
// ──────────────────────────────────────────────

/** Módulo proteico: solo aporta proteínas */
export function calcModuloProteico(gramsProtein) {
  if (!gramsProtein || gramsProtein <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.prot = gramsProtein;
  n.n2 = gramsProtein / PROTEIN_TO_N2;
  n.kcalTotal = gramsProtein * KCAL_PER_G_PROTEIN;
  n.kcalProt = gramsProtein * KCAL_PER_G_PROTEIN;
  return { nutrients: n, dose: 0 };
}

/** Módulo de fibra: concentración (g/100ml) × ml */
export function calcModuloFibra(concPer100ml, ml) {
  if (!concPer100ml || !ml || concPer100ml <= 0 || ml <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.fibraTotal = ml * concPer100ml / 100;
  // Módulo genérico: asumimos 50/50 por defecto (no hay dato específico)
  n.fibraSol = n.fibraTotal / 2;
  n.fibraInsol = n.fibraTotal / 2;
  return { nutrients: n, dose: 0 };
}

/**
 * Parenteral personalizada: entrada manual de HC(g), Lípidos(g), N₂(g).
 * BUG FIX: incluye Kcal proteicas en el total siempre.
 */
export function calcParenteralCustom(hcG, lipG, n2G) {
  const hc = hcG || 0;
  const lip = lipG || 0;
  const n2 = n2G || 0;
  if (hc === 0 && lip === 0 && n2 === 0) return { nutrients: emptyNutrients(), dose: 0 };

  const prot = n2 * PROTEIN_TO_N2;
  const kcalNP = hc * KCAL_PER_G_HC + lip * KCAL_PER_G_LIPID;
  const kcalProt = prot * KCAL_PER_G_PROTEIN;
  // FIX: Kcal totales = NP + proteicas (antes podía fallar con solo N₂)
  const kcalTotal = kcalNP + kcalProt;

  return {
    nutrients: {
      kcalTotal, hc, lip, prot, n2,
      kcalNP,
      ratioKcalNP_N2: n2 > 0 ? kcalNP / n2 : 0,
      kcalProt,
      fibraSol: 0, fibraInsol: 0, fibraTotal: 0,
    },
    dose: 0,
  };
}

/**
 * Glutamina: aporta proteínas con ratio N₂ específico.
 * Usa GLUTAMINE_N2_RATIO (42/217) para dipéptido alanil-glutamina.
 */
export function calcGlutamina(gramsProtein) {
  if (!gramsProtein || gramsProtein <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.prot = gramsProtein;
  n.n2 = gramsProtein * GLUTAMINE_N2_RATIO;
  n.kcalTotal = gramsProtein * KCAL_PER_G_PROTEIN;
  n.kcalProt = gramsProtein * KCAL_PER_G_PROTEIN;
  // Kcalnp = 0 para glutamina (solo aporta proteínas)
  return { nutrients: n, dose: 0 };
}

/** Albúmina: concentración (fracción 0-1) × ml → g proteína */
export function calcAlbumina(concFraction, ml) {
  if (!concFraction || !ml || ml <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  const prot = concFraction * ml;
  n.prot = prot;
  n.n2 = prot / PROTEIN_TO_N2;
  n.kcalTotal = prot * KCAL_PER_G_PROTEIN;
  n.kcalProt = prot * KCAL_PER_G_PROTEIN;
  return { nutrients: n, dose: ml };
}

/** Suero glucosado: concentración (fracción 0-1) × ml → g glucosa */
export function calcGlucosado(concFraction, ml) {
  if (!concFraction || !ml || ml <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.hc = concFraction * ml;
  n.kcalTotal = n.hc * KCAL_PER_G_GLUCOSE_IV;
  n.kcalNP = n.kcalTotal;
  return { nutrients: n, dose: ml };
}

/**
 * Propofol 2%: emulsión lipídica.
 * 0.1 g lípido por ml (vehículo intralipid 10%).
 */
export function calcPropofol(ml) {
  if (!ml || ml <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.lip = ml * PROPOFOL_2PCT_LIPID_PER_ML;
  n.kcalTotal = n.lip * KCAL_PER_G_LIPID;
  n.kcalNP = n.kcalTotal;
  return { nutrients: n, dose: ml };
}

/**
 * Citrato sódico: infusión continua (ml/h).
 * Cálculo documentado:
 *   ml/h × 24h/día × 0.04 g citrato/ml × 2.19 Kcal/g citrato = Kcal/día
 */
export function calcCitrato(mlPerHour) {
  if (!mlPerHour || mlPerHour <= 0) return { nutrients: emptyNutrients(), dose: 0 };
  const n = emptyNutrients();
  n.kcalTotal = mlPerHour * HOURS_PER_DAY * CITRATE_CONCENTRATION * CITRATE_KCAL_PER_G;
  return { nutrients: n, dose: 0 };
}

// ──────────────────────────────────────────────
// Agregación
// ──────────────────────────────────────────────

/** Suma nutrientes de múltiples filas */
export function calcTotals(rows) {
  const totals = emptyNutrients();
  let totalDose = 0;

  for (const row of rows) {
    if (!row) continue;
    for (const k of NUTRIENT_KEYS) {
      if (k === 'ratioKcalNP_N2') continue; // Se recalcula al final
      totals[k] += row.nutrients[k] || 0;
    }
    totalDose += row.dose || 0;
  }

  // Recalcular ratio con los totales
  totals.kcalNP = totals.hc * KCAL_PER_G_HC + totals.lip * KCAL_PER_G_LIPID;
  totals.ratioKcalNP_N2 = totals.n2 > 0 ? totals.kcalNP / totals.n2 : 0;

  return { totals, totalDose };
}

/** Calcula % de cumplimiento y balance respecto al objetivo */
export function calcBalance(totals, objectives) {
  const pct = {};
  const balance = {};

  for (const k of NUTRIENT_KEYS) {
    const obj = objectives[k] || 0;
    pct[k] = obj > 0 ? (totals[k] / obj) * 100 : null;
    balance[k] = obj > 0 ? totals[k] - obj : null;
  }

  return { pct, balance };
}
