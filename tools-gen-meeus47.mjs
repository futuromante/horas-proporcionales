// Genera js/data/meeus47.js desde la transcripción verificada (no editar la salida a mano).
// Uso: node tools-gen-meeus47.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const source = 'docs/reportes/fuentes/meeus-47-tables.json';
const data = JSON.parse(readFileSync(source, 'utf8'));

for (const [key, columns] of [['table47A', 6], ['table47B', 5]]) {
  if (!Array.isArray(data[key]) || data[key].length !== 60) {
    throw new Error(`${key}: se esperaban exactamente 60 filas`);
  }
  for (const [i, row] of data[key].entries()) {
    if (!Array.isArray(row) || row.length !== columns || row.some((v) => !Number.isInteger(v))) {
      throw new Error(`${key}[${i}]: fila inválida`);
    }
  }
}

const table = (rows) => `[\n${rows.map((row) => `  [${row.join(', ')}],`).join('\n')}\n]`;
const output = `/**
 * js/data/meeus47.js — GENERADO por tools-gen-meeus47.mjs; NO EDITAR A MANO.
 *
 * Meeus, J. (1998). Astronomical Algorithms, 2.ª ed., cap. 47,
 * tablas 47.A (60 términos) y 47.B (60 términos).
 * Transcripción de astronomia (licencia MIT), © Sonia Keys y commenthol;
 * contrastada fila por fila con PyMeeus (LGPL): idéntica.
 * Fuente local de esta generación: ${source}.
 * El libro de Meeus no fue consultado directamente.
 */

/** [D, M, M′, F, Σl (10⁻⁶ grados), Σr (10⁻³ km)]. */
export const TABLE_47_A = ${table(data.table47A)};

/** [D, M, M′, F, Σb (10⁻⁶ grados)]. */
export const TABLE_47_B = ${table(data.table47B)};
`;

mkdirSync('js/data', { recursive: true });
writeFileSync('js/data/meeus47.js', output);
console.log(`js/data/meeus47.js: ${data.table47A.length} + ${data.table47B.length} términos generados desde ${source}`);
