/**
 * Contraseña aleatoria. Función pura salvo por la fuente de aleatoriedad,
 * que se puede inyectar en los tests.
 */
import { randomItem, shuffle, secureSource, type RandomSource } from './random';

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 128;
export const DEFAULT_LENGTH = 20;

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const DIGITS = '0123456789';
export const DEFAULT_SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?/~';
/**
 * Símbolos para contraseñas de wifi: sin los que hay que escapar en el código QR
 * (\ ; , : ") ni los que suelen dar guerra al teclearlos en un router o una tele (' ` espacio).
 */
export const WIFI_SYMBOLS = '!#%+-=?@_';
/** Caracteres que se confunden entre sí al leerlos. */
export const AMBIGUOUS = 'Il1O0o';

export interface PasswordOptions {
	length: number;
	upper: boolean;
	lower: boolean;
	digits: boolean;
	symbols: boolean;
	/** Quita Il1O0o de todos los conjuntos. */
	excludeAmbiguous: boolean;
	/** Sustituye a los símbolos por defecto. Vacío o sin definir: símbolos por defecto. */
	customSymbols?: string;
	/** Al menos un carácter de cada conjunto activo. */
	ensureEach: boolean;
}

/** Ajustes rápidos de contraseña. */
export const PRESETS = {
	balanced: { length: 20, upper: true, lower: true, digits: true, symbols: true, excludeAmbiguous: false, customSymbols: '', ensureEach: true },
	maximum: { length: 32, upper: true, lower: true, digits: true, symbols: true, excludeAmbiguous: false, customSymbols: '', ensureEach: true },
	wifi: { length: 20, upper: true, lower: true, digits: true, symbols: true, excludeAmbiguous: true, customSymbols: WIFI_SYMBOLS, ensureEach: true },
} satisfies Record<string, PasswordOptions>;

export const DEFAULT_OPTIONS: PasswordOptions = {
	length: DEFAULT_LENGTH,
	upper: true,
	lower: true,
	digits: true,
	symbols: true,
	excludeAmbiguous: false,
	customSymbols: '',
	ensureEach: true,
};

/** Solo símbolos ASCII imprimibles (ni letras, ni números, ni espacios), sin repetir. */
export function sanitizeSymbols(input: string): string {
	const allowed = /[!-/:-@[-`{-~]/;
	return [...new Set(Array.from(input))].filter((c) => allowed.test(c)).join('');
}

/** Conjuntos activos ya filtrados, sin repetidos entre ellos y sin conjuntos vacíos. */
export function activeSets(options: PasswordOptions): string[] {
	const symbols = sanitizeSymbols(options.customSymbols ?? '') || DEFAULT_SYMBOLS;
	const chosen = [
		options.upper && UPPER,
		options.lower && LOWER,
		options.digits && DIGITS,
		options.symbols && symbols,
	].filter((set): set is string => Boolean(set));

	const seen = new Set<string>();
	const sets: string[] = [];
	for (const set of chosen) {
		const chars = Array.from(set).filter((c) => {
			if (seen.has(c)) return false;
			if (options.excludeAmbiguous && AMBIGUOUS.includes(c)) return false;
			seen.add(c);
			return true;
		});
		if (chars.length > 0) sets.push(chars.join(''));
	}
	return sets;
}

/** Conjunto efectivo: la unión de los conjuntos activos. */
export function charset(options: PasswordOptions): string {
	return activeSets(options).join('');
}

export function generatePassword(options: PasswordOptions, source: RandomSource = secureSource): string {
	const { length } = options;
	if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
		throw new RangeError(`La longitud debe estar entre ${MIN_LENGTH} y ${MAX_LENGTH}.`);
	}
	const sets = activeSets(options);
	if (sets.length === 0) throw new Error('Activa al menos un conjunto de caracteres.');

	const pool = Array.from(sets.join(''));
	const chars: string[] = [];

	// Un carácter de cada conjunto, el resto del conjunto completo y después se baraja:
	// así ninguna posición queda reservada a un conjunto concreto.
	if (options.ensureEach) {
		for (const set of sets) chars.push(randomItem(Array.from(set), source));
	}
	while (chars.length < length) chars.push(randomItem(pool, source));

	return shuffle(chars, source).join('');
}
