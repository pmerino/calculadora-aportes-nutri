/**
 * Base de datos de dietas y fórmulas nutricionales.
 *
 * Campos por dieta enteral/oral:
 *   name        - Nombre comercial
 *   kcal        - Kcal por ml
 *   prot        - g proteína por 100 ml
 *   hc          - g hidratos de carbono por 100 ml
 *   lip         - g lípidos por 100 ml
 *   fibraTotal  - g fibra total por 100 ml
 *   fibraSolPct - Fracción de fibra que es soluble (0-1)
 *   po          - Apta vía oral
 *   sng         - Apta por sonda nasogástrica
 *
 * Campos por dieta parenteral:
 *   code     - Código identificador
 *   n2       - g nitrógeno total en la bolsa
 *   glu      - g glucosa total en la bolsa
 *   lip      - g lípidos total en la bolsa
 *   vol      - Volumen total de la bolsa (ml)
 *   kcalnp   - Kcal no proteicas totales
 *   pctGlu   - % Kcalnp procedente de glucosa
 *   pctLip   - % Kcalnp procedente de lípidos
 *   kcalnpGN - Ratio Kcalnp / g N₂
 */

export const enteralDiets = [
  { name: "ATEMPERO 500ML", kcal: 1.25, prot: 7.2, hc: 12.2, lip: 4.9, fibraTotal: 1.7, fibraSolPct: 1, po: true, sng: true },
  { name: "DIABA 500 ML", kcal: 1, prot: 4.3, hc: 11.3, lip: 3.9, fibraTotal: 1.5, fibraSolPct: 0.8, po: true, sng: true },
  { name: "DIABA HP 500 ml", kcal: 1, prot: 5.7, hc: 8.2, lip: 4.4, fibraTotal: 1.8, fibraSolPct: 0.8, po: true, sng: true },
  { name: "DIABA PLUS", kcal: 1.4, prot: 7.4, hc: 14.5, lip: 5.5, fibraTotal: 1.7, fibraSolPct: 0.8, po: true, sng: true },
  { name: "FRESUBIN 2KCAL HP FIBRE 500 ML", kcal: 2, prot: 10, hc: 16.7, lip: 10, fibraTotal: 1.5, fibraSolPct: 0.63, po: false, sng: true },
  { name: "FRESUBIN INTENSIVE", kcal: 1.22, prot: 10, hc: 12.9, lip: 3.2, fibraTotal: 0.64, fibraSolPct: 1, po: true, sng: false },
  { name: "FRESUBIN THICKENED MULTISABOR 200ML", kcal: 1.5, prot: 10, hc: 12, lip: 6.7, fibraTotal: 0.8, fibraSolPct: 1, po: true, sng: false },
  { name: "GLUCERNA 1.5", kcal: 1.5, prot: 7.5, hc: 12.75, lip: 7.5, fibraTotal: 1.5, fibraSolPct: 0.85, po: true, sng: true },
  { name: "HEPATICAL SB 100 G", kcal: 1.3, prot: 14, hc: 67, lip: 7.3, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "IMPACT 500 ML", kcal: 1, prot: 5.6, hc: 13.4, lip: 2.8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "ISOSOURCE ENERGY 500 ML", kcal: 1.6, prot: 6.1, hc: 19.3, lip: 6.2, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "ISOSOURCE JUNIOR 250 ML", kcal: 1.22, prot: 2.7, hc: 17, lip: 4.7, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "ISOSOURCE PROTEIN 500 ML", kcal: 1.3, prot: 6.7, hc: 16, lip: 4.4, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "ISOSOURCE STANDARD 500 ML", kcal: 1, prot: 3.9, hc: 13.5, lip: 3.4, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "ISOSOURCE STANDARD FIBRA 500 ML", kcal: 1, prot: 3.9, hc: 13.5, lip: 3.4, fibraTotal: 1.5, fibraSolPct: 0.5, po: true, sng: true },
  { name: "NEPRO 500 ML (revisar)", kcal: 1.8, prot: 8.1, hc: 14.7, lip: 9.8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "NEPRO HP 220ML / 500ML", kcal: 1.8, prot: 8.1, hc: 14.7, lip: 9.8, fibraTotal: 1.26, fibraSolPct: 0.8, po: false, sng: true },
  { name: "NEPRO LP 220 ML", kcal: 1.8, prot: 4.5, hc: 18.5, lip: 9.7, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "NOVASOURCE DIABET 500 ML", kcal: 1, prot: 4.8, hc: 11.4, lip: 4, fibraTotal: 2, fibraSolPct: 1, po: true, sng: true },
  { name: "NOVASOURCE DIABET PLUS 500 ML", kcal: 1.23, prot: 6, hc: 12, lip: 5.3, fibraTotal: 1.5, fibraSolPct: 1, po: true, sng: true },
  { name: "NOVASOURCE GI CONTROL 500 ML", kcal: 1.1, prot: 4.1, hc: 14.4, lip: 3.5, fibraTotal: 2.1, fibraSolPct: 1, po: true, sng: true },
  { name: "NOVASOU GI PROTEIN 500 ML", kcal: 1.17, prot: 6.1, hc: 14.5, lip: 3.4, fibraTotal: 2.2, fibraSolPct: 1, po: true, sng: true },
  { name: "NOVASOURCE JUNIOR 250 ML", kcal: 1.1, prot: 3, hc: 13.8, lip: 3.6, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "NUTRICOMP HEPA 500ML", kcal: 1.3, prot: 4, hc: 15.5, lip: 5.8, fibraTotal: 0.56, fibraSolPct: 0.2, po: false, sng: true },
  { name: "NUTRINI PEPTISORB 500 ML", kcal: 1.1, prot: 2.8, hc: 13.7, lip: 3.9, fibraTotal: 0, fibraSolPct: 0, po: false, sng: true },
  { name: "NUTRISON ADVANCED CUBISON1L", kcal: 1.1, prot: 5.5, hc: 12.5, lip: 3.3, fibraTotal: 1.5, fibraSolPct: 0.49, po: false, sng: true },
  { name: "NUTRISON ADVANCED PEPTISORB 500 ML", kcal: 1.1, prot: 4, hc: 17.6, lip: 1.7, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "NUTRISON ENERGY 500 ML", kcal: 1.1, prot: 6, hc: 18.3, lip: 5.8, fibraTotal: 0, fibraSolPct: 0, po: false, sng: true },
  { name: "NUTRISON LOW SODIUM 1000 ML", kcal: 1.1, prot: 4, hc: 12.3, lip: 3.9, fibraTotal: 0, fibraSolPct: 0, po: false, sng: true },
  { name: "NUTRISON PROTEIN PLUS MULTIFIBRE", kcal: 1.1, prot: 6.3, hc: 14.1, lip: 4.9, fibraTotal: 1.5, fibraSolPct: 0.49, po: false, sng: true },
  { name: "OPTISOURCE SB 50 G (50G EN 200ML)", kcal: 0.89, prot: 7.5, hc: 12.5, lip: 2.4, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "PEPTISENS 500 ML", kcal: 1.1, prot: 8.7, hc: 15, lip: 4.8, fibraTotal: 0.8, fibraSolPct: 1, po: true, sng: true },
  { name: "PULMOCARE 500 ML", kcal: 1.51, prot: 6.2, hc: 10.5, lip: 9.3, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "SURVIMED OPD 500 ML", kcal: 1, prot: 4.5, hc: 14.3, lip: 2.8, fibraTotal: 0, fibraSolPct: 0, po: false, sng: false },
  { name: "TDIET HP FIBRA 500ML", kcal: 1.25, prot: 6.3, hc: 13.1, lip: 4.9, fibraTotal: 1.7, fibraSolPct: 0.8, po: true, sng: true },
];

export const oralSupplements = [
  { name: "DELICAL EFFIMAX 2.0 200ML choc", kcal: 2, prot: 10, hc: 22, lip: 8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "DIBEN DRINK 200 ML va-ca-f. bosque", kcal: 1.5, prot: 7.5, hc: 13.1, lip: 7, fibraTotal: 2, fibraSolPct: 0.96, po: true, sng: true },
  { name: "DIETGRIF PUDDING 125 G", kcal: 1.2, prot: 8.2, hc: 15.8, lip: 2.7, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "ENSURE PLUS ADVANCE 220ML", kcal: 1.5, prot: 9.1, hc: 16.8, lip: 4.8, fibraTotal: 0.84, fibraSolPct: 1, po: true, sng: true },
  { name: "ENSURE PLUS CRÈME 125 G", kcal: 1.37, prot: 5.7, hc: 18.4, lip: 4.5, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "ENSURE TWO CAL 125ML", kcal: 2, prot: 8.4, hc: 21, lip: 8.9, fibraTotal: 0.84, fibraSolPct: 1, po: true, sng: true },
  { name: "FORTICARE 125 ML", kcal: 1.6, prot: 9, hc: 19.1, lip: 5.3, fibraTotal: 0.81, fibraSolPct: 0.81, po: true, sng: false },
  { name: "FORTIMEL ADVANCED 200ML va-fre", kcal: 1.5, prot: 10.4, hc: 15, lip: 5.2, fibraTotal: 0.84, fibraSolPct: 1, po: true, sng: false },
  { name: "FORTIMEL JUCY 200 ML", kcal: 1.5, prot: 4, hc: 33, lip: 0, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "FORTIMEL YOG 200 ML", kcal: 1.5, prot: 6, hc: 18.7, lip: 5.8, fibraTotal: 1.92, fibraSolPct: 1, po: true, sng: false },
  { name: "FRESUBIN DB CREME 125g CAPUCH", kcal: 1.5, prot: 7.82, hc: 13.12, lip: 7, fibraTotal: 0, fibraSolPct: 0.96, po: true, sng: false },
  { name: "FRESUBIN CREME CAPUCHINO, VAINILLA", kcal: 2, prot: 10, hc: 22.5, lip: 7.8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "FRESUBIN ENERGY DRINK 200 ML", kcal: 1.5, prot: 5.6, hc: 18.8, lip: 5.8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "FRESUBIN THICKENED 200ML multisabor", kcal: 1.5, prot: 10, hc: 12, lip: 6.7, fibraTotal: 0, fibraSolPct: 1, po: false, sng: true },
  { name: "FRESUBIN ORIGINAL DRINK 200 ML", kcal: 1, prot: 3.8, hc: 13.8, lip: 3.4, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "FRESUBIN PROTEIN ENERGY DRINK 200 ML", kcal: 1.5, prot: 10, hc: 12.4, lip: 6.7, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "GLUCERNA SR 220 ML", kcal: 0.93, prot: 4.6, hc: 11.1, lip: 3.4, fibraTotal: 1.92, fibraSolPct: 1, po: true, sng: false },
  { name: "IMPACT ORAL 237 ML", kcal: 1.4, prot: 7.6, hc: 18.9, lip: 3.9, fibraTotal: 2, fibraSolPct: 1, po: true, sng: true },
  { name: "NUTILIS complete 200 ML vainilla-fresa", kcal: 2.1, prot: 9.6, hc: 24.3, lip: 7.6, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "PROSURE 220 ML", kcal: 1.27, prot: 6.6, hc: 18.6, lip: 2.6, fibraTotal: 2, fibraSolPct: 0.93, po: true, sng: false },
  { name: "RESOURCE CREMA 125 G", kcal: 1.7, prot: 10, hc: 16, lip: 7.3, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "RESOURCE DIABET 200 ML", kcal: 1, prot: 7, hc: 10.8, lip: 2.8, fibraTotal: 1.92, fibraSolPct: 1, po: true, sng: true },
  { name: "RESOURCE DIABET PLUS 200 ML", kcal: 1.6, prot: 9, hc: 15.7, lip: 6.3, fibraTotal: 1.92, fibraSolPct: 1, po: true, sng: true },
  { name: "RESOURCE HP/HC 200 ML", kcal: 1.6, prot: 10, hc: 16, lip: 6.2, fibraTotal: 0, fibraSolPct: 0, po: true, sng: true },
  { name: "RESOURCE SUPPORT PLUS 125 ML", kcal: 2, prot: 9.2, hc: 20.3, lip: 8.7, fibraTotal: 2, fibraSolPct: 1, po: true, sng: true },
  { name: "SUPPORTANT DRINK 200 ML", kcal: 1.5, prot: 10, hc: 11.6, lip: 6.7, fibraTotal: 2, fibraSolPct: 1, po: true, sng: true },
  { name: "SURVIMED OPD DRINK 200 ML", kcal: 1, prot: 4.5, hc: 14.1, lip: 2.8, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "VITAL PEPTIDO 1.5 200 ML", kcal: 1.5, prot: 6.75, hc: 18.4, lip: 5.5, fibraTotal: 0, fibraSolPct: 0, po: false, sng: false },
  { name: "SURVIMED OPD 1.5KCAL capuchino", kcal: 1.5, prot: 7.5, hc: 20.6, lip: 4.2, fibraTotal: 0, fibraSolPct: 0, po: true, sng: false },
  { name: "VITAL 1.5 200 ML", kcal: 1.5, prot: 6.75, hc: 18.4, lip: 5.5, fibraTotal: 0, fibraSolPct: 0, po: false, sng: false },
];

export const parenteralDiets = [
  { code: "PERIFÉRICA", n2: 9.1, glu: 112, lip: 50, vol: 2500, kcalnp: 950, pctGlu: 47, pctLip: 53, kcalnpGN: 104 },
  { code: "N1-1", n2: 7, glu: 250, lip: 0, vol: 2000, kcalnp: 1000, pctGlu: 100, pctLip: 0, kcalnpGN: 143 },
  { code: "N1-1a", n2: 7, glu: 162, lip: 50, vol: 2000, kcalnp: 1148, pctGlu: 56, pctLip: 44, kcalnpGN: 164 },
  { code: "N1-1b", n2: 7, glu: 212, lip: 50, vol: 2000, kcalnp: 1348, pctGlu: 63, pctLip: 37, kcalnpGN: 193 },
  { code: "N1-2", n2: 7, glu: 262, lip: 50, vol: 2000, kcalnp: 1548, pctGlu: 68, pctLip: 32, kcalnpGN: 221 },
  { code: "N2-1", n2: 9.1, glu: 300, lip: 0, vol: 2000, kcalnp: 1200, pctGlu: 100, pctLip: 0, kcalnpGN: 132 },
  { code: "N2-1a", n2: 9.1, glu: 150, lip: 50, vol: 2000, kcalnp: 1100, pctGlu: 55, pctLip: 45, kcalnpGN: 121 },
  { code: "N2-2", n2: 9.1, glu: 350, lip: 0, vol: 2000, kcalnp: 1400, pctGlu: 100, pctLip: 0, kcalnpGN: 154 },
  { code: "N2-2a", n2: 9.1, glu: 212, lip: 50, vol: 2000, kcalnp: 1348, pctGlu: 63, pctLip: 37, kcalnpGN: 148 },
  { code: "N2-3", n2: 9.1, glu: 262, lip: 50, vol: 2000, kcalnp: 1548, pctGlu: 68, pctLip: 32, kcalnpGN: 170 },
  { code: "N2-3a", n2: 9.1, glu: 212, lip: 70, vol: 2000, kcalnp: 1548, pctGlu: 55, pctLip: 45, kcalnpGN: 170 },
  { code: "N2-3c", n2: 9.1, glu: 255, lip: 70, vol: 2000, kcalnp: 1720, pctGlu: 59, pctLip: 41, kcalnpGN: 189 },
  { code: "N2-4", n2: 9.1, glu: 250, lip: 100, vol: 2000, kcalnp: 2000, pctGlu: 50, pctLip: 50, kcalnpGN: 222 },
  { code: "N3-1", n2: 11.6, glu: 350, lip: 0, vol: 2000, kcalnp: 1400, pctGlu: 100, pctLip: 0, kcalnpGN: 121 },
  { code: "N3-1a", n2: 11.6, glu: 212, lip: 50, vol: 2000, kcalnp: 1348, pctGlu: 63, pctLip: 37, kcalnpGN: 116 },
  { code: "N3-1b", n2: 11.6, glu: 262, lip: 50, vol: 2000, kcalnp: 1548, pctGlu: 68, pctLip: 32, kcalnpGN: 133 },
  { code: "N3-2", n2: 11.6, glu: 300, lip: 50, vol: 2000, kcalnp: 1700, pctGlu: 71, pctLip: 29, kcalnpGN: 147 },
  { code: "N3-2a", n2: 11.6, glu: 250, lip: 70, vol: 2000, kcalnp: 1700, pctGlu: 59, pctLip: 41, kcalnpGN: 147 },
  { code: "N3-2b", n2: 11.6, glu: 200, lip: 100, vol: 2000, kcalnp: 1800, pctGlu: 44, pctLip: 56, kcalnpGN: 155 },
  { code: "N3-3", n2: 11.6, glu: 250, lip: 100, vol: 2000, kcalnp: 2000, pctGlu: 50, pctLip: 50, kcalnpGN: 172 },
  { code: "N3-3a", n2: 11.6, glu: 350, lip: 100, vol: 2000, kcalnp: 2400, pctGlu: 58, pctLip: 42, kcalnpGN: 207 },
  { code: "N4-1", n2: 14, glu: 400, lip: 0, vol: 2000, kcalnp: 1600, pctGlu: 100, pctLip: 0, kcalnpGN: 114 },
  { code: "N4-1a", n2: 14, glu: 212, lip: 50, vol: 2000, kcalnp: 1348, pctGlu: 63, pctLip: 37, kcalnpGN: 96 },
  { code: "N4-1b", n2: 14, glu: 262, lip: 50, vol: 2000, kcalnp: 1548, pctGlu: 68, pctLip: 32, kcalnpGN: 111 },
  { code: "N4-1c", n2: 14, glu: 300, lip: 50, vol: 2000, kcalnp: 1700, pctGlu: 71, pctLip: 29, kcalnpGN: 121 },
  { code: "N4-1d", n2: 14, glu: 200, lip: 100, vol: 2000, kcalnp: 1800, pctGlu: 44, pctLip: 56, kcalnpGN: 129 },
  { code: "N4-1e", n2: 14, glu: 250, lip: 100, vol: 2000, kcalnp: 2000, pctGlu: 50, pctLip: 50, kcalnpGN: 143 },
  { code: "N4-1f", n2: 14, glu: 250, lip: 70, vol: 2000, kcalnp: 1700, pctGlu: 59, pctLip: 41, kcalnpGN: 121 },
  { code: "N4-2", n2: 14, glu: 300, lip: 100, vol: 2000, kcalnp: 2200, pctGlu: 55, pctLip: 45, kcalnpGN: 157 },
  { code: "N4-2b", n2: 14, glu: 300, lip: 70, vol: 2000, kcalnp: 1900, pctGlu: 63, pctLip: 37, kcalnpGN: 136 },
  { code: "N5-1", n2: 16.5, glu: 300, lip: 100, vol: 2000, kcalnp: 2200, pctGlu: 55, pctLip: 45, kcalnpGN: 133 },
  { code: "N5-1a", n2: 16.5, glu: 350, lip: 100, vol: 2000, kcalnp: 2400, pctGlu: 58, pctLip: 42, kcalnpGN: 145 },
  { code: "N5-2", n2: 16.5, glu: 200, lip: 70, vol: 2000, kcalnp: 1500, pctGlu: 53, pctLip: 47, kcalnpGN: 91 },
  { code: "N5-2a", n2: 16.5, glu: 250, lip: 50, vol: 2000, kcalnp: 1500, pctGlu: 67, pctLip: 33, kcalnpGN: 91 },
  { code: "N5-2b", n2: 16.5, glu: 250, lip: 70, vol: 2000, kcalnp: 1700, pctGlu: 59, pctLip: 41, kcalnpGN: 103 },
  { code: "N6-1", n2: 21, glu: 350, lip: 70, vol: 2500, kcalnp: 2100, pctGlu: 67, pctLip: 33, kcalnpGN: 100 },
  { code: "N6-2", n2: 21, glu: 300, lip: 100, vol: 2500, kcalnp: 2200, pctGlu: 55, pctLip: 45, kcalnpGN: 105 },
  { code: "PERIOLIMEL N4E 2000 ml c/e", n2: 8, glu: 150, lip: 60, vol: 2000, kcalnp: 1200, pctGlu: 50, pctLip: 50, kcalnpGN: 150 },
  { code: "NUTRIFLEX OMEGA PLUS 1875 ml c/e", n2: 10.2, glu: 225, lip: 75, vol: 1875, kcalnp: 1575, pctGlu: 57, pctLip: 43, kcalnpGN: 158 },
  { code: "OLIMEL N9E 1500 ml c/e", n2: 13, glu: 165, lip: 60, vol: 1500, kcalnp: 1260, pctGlu: 52, pctLip: 48, kcalnpGN: 97 },
  { code: "SMOFKABIVEN 1477 ml c/e", n2: 12, glu: 187, lip: 56, vol: 1477, kcalnp: 1300, pctGlu: 60, pctLip: 40, kcalnpGN: 108 },
  { code: "SMOFKABIVEN extra nitrógeno 1518 ml c/e", n2: 15.9, glu: 128.5, lip: 43.8, vol: 1518, kcalnp: 908, pctGlu: 56.6, pctLip: 43.4, kcalnpGN: 57 },
  { code: "NUTRIFLEX OMEGA SPECIAL 1875 ml c/e", n2: 15, glu: 270, lip: 75, vol: 1875, kcalnp: 1795, pctGlu: 61, pctLip: 39, kcalnpGN: 120 },
];
