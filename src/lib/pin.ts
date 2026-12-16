/**
 * PIN numérico, con opción de evitar patrones obvios.
 */
import { randomIndex, secureSource, type RandomSource } from './random';

export const MIN_DIGITS = 4;
export const MAX_DIGITS = 12;
export const DEFAULT_DIGITS = 6;

export interface PinOptions {
	digits: number;
	/** Evita secuencias (1234, 9876) y repeticiones (0000, 1212, 123123). */
	avoidPatterns: boolean;
}

export const DEFAULT_PIN_OPTIONS: PinOptions = { digits: DEFAULT_DIGITS, avoidPatterns: true };

/** Secuencia ascendente o descendente de paso 1, sin dar la vuelta (1234, 9876). */
function isSequence(pin: string): boolean {
	const step = Number(pin[1]) - Number(pin[0]);
	if (step !== 1 && step !== -1) return false;
	for (let i = 2; i < pin.length; i += 1) {
		if (Number(pin[i]) - Number(pin[i - 1]) !== step) return false;
	}
	return true;
}

/** Repite un bloque más corto (0000, 1212, 123123). */
function isRepetition(pin: string): boolean {
	for (let size = 1; size <= pin.length / 2; size += 1) {
		if (pin.length % size === 0 && pin.slice(0, size).repeat(pin.length / size) === pin) return true;
	}
	return false;
}

export function isWeakPin(pin: string): boolean {
	return isSequence(pin) || isRepetition(pin);
}

/** Función de Möbius, para contar cadenas que no repiten un bloque. */
function mobius(n: number): number {
	let result = 1;
	let m = n;
	for (let p = 2; p * p <= m; p += 1) {
		if (m % p === 0) {
			m /= p;
			if (m % p === 0) return 0;
			result = -result;
		}
	}
	return m > 1 ? -result : result;
}

/**
 * Cuántos PIN de esa longitud excluye avoidPatterns (cálculo exacto, sin enumerar).
 * Repeticiones: 10^d menos las cadenas primitivas (Σ μ(k)·10^(d/k) para k | d).
 * Secuencias: 2 · (11 − d) para d ≤ 10; no se solapan con las repeticiones.
 */
export function countWeakPins(digits: number): number {
	let primitive = 0;
	for (let k = 1; k <= digits; k += 1) {
		if (digits % k === 0) primitive += mobius(k) * 10 ** (digits / k);
	}
	const repetitions = 10 ** digits - primitive;
	const sequences = digits <= 10 ? 2 * (11 - digits) : 0;
	return repetitions + sequences;
}

export function generatePin(options: PinOptions, source: RandomSource = secureSource): string {
	const { digits } = options;
	if (!Number.isInteger(digits) || digits < MIN_DIGITS || digits > MAX_DIGITS) {
		throw new RangeError(`El PIN debe tener entre ${MIN_DIGITS} y ${MAX_DIGITS} dígitos.`);
	}
	// Por rechazo: si sale un patrón, se genera otro entero. Así el resultado es
	// uniforme entre los PIN permitidos.
	for (;;) {
		let pin = '';
		for (let i = 0; i < digits; i += 1) pin += String(randomIndex(10, source));
		if (!options.avoidPatterns || !isWeakPin(pin)) return pin;
	}
}
