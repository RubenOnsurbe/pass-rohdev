import { describe, expect, it } from 'vitest';
import es from '../data/wordlists/es.txt?raw';
import en from '../data/wordlists/en.txt?raw';
import {
	DEFAULT_PASSPHRASE_OPTIONS,
	SEPARATORS,
	generatePassphrase,
	parseWordlist,
	type PassphraseOptions,
} from './passphrase';

const opts = (overrides: Partial<PassphraseOptions> = {}): PassphraseOptions => ({
	...DEFAULT_PASSPHRASE_OPTIONS,
	...overrides,
});

describe('generatePassphrase', () => {
	for (const [name, text] of [['es', es], ['en', en]] as const) {
		const list = parseWordlist(text);
		const set = new Set(list);

		it(`${name}: usa solo palabras de la lista y respeta separador y número de palabras`, () => {
			for (const separator of SEPARATORS) {
				for (let words = 3; words <= 10; words += 1) {
					const phrase = generatePassphrase(list, opts({ words, separator, capitalize: false }));
					const parts = phrase.split(separator);
					expect(parts).toHaveLength(words);
					for (const part of parts) expect(set.has(part)).toBe(true);
				}
			}
		});
	}

	const list = parseWordlist(es);
	const set = new Set(list);

	it('pone en mayúscula la primera letra si se pide', () => {
		for (let i = 0; i < 100; i += 1) {
			const parts = generatePassphrase(list, opts({ capitalize: true, separator: '.' })).split('.');
			for (const part of parts) {
				expect(part[0]).toBe(part[0].toUpperCase());
				expect(set.has(part.toLowerCase())).toBe(true);
			}
		}
	});

	it('añade un número de 0 a 99 al final si se pide', () => {
		for (let i = 0; i < 200; i += 1) {
			const parts = generatePassphrase(list, opts({ words: 4, addNumber: true, capitalize: false })).split('-');
			expect(parts).toHaveLength(5);
			expect(parts[4]).toMatch(/^\d{1,2}$/);
			for (const part of parts.slice(0, 4)) expect(set.has(part)).toBe(true);
		}
	});

	it('rechaza un número de palabras fuera de rango', () => {
		for (const words of [2, 11, 4.5]) {
			expect(() => generatePassphrase(list, opts({ words }))).toThrow(RangeError);
		}
	});
});
