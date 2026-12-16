import { describe, expect, it } from 'vitest';
import { countWeakPins, generatePin, isWeakPin } from './pin';
import { pinEntropy } from './entropy';

describe('isWeakPin', () => {
	it('detecta secuencias y repeticiones', () => {
		for (const pin of ['1234', '9876', '0123456789', '0000', '1212', '123123', '111111111111', '4567']) {
			expect(isWeakPin(pin)).toBe(true);
		}
	});

	it('acepta PIN sin patrón', () => {
		for (const pin of ['1235', '9071', '120121', '1221', '2468', '7890', '839104']) {
			expect(isWeakPin(pin)).toBe(false);
		}
	});
});

describe('countWeakPins', () => {
	it('coincide con la enumeración completa para 4, 5 y 6 dígitos', () => {
		for (const digits of [4, 5, 6]) {
			let weak = 0;
			for (let n = 0; n < 10 ** digits; n += 1) {
				if (isWeakPin(String(n).padStart(digits, '0'))) weak += 1;
			}
			expect(countWeakPins(digits)).toBe(weak);
		}
	});

	it('resta los PIN excluidos de la entropía', () => {
		expect(countWeakPins(4)).toBe(114);
		expect(pinEntropy(4, countWeakPins(4))).toBeCloseTo(Math.log2(10_000 - 114), 10);
	});
});

describe('generatePin', () => {
	it('respeta la longitud y solo usa dígitos', () => {
		for (const digits of [4, 6, 12]) {
			for (let i = 0; i < 200; i += 1) {
				expect(generatePin({ digits, avoidPatterns: false })).toMatch(new RegExp(`^\\d{${digits}}$`));
			}
		}
	});

	it('sin patrones excluidos cuando la opción está activa', () => {
		for (let i = 0; i < 20_000; i += 1) {
			expect(isWeakPin(generatePin({ digits: 4, avoidPatterns: true }))).toBe(false);
		}
	});

	it('rechaza longitudes fuera de rango', () => {
		for (const digits of [3, 13]) {
			expect(() => generatePin({ digits, avoidPatterns: true })).toThrow(RangeError);
		}
	});
});
