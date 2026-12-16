/**
 * Aleatoriedad criptográfica.
 *
 * Única fuente permitida: crypto.getRandomValues. Si no está disponible, no se
 * genera nada (se lanza SecureRandomUnavailableError); nunca hay alternativa insegura.
 */

/** Rellena el array con valores aleatorios. Se puede inyectar otra fuente en los tests. */
export type RandomSource = (buffer: Uint32Array) => Uint32Array;

export class SecureRandomUnavailableError extends Error {
	constructor() {
		super('Tu navegador no ofrece aleatoriedad criptográfica (crypto.getRandomValues).');
		this.name = 'SecureRandomUnavailableError';
	}
}

/** Indica si el entorno tiene crypto.getRandomValues. */
export function hasSecureRandom(): boolean {
	return typeof globalThis.crypto?.getRandomValues === 'function';
}

/** Fuente por defecto: crypto.getRandomValues del navegador. */
export const secureSource: RandomSource = (buffer) => {
	if (!hasSecureRandom()) throw new SecureRandomUnavailableError();
	return globalThis.crypto.getRandomValues(buffer);
};

const UINT32_RANGE = 2 ** 32;

/**
 * Índice uniforme en [0, n) sin sesgo de módulo.
 *
 * Muestreo por rechazo: se descartan los valores a partir del mayor múltiplo de n
 * que cabe en 2^32, así cada resto aparece exactamente las mismas veces.
 */
export function randomIndex(n: number, source: RandomSource = secureSource): number {
	if (!Number.isInteger(n) || n < 1 || n > UINT32_RANGE) {
		throw new RangeError(`n debe ser un entero entre 1 y 2^32 (recibido: ${n}).`);
	}
	const limit = UINT32_RANGE - (UINT32_RANGE % n);
	const buffer = new Uint32Array(1);
	for (;;) {
		source(buffer);
		const value = buffer[0];
		if (value < limit) return value % n;
	}
}

/** Elemento uniforme de una lista no vacía. */
export function randomItem<T>(items: readonly T[], source: RandomSource = secureSource): T {
	if (items.length === 0) throw new RangeError('La lista está vacía.');
	return items[randomIndex(items.length, source)];
}

/** Baraja Fisher–Yates en el sitio, con la misma fuente segura. Devuelve el mismo array. */
export function shuffle<T>(items: T[], source: RandomSource = secureSource): T[] {
	for (let i = items.length - 1; i > 0; i -= 1) {
		const j = randomIndex(i + 1, source);
		[items[i], items[j]] = [items[j], items[i]];
	}
	return items;
}
