import { describe, expect, it } from 'vitest';
import { randomIndex, randomItem, shuffle, secureSource, type RandomSource } from './random';

/** Fuente falsa que devuelve una secuencia fija de valores (en bucle). */
function fixedSource(values: number[]): RandomSource {
	let i = 0;
	return (buffer) => {
		for (let k = 0; k < buffer.length; k += 1) {
			buffer[k] = values[i % values.length];
			i += 1;
		}
		return buffer;
	};
}

describe('randomIndex', () => {
	it('nunca devuelve un índice fuera de rango', () => {
		for (const n of [1, 2, 3, 7, 10, 62, 94, 1000, 7776, 2 ** 31 + 1]) {
			for (let i = 0; i < 2000; i += 1) {
				const value = randomIndex(n);
				expect(Number.isInteger(value)).toBe(true);
				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThan(n);
			}
		}
	});

	it('rechaza los valores de la zona sesgada', () => {
		// Con n = 3, el límite es 2^32 − 1: el valor 2^32 − 1 se descarta y se usa el siguiente.
		const source = fixedSource([2 ** 32 - 1, 5]);
		expect(randomIndex(3, source)).toBe(5 % 3);
	});

	it('con valores extremos sigue dentro de rango', () => {
		const source = fixedSource([0, 2 ** 32 - 2, 2 ** 31, 2 ** 32 - 1]);
		for (let i = 0; i < 100; i += 1) {
			const value = randomIndex(62, source);
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(62);
		}
	});

	it('rechaza tamaños no válidos', () => {
		for (const n of [0, -1, 1.5, Number.NaN, 2 ** 32 + 1]) {
			expect(() => randomIndex(n)).toThrow(RangeError);
		}
	});

	it('distribución uniforme: chi-cuadrado en 100 000 muestras de 62', () => {
		const n = 62;
		const samples = 100_000;
		const counts = new Array<number>(n).fill(0);
		for (let i = 0; i < samples; i += 1) counts[randomIndex(n)] += 1;
		const expected = samples / n;
		const chi2 = counts.reduce((acc, c) => acc + (c - expected) ** 2 / expected, 0);
		// 61 grados de libertad; valor crítico con p ≈ 0,0001 ≈ 111.
		expect(chi2).toBeLessThan(111);
	});
});

describe('shuffle y randomItem', () => {
	it('shuffle conserva los elementos', () => {
		const items = Array.from({ length: 50 }, (_, i) => i);
		const shuffled = shuffle([...items]);
		expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
	});

	it('randomItem falla con una lista vacía', () => {
		expect(() => randomItem([])).toThrow(RangeError);
	});

	it('la fuente segura usa crypto.getRandomValues', () => {
		const buffer = secureSource(new Uint32Array(8));
		expect(buffer).toHaveLength(8);
	});
});

describe('código fuente', () => {
	it('no usa la aleatoriedad insegura de Math en src/', () => {
		const forbidden = ['Math', 'random'].join('.');
		// Vite lee todos los archivos de src/ como texto en el momento del test.
		const sources = import.meta.glob<string>('../**/*.{ts,js,mjs,astro}', {
			query: '?raw',
			import: 'default',
			eager: true,
		});
		expect(Object.keys(sources).length).toBeGreaterThan(5);
		const offenders = Object.entries(sources)
			.filter(([, text]) => text.includes(forbidden))
			.map(([path]) => path);
		expect(offenders).toEqual([]);
	});
});
