import { describe, expect, it } from 'vitest';
import es from '../data/wordlists/es.txt?raw';
import en from '../data/wordlists/en.txt?raw';

const parse = (text: string) => text.split(/\r?\n/).filter((line) => line !== '');

describe('listas de palabras', () => {
	const lists: Array<[name: string, text: string, size: number]> = [
		['es', es, 8157],
		['en', en, 7776],
	];

	for (const [name, text, size] of lists) {
		it(`${name}: tamaño conocido, sin repetidas ni vacías, solo minúsculas`, () => {
			const words = parse(text);
			expect(words).toHaveLength(size);
			expect(new Set(words).size).toBe(size);
			for (const word of words) expect(word).toMatch(/^[a-z-]+$/);
		});
	}
});
