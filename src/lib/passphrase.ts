/**
 * Frase de paso: palabras elegidas al azar de una lista conocida.
 */
import { randomIndex, randomItem, secureSource, type RandomSource } from './random';

export const MIN_WORDS = 3;
export const MAX_WORDS = 10;
export const DEFAULT_WORDS = 5;
export const SEPARATORS = ['-', '.', '_', ' '] as const;
export type Separator = (typeof SEPARATORS)[number];
/** El número añadido va de 0 a 99: log2(100) ≈ 6,64 bits más. */
export const NUMBER_SPACE = 100;

export interface PassphraseOptions {
	words: number;
	separator: Separator;
	/** Primera letra de cada palabra en mayúscula. No añade entropía. */
	capitalize: boolean;
	/** Añade un número de 0 a 99 como último elemento. */
	addNumber: boolean;
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
	words: DEFAULT_WORDS,
	separator: '-',
	capitalize: true,
	addNumber: false,
};

/** Una palabra por línea; quita espacios y líneas vacías. */
export function parseWordlist(text: string): string[] {
	return text
		.split(/\r?\n/)
		.map((w) => w.trim())
		.filter((w) => w !== '');
}

const capitalizeWord = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export function generatePassphrase(
	wordlist: readonly string[],
	options: PassphraseOptions,
	source: RandomSource = secureSource,
): string {
	const { words } = options;
	if (!Number.isInteger(words) || words < MIN_WORDS || words > MAX_WORDS) {
		throw new RangeError(`El número de palabras debe estar entre ${MIN_WORDS} y ${MAX_WORDS}.`);
	}
	if (!SEPARATORS.includes(options.separator)) throw new Error('Separador no válido.');
	if (wordlist.length < 2) throw new Error('La lista de palabras está vacía.');

	const parts: string[] = [];
	for (let i = 0; i < words; i += 1) {
		const word = randomItem(wordlist, source);
		parts.push(options.capitalize ? capitalizeWord(word) : word);
	}
	if (options.addNumber) parts.push(String(randomIndex(NUMBER_SPACE, source)));
	return parts.join(options.separator);
}
