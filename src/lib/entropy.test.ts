import { describe, expect, it } from 'vitest';
import { formatCrackTime, passphraseEntropy, pinEntropy, randomEntropy, strengthLevel } from './entropy';

describe('entropía', () => {
	it('aleatoria: longitud × log2(conjunto)', () => {
		expect(randomEntropy(20, 62)).toBeCloseTo(20 * Math.log2(62), 10);
		expect(randomEntropy(16, 256)).toBe(128);
		expect(randomEntropy(0, 62)).toBe(0);
		expect(randomEntropy(10, 1)).toBe(0);
	});

	it('frase de paso: palabras × log2(lista) + bits del número', () => {
		expect(passphraseEntropy(5, 7776)).toBeCloseTo(5 * Math.log2(7776), 10);
		expect(passphraseEntropy(4, 8192)).toBe(52);
		expect(passphraseEntropy(4, 8192, 100)).toBeCloseTo(52 + Math.log2(100), 10);
	});

	it('PIN: dígitos × log2(10), menos lo excluido', () => {
		expect(pinEntropy(6)).toBeCloseTo(6 * Math.log2(10), 10);
		expect(pinEntropy(4, 0)).toBeCloseTo(Math.log2(10_000), 10);
		expect(pinEntropy(4, 100)).toBeCloseTo(Math.log2(9_900), 10);
		expect(pinEntropy(4, 100)).toBeLessThan(pinEntropy(4));
	});
});

describe('nivel y tiempo', () => {
	it('clasifica por bits', () => {
		expect(strengthLevel(20)).toBe('DÉBIL');
		expect(strengthLevel(50)).toBe('ACEPTABLE');
		expect(strengthLevel(70)).toBe('FUERTE');
		expect(strengthLevel(128)).toBe('MUY FUERTE');
	});

	it('expresa el tiempo en lenguaje claro', () => {
		expect(formatCrackTime(20)).toBe('menos de un segundo');
		// 2^(bits−1) / 1e10 = 3 horas → bits = 1 + log2(3 × 3600 × 1e10)
		expect(formatCrackTime(1 + Math.log2(3 * 3600 * 1e10))).toBe('3 horas');
		expect(formatCrackTime(1 + Math.log2(1e10))).toBe('1 segundo');
		expect(formatCrackTime(128)).toBe('siglos');
		expect(formatCrackTime(800)).toBe('siglos');
	});
});
