/**
 * Constantes para cálculos nutricionales.
 * Extraídas de la lógica original para eliminar "números mágicos".
 */

// Factores calóricos (Kcal por gramo)
export const KCAL_PER_G_PROTEIN = 4;
export const KCAL_PER_G_HC = 4;
export const KCAL_PER_G_LIPID = 9;

// Factor de conversión proteína ↔ nitrógeno
export const PROTEIN_TO_N2 = 6.25;

// Glutamina: ratio N₂ basado en peso molecular (PM glutamina=146, contiene 2 N=28)
// Pero el dato original usa 42/217 — posiblemente ajustado para dipéptido alanil-glutamina
// (PM=217, contiene 3 N=42)
export const GLUTAMINE_N2_RATIO = 42 / 217;

// Propofol 2%: emulsión lipídica al 10% → 0.1 g lípido por ml
export const PROPOFOL_2PCT_LIPID_PER_ML = 0.1;

// Citrato sódico: factor calórico
// Cálculo: ml/h × 24h × concentración (0.04 g/ml) × 2.19 Kcal/g
export const CITRATE_CONCENTRATION = 0.04;  // g/ml (citrato sódico 4%)
export const CITRATE_KCAL_PER_G = 2.19;
export const HOURS_PER_DAY = 24;

// Glucosa IV: 4 Kcal/g (igual que HC oral)
export const KCAL_PER_G_GLUCOSE_IV = 4;

// Claves de nutrientes — orden canónico para tablas y cálculos
export const NUTRIENT_KEYS = [
  'kcalTotal',      // 0  - Kcal totales
  'hc',             // 1  - Hidratos de carbono (g)
  'lip',            // 2  - Lípidos (g)
  'prot',           // 3  - Proteínas (g)
  'n2',             // 4  - Nitrógeno (g)
  'kcalNP',         // 5  - Kcal no proteicas
  'ratioKcalNP_N2', // 6  - Relación Kcalnp/gN₂
  'kcalProt',       // 7  - Kcal proteicas
  'fibraSol',       // 8  - Fibra soluble (g)
  'fibraInsol',     // 9  - Fibra insoluble (g)
  'fibraTotal',     // 10 - Fibra total (g)
];

// Decimales por campo para visualización
export const DECIMALS_BY_KEY = {
  kcalTotal: 1,
  hc: 1,
  lip: 1,
  prot: 1,
  n2: 1,
  kcalNP: 0,
  ratioKcalNP_N2: 0,
  kcalProt: 0,
  fibraSol: 1,
  fibraInsol: 1,
  fibraTotal: 1,
};

// Encabezados de columnas de la tabla
export const COLUMN_HEADERS = [
  'Kcal TOT', 'HC (g)', 'Lípidos (g)', 'Proteínas (g)', 'N₂ (g)',
  'Kcalnp', 'Kcalnp/gN₂', 'Kcal prot',
  'Fibra sol (g)', 'Fibra insol (g)', 'Fibra total (g)',
];

// Límites de validación (advertencias, no bloqueos)
export const WARNINGS = {
  kcalTotal: { max: 5000, label: 'Kcal totales muy elevadas' },
  prot: { max: 300, label: 'Proteínas muy elevadas' },
  dose: { min: 0, label: 'La dosis no puede ser negativa' },
  pctHC: { min: 0, max: 100, label: '% HC debe estar entre 0 y 100' },
};

// Definición de filas de la tabla principal
export const ROW_DEFS = [
  { id: 'enteral',    label: 'ENTERAL',                   dietType: 'enteral',    hasDose: true },
  { id: 'modProt',    label: 'MÓDULO PROTEICO',           dietType: 'none',       customInput: 'protG' },
  { id: 'modFibra',   label: 'MÓDULO DE FIBRA',           dietType: 'none',       customInput: 'fibraG' },
  { id: 'oral',       label: 'SUPLEM. ORAL',              dietType: 'oral',       hasDose: true },
  { id: 'parenteral', label: 'PARENTERAL',                dietType: 'parenteral', hasDose: true },
  { id: 'parCustom',  label: 'PARENTERAL PERSONALIZADA',  dietType: 'none',       customInput: 'parCustom' },
  { id: 'glutamina',  label: 'GLUTAMINA',                 dietType: 'none',       customInput: 'glutamina' },
  { id: 'albumina',   label: 'ALBÚMINA',                  dietType: 'none',       customInput: 'albumina' },
  { id: 'glucosado',  label: 'S. GLUCOSADO',              dietType: 'none',       customInput: 'glucosado' },
  { id: 'propofol',   label: 'PROPOFOL (2%)',             dietType: 'none',       customInput: 'propofol' },
  { id: 'citrato',    label: 'CITRATO SÓDICO (ml/h)',     dietType: 'none',       customInput: 'citrato' },
];

// ═══════════════════════════════════════════════════════
// CÁLCULO DE NECESIDADES NUTRICIONALES
// ═══════════════════════════════════════════════════════

// ── Antropometría ──

// Fórmula de Devine para peso ideal (kg)
// Hombre: 50 + 2.3 × (talla_pulgadas − 60)
// Mujer:  45.5 + 2.3 × (talla_pulgadas − 60)
export const DEVINE_MALE_BASE = 50;
export const DEVINE_FEMALE_BASE = 45.5;
export const DEVINE_PER_INCH = 2.3;
export const CM_PER_INCH = 2.54;
export const INCHES_BASELINE = 60; // 5 pies = 60 pulgadas

// Factor de ajuste de peso para obesidad (peso ajustado = ideal + factor × (actual − ideal))
export const ADJUSTED_WEIGHT_FACTOR = 0.25;

// Categorías de IMC
export const BMI_CATEGORIES = [
  { max: 18.5, label: 'Bajo peso',      class: 'bmi-underweight' },
  { max: 25,   label: 'Normal',         class: 'bmi-normal' },
  { max: 30,   label: 'Sobrepeso',      class: 'bmi-overweight' },
  { max: 35,   label: 'Obesidad I',     class: 'bmi-obese1' },
  { max: 40,   label: 'Obesidad II',    class: 'bmi-obese2' },
  { max: 50,   label: 'Obesidad III',   class: 'bmi-obese3' },
  { max: Infinity, label: 'Superobesidad', class: 'bmi-superobese' },
];

// ── Harris-Benedict (1919) ──
// GEB = base + (w × peso) + (h × talla) − (a × edad)
export const HB_MALE   = { base: 66.47,  w: 13.75, h: 5.003, a: 6.755 };
export const HB_FEMALE = { base: 655.1,  w: 9.563, h: 1.850, a: 4.676 };

// ── Mifflin-St Jeor ──
// GEB = (10 × peso) + (6.25 × talla) − (5 × edad) + offset
export const MSJ = { w: 10, h: 6.25, a: 5 };
export const MSJ_MALE_OFFSET = 5;
export const MSJ_FEMALE_OFFSET = -161;

// ── Penn State (pacientes ventilados) ──
// 2003b: HB × 0.85 + Tmax × 175 + Ve × 33 − 6433
// 2010 (modificada, IMC>30): MSJ × 0.71 + Tmax × 85 + Ve × 64 − 3085
export const PENN_2003B = { beeFactor: 0.85, tFactor: 175, veFactor: 33, constant: 6433 };
export const PENN_2010  = { beeFactor: 0.71, tFactor: 85,  veFactor: 64, constant: 3085 };

// ── Factores de actividad ──
export const ACTIVITY_FACTORS = [
  { id: 'bedrest',    label: 'Encamado',    value: 1.2 },
  { id: 'ambulatory', label: 'Ambulatorio', value: 1.25 },
  { id: 'active',     label: 'Activo',      value: 1.4 },
];

// ── Factores de estrés/agresión ──
export const STRESS_FACTORS = [
  { id: 'none',     label: 'Sin estrés',  value: 1.0 },
  { id: 'mild',     label: 'Leve',        value: 1.1 },
  { id: 'moderate', label: 'Moderado',    value: 1.3 },
  { id: 'severe',   label: 'Severo',      value: 1.5 },
];

// ── Presets de necesidades proteicas por patología ──
export const PROTEIN_PRESETS = [
  { id: 'standard_icu', label: 'UCI estándar',      factor: 1.3 },
  { id: 'sepsis',       label: 'Sepsis',            factor: 1.3 },
  { id: 'polytrauma',   label: 'Politrauma',        factor: 1.5 },
  { id: 'burns',        label: 'Quemados',          factor: 2.0 },
  { id: 'renal_no_rrt', label: 'Renal (sin TDE)',   factor: 0.8 },
  { id: 'renal_rrt',    label: 'Renal (con TDE)',   factor: 1.5 },
  { id: 'hepatic',      label: 'Hepático',          factor: 1.2 },
];

// ── ESPEN 2019: proteínas progresivas en críticos ──
export const ESPEN_PROGRESSIVE = [
  { maxDay: 2, factor: 1.0, label: 'Día 1-2' },
  { maxDay: Infinity, factor: 1.3, label: 'Día 3+' },
];

// ── Proteínas en obesidad ──
// IMC 30-40: ≥2.0 g/kg peso ideal
// IMC >40:  ≥2.5 g/kg peso ideal
export const PROTEIN_OBESITY_30_40_FACTOR = 2.0;
export const PROTEIN_OBESITY_OVER_40_FACTOR = 2.5;

// Factor Kcal/kg/día por defecto
export const DEFAULT_KCAL_PER_KG = 25;

// Kcal/kg para obesidad (usando peso ajustado o ideal)
export const OBESITY_KCAL_PER_KG_30_50 = 22;  // Kcal/kg peso ajustado
export const OBESITY_KCAL_PER_KG_OVER_50 = 22; // Kcal/kg peso ideal
