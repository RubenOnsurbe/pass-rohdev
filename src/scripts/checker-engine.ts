/**
 * Motor de «Comprobar»: zxcvbn con diccionarios en español e inglés, empaquetados.
 * Se importa de forma dinámica la primera vez que se usa el comprobador, para no
 * cargar los diccionarios (unos 2,5 MB) al abrir la página. No consulta ningún servicio.
 */
import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import * as common from '@zxcvbn-ts/language-common';
import * as es from '@zxcvbn-ts/language-es-es';
import * as en from '@zxcvbn-ts/language-en';

export interface CheckResult {
	/** Estimación en bits: log2 de los intentos que zxcvbn calcula. */
	bits: number;
	warning: string | null;
	suggestions: string[];
}

const factory = new ZxcvbnFactory({
	translations: es.translations,
	graphs: common.adjacencyGraphs,
	dictionary: { ...common.dictionary, ...en.dictionary, ...es.dictionary },
});

export function check(password: string): CheckResult {
	const result = factory.check(password);
	return {
		bits: result.guessesLog10 * Math.log2(10),
		warning: result.feedback.warning,
		suggestions: result.feedback.suggestions,
	};
}
