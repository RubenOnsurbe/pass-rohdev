/**
 * Actualiza un StrengthMeter.astro. Solo pinta números y textos fijos (textContent):
 * la contraseña nunca llega aquí.
 */
import { formatCrackTime, strengthLevel, type StrengthLevel } from '../lib/entropy';

/** Bits a partir de los cuales la barra se ve llena. */
const FULL_BITS = 128;

const LEVEL_CLASS: Record<StrengthLevel, string> = {
	DÉBIL: 'is-weak',
	ACEPTABLE: 'is-fair',
	FUERTE: 'is-strong',
	'MUY FUERTE': 'is-max',
};
const ALL_CLASSES = Object.values(LEVEL_CLASS);

export function updateMeter(id: string, bits: number | null): void {
	const root = document.querySelector<HTMLElement>(`[data-meter="${id}"]`);
	if (!root) return;
	const bitsEl = root.querySelector<HTMLElement>('[data-meter-bits]');
	const levelEl = root.querySelector<HTMLElement>('[data-meter-level]');
	const bar = root.querySelector<HTMLElement>('[data-meter-bar]');
	const fill = root.querySelector<HTMLElement>('[data-meter-fill]');
	const timeEl = root.querySelector<HTMLElement>('[data-meter-time]');
	if (!bitsEl || !levelEl || !bar || !fill || !timeEl) return;
	const label = root.dataset.meterLabel ?? 'ENTROPÍA';

	levelEl.classList.remove(...ALL_CLASSES);
	fill.classList.remove(...ALL_CLASSES);

	if (bits === null) {
		bitsEl.textContent = `${label} · — BITS`;
		levelEl.textContent = '—';
		timeEl.textContent = '—';
		fill.style.clipPath = 'inset(0 100% 0 0 round 9999px)';
		bar.setAttribute('aria-valuenow', '0');
		bar.setAttribute('aria-valuetext', 'Sin contraseña');
		return;
	}

	const rounded = Math.round(bits);
	const level = strengthLevel(bits);
	const percent = Math.max(4, Math.min(100, (bits / FULL_BITS) * 100));

	bitsEl.textContent = `${label} · ${rounded} BITS`;
	levelEl.textContent = level;
	levelEl.classList.add(LEVEL_CLASS[level]);
	fill.classList.add(LEVEL_CLASS[level]);
	// CSSOM, no atributo style: lo permite la CSP sin 'unsafe-inline'.
	fill.style.clipPath = `inset(0 ${100 - percent}% 0 0 round 9999px)`;
	timeEl.textContent = formatCrackTime(bits);
	bar.setAttribute('aria-valuenow', String(Math.min(rounded, FULL_BITS)));
	bar.setAttribute('aria-valuetext', `${level.toLowerCase()}, ${rounded} bits`);
}
