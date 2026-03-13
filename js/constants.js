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
