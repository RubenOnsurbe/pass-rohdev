import { describe, expect, it } from 'vitest';
import { check } from './checker-engine';

describe('comprobador (zxcvbn)', () => {
	it('puntúa bajo una contraseña habitual y avisa en español', () => {
		const result = check('contraseña123');
		expect(result.bits).toBeLessThan(30);
		expect(result.warning ?? result.suggestions.join(' ')).toMatch(/[a-záéíóúñ]/i);
	});

	it('puntúa alto una contraseña aleatoria larga', () => {
		expect(check('t4+w[4uFsf!f@i3+Nn-Q').bits).toBeGreaterThan(60);
	});
});
