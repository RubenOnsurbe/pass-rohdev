/**
 * Registro de todo lo que muestra contraseñas, para «Borrar todo» y la ocultación automática.
 */
export interface SensitiveView {
	/** Oculta lo que se ve, sin borrarlo: se puede volver a mostrar. */
	hide(): void;
	/** Vacía resultados y campos. */
	clear(): void;
}

const views: SensitiveView[] = [];

export function register(view: SensitiveView): void {
	views.push(view);
}

export function hideAll(): void {
	views.forEach((v) => v.hide());
}

export function clearAll(): void {
	views.forEach((v) => v.clear());
}
