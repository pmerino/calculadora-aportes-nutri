/**
 * Cálculo de necesidades nutricionales — funciones puras (sin DOM).
 *
 * Fórmulas calóricas: Harris-Benedict 1919, Mifflin-St Jeor, Penn State 2003b/2010, peso-based.
 * Fórmulas proteicas: g/kg/día, por patología, ESPEN 2019, obesidad.
 * Antropometría: IMC, peso ideal (Devine), peso ajustado.
 */

import {
  DEVINE_MALE_BASE, DEVINE_FEMALE_BASE, DEVINE_PER_INCH,
  CM_PER_INCH, INCHES_BASELINE, ADJUSTED_WEIGHT_FACTOR,
  BMI_CATEGORIES,
  HB_MALE, HB_FEMALE,
  MSJ, MSJ_MALE_OFFSET, MSJ_FEMALE_OFFSET,
  PENN_2003B, PENN_2010,
  DEFAULT_KCAL_PER_KG,
  OBESITY_KCAL_PER_KG_30_50, OBESITY_KCAL_PER_KG_OVER_50,
  PROTEIN_PRESETS, ESPEN_PROGRESSIVE,
  PROTEIN_OBESITY_30_40_FACTOR, PROTEIN_OBESITY_OVER_40_FACTOR,
} from './constants.js';


// ═══════════════════════════════════════════════════════
// ANTROPOMETRÍA
// ═══════════════════════════════════════════════════════

/** IMC = peso(kg) / talla(m)² */
export function calcBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/**
 * Peso ideal — Fórmula de Devine (1974).
 * Hombre: 50 + 2.3 × (pulgadas − 60)
 * Mujer:  45.5 + 2.3 × (pulgadas − 60)
 * Si talla < 152.4 cm (60″), se usa la talla directamente (edge case).
 */
export function calcIdealWeight(sex, heightCm) {
  if (!sex || !heightCm || heightCm <= 0) return null;
  const inches = heightCm / CM_PER_INCH;
  const base = sex === 'M' ? DEVINE_MALE_BASE : DEVINE_FEMALE_BASE;

  if (inches <= INCHES_BASELINE) {
    // Para tallas ≤ 5 pies, clamp al valor base
    return base;
  }
  return base + DEVINE_PER_INCH * (inches - INCHES_BASELINE);
}

/**
 * Peso ajustado para obesidad.
 * Ajustado = ideal + factor × (actual − ideal)
 * Factor habitual: 0.25
 */
export function calcAdjustedWeight(actualWeight, idealWeight, factor = ADJUSTED_WEIGHT_FACTOR) {
  if (!actualWeight || !idealWeight) return null;
  return idealWeight + factor * (actualWeight - idealWeight);
}

/** Categoría IMC → { label, class } */
export function getBMICategory(bmi) {
  if (bmi == null) return null;
  for (const cat of BMI_CATEGORIES) {
    if (bmi < cat.max) return { label: cat.label, class: cat.class };
  }
  return BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

/**
 * Selecciona el peso apropiado según IMC.
 * IMC < 30: peso actual
 * IMC 30-50: peso ajustado
 * IMC > 50: peso ideal
 */
export function selectWeight(bmi, actualWeight, idealWeight, adjustedWeight) {
  if (bmi == null) return { weight: actualWeight, type: 'actual', label: 'Actual' };
  if (bmi >= 50) return { weight: idealWeight, type: 'ideal', label: 'Ideal' };
  if (bmi >= 30) return { weight: adjustedWeight, type: 'adjusted', label: 'Ajustado' };
  return { weight: actualWeight, type: 'actual', label: 'Actual' };
}


// ═══════════════════════════════════════════════════════
// FÓRMULAS CALÓRICAS
// ═══════════════════════════════════════════════════════

/**
 * Harris-Benedict (1919) — Gasto Energético Basal (GEB/BEE).
 * Hombre: 66.47 + 13.75×peso + 5.003×talla − 6.755×edad
 * Mujer:  655.1 + 9.563×peso + 1.850×talla − 4.676×edad
 */
export function calcHarrisBenedict(sex, weightKg, heightCm, age) {
  if (!sex || !weightKg || !heightCm || !age) return null;
  const c = sex === 'M' ? HB_MALE : HB_FEMALE;
  return c.base + c.w * weightKg + c.h * heightCm - c.a * age;
}

/**
 * Mifflin-St Jeor — GEB.
 * (10×peso) + (6.25×talla) − (5×edad) + offset
 * Offset: +5 hombre, −161 mujer
 */
export function calcMifflinStJeor(sex, weightKg, heightCm, age) {
  if (!sex || !weightKg || !heightCm || !age) return null;
  const offset = sex === 'M' ? MSJ_MALE_OFFSET : MSJ_FEMALE_OFFSET;
  return MSJ.w * weightKg + MSJ.h * heightCm - MSJ.a * age + offset;
}

/**
 * Penn State 2003b — para pacientes ventilados mecánicamente.
 * GET = HB×0.85 + Tmax×175 + Ve×33 − 6433
 * NO se aplican factores de actividad/estrés adicionales.
 */
export function calcPennState2003b(hbBEE, tmax, ve) {
  if (hbBEE == null || tmax == null || ve == null) return null;
  return PENN_2003B.beeFactor * hbBEE + PENN_2003B.tFactor * tmax + PENN_2003B.veFactor * ve - PENN_2003B.constant;
}

/**
 * Penn State Modificada 2010 — para ventilados con IMC > 30.
 * GET = MSJ×0.71 + Tmax×85 + Ve×64 − 3085
 * NO se aplican factores de actividad/estrés adicionales.
 */
export function calcPennState2010(msjBEE, tmax, ve) {
  if (msjBEE == null || tmax == null || ve == null) return null;
  return PENN_2010.beeFactor * msjBEE + PENN_2010.tFactor * tmax + PENN_2010.veFactor * ve - PENN_2010.constant;
}

/**
 * Cálculo basado en peso simple: peso × factor Kcal/kg/día.
 */
export function calcWeightBased(weightKg, factor = DEFAULT_KCAL_PER_KG) {
  if (!weightKg || !factor) return null;
  return weightKg * factor;
}

/**
 * Aplica factores de actividad y estrés a un GEB.
 * GET = GEB × FA × FE
 */
export function applyFactors(bee, activityFactor, stressFactor) {
  if (bee == null) return null;
  return bee * (activityFactor || 1) * (stressFactor || 1);
}


/**
 * Calcula TODAS las fórmulas calóricas y devuelve un array comparativo.
 * Cada entrada: { id, label, bee, tee, applicable, weightUsed, weightType }
 *
 * @param {Object} p - Parámetros
 * @param {string} p.sex - 'M' o 'F'
 * @param {number} p.weight - Peso actual (kg)
 * @param {number} p.height - Talla (cm)
 * @param {number} p.age - Edad (años)
 * @param {number} p.activityFactor
 * @param {number} p.stressFactor
 * @param {number|null} p.tmax - Temperatura máxima (°C), null si no ventilado
 * @param {number|null} p.ve - Ventilación minuto (L/min), null si no ventilado
 * @param {number} p.bmi
 * @param {number} p.idealWeight
 * @param {number} p.adjustedWeight
 * @param {number|null} p.manualREE - Calorimetría indirecta (Kcal/día)
 * @param {number} p.kcalPerKgFactor - Factor Kcal/kg/día para peso-based
 * @param {boolean} p.applyActivityToREE - Aplicar FA a calorimetría indirecta
 */
export function calcAllCaloricFormulas(p) {
  const results = [];
  const sel = selectWeight(p.bmi, p.weight, p.idealWeight, p.adjustedWeight);
  const hasVentData = p.tmax != null && p.ve != null && !isNaN(p.tmax) && !isNaN(p.ve);

  // 1. Harris-Benedict
  const hbBee = calcHarrisBenedict(p.sex, p.weight, p.height, p.age);
  results.push({
    id: 'harris-benedict',
    label: 'Harris-Benedict',
    bee: hbBee,
    tee: applyFactors(hbBee, p.activityFactor, p.stressFactor),
    applicable: hbBee != null,
    weightUsed: p.weight,
    weightType: 'Actual',
  });

  // 2. Mifflin-St Jeor
  const msjBee = calcMifflinStJeor(p.sex, p.weight, p.height, p.age);
  results.push({
    id: 'mifflin',
    label: 'Mifflin-St Jeor',
    bee: msjBee,
    tee: applyFactors(msjBee, p.activityFactor, p.stressFactor),
    applicable: msjBee != null,
    weightUsed: p.weight,
    weightType: 'Actual',
  });

  // 3. Penn State 2003b (ventilados)
  const ps2003 = hasVentData ? calcPennState2003b(hbBee, p.tmax, p.ve) : null;
  results.push({
    id: 'penn-state-2003',
    label: 'Penn State 2003b',
    bee: null, // Penn State ya calcula el GET directamente
    tee: ps2003,
    applicable: hasVentData && ps2003 != null,
    weightUsed: p.weight,
    weightType: 'Actual',
    note: !hasVentData ? 'Requiere datos de ventilación' : null,
  });

  // 4. Penn State 2010 (ventilados + IMC > 30)
  const ps2010Applicable = hasVentData && p.bmi != null && p.bmi >= 30;
  const ps2010 = ps2010Applicable ? calcPennState2010(msjBee, p.tmax, p.ve) : null;
  results.push({
    id: 'penn-state-2010',
    label: 'Penn State 2010 (IMC>30)',
    bee: null,
    tee: ps2010,
    applicable: ps2010Applicable && ps2010 != null,
    weightUsed: p.weight,
    weightType: 'Actual',
    note: !hasVentData ? 'Requiere datos de ventilación'
        : (p.bmi != null && p.bmi < 30) ? 'Solo para IMC ≥ 30'
        : null,
  });

  // 5. Peso-based estándar
  const wbWeight = sel.weight;
  const wbKcal = calcWeightBased(wbWeight, p.kcalPerKgFactor || DEFAULT_KCAL_PER_KG);
  results.push({
    id: 'weight-based',
    label: `Peso × ${p.kcalPerKgFactor || DEFAULT_KCAL_PER_KG} Kcal/kg`,
    bee: null,
    tee: wbKcal,
    applicable: wbKcal != null,
    weightUsed: wbWeight,
    weightType: sel.label,
  });

  // 6. Peso-based para obesidad IMC 30-50
  if (p.bmi != null && p.bmi >= 30 && p.bmi < 50) {
    const obWeight = p.adjustedWeight || wbWeight;
    results.push({
      id: 'weight-obesity-30-50',
      label: `Obesidad (IMC 30-50): ${OBESITY_KCAL_PER_KG_30_50} Kcal/kg ajust.`,
      bee: null,
      tee: calcWeightBased(obWeight, OBESITY_KCAL_PER_KG_30_50),
      applicable: true,
      weightUsed: obWeight,
      weightType: 'Ajustado',
    });
  }

  // 7. Peso-based para obesidad IMC > 50
  if (p.bmi != null && p.bmi >= 50) {
    const obWeight = p.idealWeight || wbWeight;
    results.push({
      id: 'weight-obesity-over50',
      label: `Superobesidad (IMC>50): ${OBESITY_KCAL_PER_KG_OVER_50} Kcal/kg ideal`,
      bee: null,
      tee: calcWeightBased(obWeight, OBESITY_KCAL_PER_KG_OVER_50),
      applicable: true,
      weightUsed: obWeight,
      weightType: 'Ideal',
    });
  }

  // 8. Calorimetría indirecta (manual)
  if (p.manualREE != null && !isNaN(p.manualREE) && p.manualREE > 0) {
    const reeTee = p.applyActivityToREE
      ? p.manualREE * (p.activityFactor || 1)
      : p.manualREE;
    results.push({
      id: 'indirect-calorimetry',
      label: 'Calorimetría indirecta',
      bee: p.manualREE,
      tee: reeTee,
      applicable: true,
      weightUsed: null,
      weightType: 'Medido',
    });
  }

  return results;
}


// ═══════════════════════════════════════════════════════
// FÓRMULAS PROTEICAS
// ═══════════════════════════════════════════════════════

/** Cálculo simple: peso × factor g/kg/día */
export function calcProteinNeeds(weightKg, factor) {
  if (!weightKg || !factor) return null;
  return weightKg * factor;
}

/**
 * Calcula TODOS los métodos proteicos y devuelve array comparativo.
 * Cada entrada: { id, label, grams, factor, weightUsed, weightType }
 */
export function calcAllProteinMethods(p) {
  const results = [];
  const sel = selectWeight(p.bmi, p.weight, p.idealWeight, p.adjustedWeight);

  // 1. g/kg/día configurable
  const customG = calcProteinNeeds(sel.weight, p.customFactor || 1.3);
  results.push({
    id: 'custom',
    label: `${p.customFactor || 1.3} g/kg/día`,
    grams: customG,
    factor: p.customFactor || 1.3,
    weightUsed: sel.weight,
    weightType: sel.label,
  });

  // 2. Patología seleccionada
  if (p.selectedPathology) {
    const preset = PROTEIN_PRESETS.find(pp => pp.id === p.selectedPathology);
    if (preset) {
      results.push({
        id: `pathology-${preset.id}`,
        label: preset.label,
        grams: calcProteinNeeds(sel.weight, preset.factor),
        factor: preset.factor,
        weightUsed: sel.weight,
        weightType: sel.label,
      });
    }
  }

  // 3. ESPEN 2019 progresivo
  if (p.icuDay != null && p.icuDay > 0) {
    const espen = ESPEN_PROGRESSIVE.find(e => p.icuDay <= e.maxDay) || ESPEN_PROGRESSIVE[ESPEN_PROGRESSIVE.length - 1];
    results.push({
      id: 'espen',
      label: `ESPEN 2019 (${espen.label})`,
      grams: calcProteinNeeds(sel.weight, espen.factor),
      factor: espen.factor,
      weightUsed: sel.weight,
      weightType: sel.label,
    });
  }

  // 4. Obesidad IMC 30-40
  if (p.bmi != null && p.bmi >= 30 && p.bmi < 40 && p.idealWeight) {
    results.push({
      id: 'obesity-30-40',
      label: 'Obesidad (IMC 30-40)',
      grams: calcProteinNeeds(p.idealWeight, PROTEIN_OBESITY_30_40_FACTOR),
      factor: PROTEIN_OBESITY_30_40_FACTOR,
      weightUsed: p.idealWeight,
      weightType: 'Ideal',
    });
  }

  // 5. Obesidad IMC > 40
  if (p.bmi != null && p.bmi >= 40 && p.idealWeight) {
    results.push({
      id: 'obesity-over40',
      label: 'Obesidad (IMC >40)',
      grams: calcProteinNeeds(p.idealWeight, PROTEIN_OBESITY_OVER_40_FACTOR),
      factor: PROTEIN_OBESITY_OVER_40_FACTOR,
      weightUsed: p.idealWeight,
      weightType: 'Ideal',
    });
  }

  return results;
}
