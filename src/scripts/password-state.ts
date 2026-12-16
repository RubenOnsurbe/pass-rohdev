/**
 * Opciones actuales del generador de contraseñas, compartidas con el lote y los ajustes rápidos.
 * Solo en memoria: nunca se guardan.
 */
import { DEFAULT_OPTIONS, type PasswordOptions } from '../lib/password';

let current: PasswordOptions = { ...DEFAULT_OPTIONS };

export function getPasswordOptions(): PasswordOptions {
	return { ...current };
}

export function setPasswordOptions(options: PasswordOptions): void {
	current = { ...options };
}

/** Evento para aplicar un ajuste rápido al generador. */
export const PRESET_EVENT = 'pass:password-preset';
/** Evento que avisa de que el usuario ha cambiado una opción a mano. */
export const MANUAL_EVENT = 'pass:password-manual';
