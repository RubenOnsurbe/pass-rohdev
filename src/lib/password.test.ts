import { describe, expect, it } from 'vitest';
import {
	AMBIGUOUS,
	DEFAULT_OPTIONS,
	DEFAULT_SYMBOLS,
	DIGITS,
	LOWER,
	PRESETS,
	UPPER,
	activeSets,
	charset,
	generatePassword,
	sanitizeSymbols,
	type PasswordOptions,
} from './password';

const opts = (overrides: Partial<PasswordOptions> = {}): PasswordOptions => ({ ...DEFAULT_OPTIONS, ...overrides });

describe('generatePassword', () => {
	it('respeta la longitud (8, 20, 128)', () => {
		for (const length of [8, 20, 128]) {
			expect(generatePassword(opts({ length }))).toHaveLength(length);
		}
	});

	it('rechaza longitudes fuera de rango', () => {
		for (const length of [7, 129, 0, 12.5]) {
			expect(() => generatePassword(opts({ length }))).toThrow(RangeError);
		}
	});

	it('exige al menos un conjunto activo', () => {
		expect(() => generatePassword(opts({ upper: false, lower: false, digits: false, symbols: false }))).toThrow();
	});

	it('solo usa caracteres de los conjuntos activos', () => {
		const cases: Array<[Partial<PasswordOptions>, string]> = [
			[{ upper: true, lower: false, digits: false, symbols: false }, UPPER],
			[{ upper: false, lower: true, digits: false, symbols: false }, LOWER],
			[{ upper: false, lower: false, digits: true, symbols: false }, DIGITS],
			[{ upper: false, lower: false, digits: false, symbols: true }, DEFAULT_SYMBOLS],
			[{ upper: false, lower: true, digits: true, symbols: false }, LOWER + DIGITS],
		];
		for (const [overrides, allowed] of cases) {
			for (let i = 0; i < 200; i += 1) {
				for (const c of generatePassword(opts({ ...overrides, length: 64 }))) {
					expect(allowed).toContain(c);
				}
			}
		}
	});

	it('con «excluir ambiguos» no aparece ninguno de Il1O0o', () => {
		for (let i = 0; i < 1000; i += 1) {
			const password = generatePassword(opts({ length: 128, excludeAmbiguous: true }));
			for (const c of AMBIGUOUS) expect(password).not.toContain(c);
		}
	});

	it('con «garantizar cada conjunto», 10 000 contraseñas tienen uno de cada', () => {
		const sets = [UPPER, LOWER, DIGITS, DEFAULT_SYMBOLS];
		const has = (password: string, set: string) => Array.from(password).some((c) => set.includes(c));
		for (let i = 0; i < 10_000; i += 1) {
			const password = generatePassword(opts({ length: 8, ensureEach: true }));
			for (const set of sets) expect(has(password, set)).toBe(true);
		}
	});

	it('usa los símbolos personalizados en lugar de los de por defecto', () => {
		const options = opts({ upper: false, lower: false, digits: false, customSymbols: '#*' });
		for (let i = 0; i < 100; i += 1) {
			expect(generatePassword({ ...options, length: 32 })).toMatch(/^[#*]+$/);
		}
	});
});

describe('conjuntos', () => {
	it('el conjunto efectivo con todo activo tiene 26 + 26 + 10 + símbolos', () => {
		expect(charset(opts())).toHaveLength(62 + DEFAULT_SYMBOLS.length);
	});

	it('quita los ambiguos del conjunto efectivo', () => {
		expect(charset(opts({ symbols: false, excludeAmbiguous: true }))).toHaveLength(62 - AMBIGUOUS.length);
	});

	it('sanea los símbolos personalizados', () => {
		expect(sanitizeSymbols('a1 #  #ñ*é')).toBe('#*');
	});

	it('sin símbolos personalizados válidos usa los de por defecto', () => {
		const sets = activeSets(opts({ upper: false, lower: false, digits: false, customSymbols: 'abc' }));
		expect(sets).toEqual([DEFAULT_SYMBOLS]);
	});

	it('distribución uniforme en el conjunto de 62 (chi-cuadrado, 100 000 caracteres)', () => {
		const options = opts({ symbols: false, ensureEach: false, length: 100 });
		const set = charset(options);
		expect(set).toHaveLength(62);
		const counts = new Map<string, number>();
		for (let i = 0; i < 1000; i += 1) {
			for (const c of generatePassword(options)) counts.set(c, (counts.get(c) ?? 0) + 1);
		}
		const expected = 100_000 / 62;
		let chi2 = 0;
		for (const c of set) chi2 += ((counts.get(c) ?? 0) - expected) ** 2 / expected;
		expect(chi2).toBeLessThan(111);
	});
});

describe('ajustes rápidos', () => {
	it('Equilibrada y Máxima: 20 y 32 caracteres con todos los conjuntos', () => {
		expect(generatePassword(PRESETS.balanced)).toHaveLength(20);
		expect(generatePassword(PRESETS.maximum)).toHaveLength(32);
	});

	it('Wifi: 20 caracteres, sin ambiguos ni símbolos problemáticos', () => {
		for (let i = 0; i < 2000; i += 1) {
			const password = generatePassword(PRESETS.wifi);
			expect(password).toHaveLength(20);
			expect(password).not.toMatch(/[Il1O0o\\;,:"'` ]/);
		}
	});
});
