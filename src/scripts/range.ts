/**
 * Sincroniza un RangeField.astro: deslizador y campo numérico.
 * Devuelve set() para cambiar el valor desde fuera (ajustes rápidos).
 */
export interface RangeControl {
	set(value: number): void;
}

export function bindRange(
	id: string,
	min: number,
	max: number,
	fallback: number,
	onChange: (value: number) => void,
): RangeControl | null {
	const input = document.getElementById(id) as HTMLInputElement | null;
	const range = document.getElementById(`${id}-range`) as HTMLInputElement | null;
	if (!input || !range) return null;

	const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(Number.isFinite(v) ? v : fallback)));

	const apply = (value: number, notify: boolean) => {
		const v = clamp(value);
		input.value = String(v);
		range.value = String(v);
		if (notify) onChange(v);
	};

	range.addEventListener('input', () => apply(Number(range.value), true));
	input.addEventListener('input', () => {
		const v = Number(input.value);
		// Mientras se escribe, solo se aplica si ya es válido; al salir se corrige.
		if (Number.isInteger(v) && v >= min && v <= max) {
			range.value = String(v);
			onChange(v);
		}
	});
	input.addEventListener('change', () => apply(Number(input.value), true));

	return { set: (value) => apply(value, false) };
}
