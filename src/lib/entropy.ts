/**
 * Entropía, nivel de fortaleza y tiempo estimado de ataque por fuerza bruta.
 * Solo para lo que genera la web. En «Comprobar» se usa la estimación de zxcvbn.
 */

/** Intentos por segundo supuestos: ataque offline con GPU contra un hash rápido. */
export const GUESSES_PER_SECOND = 1e10;

/** Aleatoria: longitud × log2(tamaño del conjunto efectivo). */
export function randomEntropy(length: number, charsetSize: number): number {
	if (length <= 0 || charsetSize <= 1) return 0;
	return length * Math.log2(charsetSize);
}

/**
 * Frase de paso: palabras × log2(tamaño de la lista), más log2(numberSpace)
 * si se añade un número elegido al azar entre numberSpace valores.
 */
export function passphraseEntropy(words: number, listSize: number, numberSpace = 0): number {
	const wordBits = words > 0 && listSize > 1 ? words * Math.log2(listSize) : 0;
	const numberBits = numberSpace > 1 ? Math.log2(numberSpace) : 0;
	return wordBits + numberBits;
}

/** PIN: log2(10^dígitos − PIN excluidos por patrones). */
export function pinEntropy(digits: number, excluded = 0): number {
	const total = 10 ** digits - excluded;
	return total > 1 ? Math.log2(total) : 0;
}

export type StrengthLevel = 'DÉBIL' | 'ACEPTABLE' | 'FUERTE' | 'MUY FUERTE';

export function strengthLevel(bits: number): StrengthLevel {
	if (bits < 40) return 'DÉBIL';
	if (bits < 60) return 'ACEPTABLE';
	if (bits < 80) return 'FUERTE';
	return 'MUY FUERTE';
}

/**
 * log10 de los segundos que se tarda de media (la mitad del espacio).
 * En escala logarítmica para no desbordar con entropías de cientos de bits.
 */
export function log10CrackSeconds(bits: number, guessesPerSecond = GUESSES_PER_SECOND): number {
	return Math.max(bits - 1, 0) * Math.log10(2) - Math.log10(guessesPerSecond);
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

const UNITS: ReadonlyArray<[seconds: number, singular: string, plural: string]> = [
	[YEAR, 'año', 'años'],
	[MONTH, 'mes', 'meses'],
	[DAY, 'día', 'días'],
	[HOUR, 'hora', 'horas'],
	[MINUTE, 'minuto', 'minutos'],
	[1, 'segundo', 'segundos'],
];

/** Tiempo en lenguaje claro: «menos de un segundo», «3 horas», «siglos». */
export function formatCrackTime(bits: number, guessesPerSecond = GUESSES_PER_SECOND): string {
	const log10s = log10CrackSeconds(bits, guessesPerSecond);
	if (log10s >= Math.log10(100 * YEAR)) return 'siglos';
	const seconds = 10 ** log10s;
	if (seconds < 1) return 'menos de un segundo';
	for (const [size, singular, plural] of UNITS) {
		if (seconds >= size) {
			const n = Math.floor(seconds / size);
			return `${n} ${n === 1 ? singular : plural}`;
		}
	}
	return 'menos de un segundo';
}
