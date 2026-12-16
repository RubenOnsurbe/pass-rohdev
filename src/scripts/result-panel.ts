/**
 * Controla un ResultPanel.astro: pinta el resultado, copia, oculta y actualiza el medidor.
 * Todo con textContent, nunca innerHTML. El valor solo vive en memoria y en el DOM.
 */
import { updateMeter } from './strength-meter';
import { register } from './registry';

export interface ResultPanel {
	/** Muestra un resultado nuevo con su entropía. */
	show(value: string, bits: number, signal: string): void;
	/** Deja el panel vacío con un mensaje de error. */
	fail(message: string, signal: string): void;
	/** Sin aleatoriedad segura: desactiva el panel para siempre. */
	disable(message: string): void;
	onRegenerate(handler: () => void): void;
}

interface Options {
	/** Colorea números y símbolos. */
	colorize: boolean;
	/** Línea de estado al borrar todo. */
	clearedSignal: string;
	/** Texto del aviso para lectores de pantalla. */
	announcement: string;
}

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

const charClass = (c: string) => {
	if (/[0-9]/.test(c)) return 'ch-digit';
	if (/[\p{L}\s]/u.test(c)) return '';
	return 'ch-symbol';
};

export function createResultPanel(prefix: string, options: Options): ResultPanel | null {
	const signal = byId<HTMLElement>(`${prefix}-signal`);
	const output = byId<HTMLElement>(`${prefix}-output`);
	const errorEl = byId<HTMLElement>(`${prefix}-error`);
	const copyButton = byId<HTMLButtonElement>(`${prefix}-copy`);
	const regenerateButton = byId<HTMLButtonElement>(`${prefix}-regenerate`);
	const toggleButton = byId<HTMLButtonElement>(`${prefix}-toggle`);
	const copyStatus = byId<HTMLElement>(`${prefix}-copy-status`);
	const live = byId<HTMLElement>(`${prefix}-live`);
	if (!signal || !output || !errorEl || !copyButton || !regenerateButton || !toggleButton || !copyStatus || !live) {
		return null;
	}

	const title = output.getAttribute('aria-label') ?? '';
	let current = '';
	let visible = true;
	let copyTimer: number | undefined;
	let liveTimer: number | undefined;

	const paint = () => {
		output.replaceChildren();
		if (!visible) {
			output.textContent = '•'.repeat(current.length);
			output.setAttribute('aria-label', `${title} (oculta)`);
			return;
		}
		output.setAttribute('aria-label', title);
		if (!options.colorize) {
			output.textContent = current;
			return;
		}
		for (const c of current) {
			const span = document.createElement('span');
			const cls = charClass(c);
			if (cls) span.className = cls;
			span.textContent = c;
			output.append(span);
		}
	};

	const setVisible = (next: boolean) => {
		visible = next;
		toggleButton.textContent = visible ? 'Ocultar' : 'Mostrar';
		toggleButton.setAttribute('aria-pressed', String(visible));
		paint();
	};

	const resetCopy = () => {
		window.clearTimeout(copyTimer);
		copyButton.textContent = 'Copiar';
		copyButton.classList.remove('success');
		copyStatus.textContent = '';
	};

	const announce = () => {
		window.clearTimeout(liveTimer);
		// Con retraso, para no repetir el aviso mientras se arrastra un deslizador.
		liveTimer = window.setTimeout(() => {
			live.textContent = '';
			live.textContent = options.announcement;
		}, 600);
	};

	const empty = (signalText: string) => {
		current = '';
		resetCopy();
		copyButton.disabled = true;
		signal.textContent = signalText;
		updateMeter(prefix, null);
		paint();
	};

	toggleButton.addEventListener('click', () => setVisible(!visible));

	copyButton.addEventListener('click', async () => {
		if (!current) return;
		window.clearTimeout(copyTimer);
		try {
			await navigator.clipboard.writeText(current);
			copyButton.textContent = 'Copiada';
			copyButton.classList.add('success');
			copyStatus.classList.replace('text-accent', 'text-green-400');
			copyStatus.textContent = 'Copiada. Pégala en tu gestor de contraseñas.';
			copyTimer = window.setTimeout(() => {
				copyButton.textContent = 'Copiar';
				copyButton.classList.remove('success');
			}, 2000);
		} catch {
			copyStatus.classList.replace('text-green-400', 'text-accent');
			copyStatus.textContent = 'No se pudo copiar. Selecciónala y cópiala a mano.';
		}
	});

	register({
		hide: () => setVisible(false),
		clear: () => empty(options.clearedSignal),
	});

	return {
		show(value, bits, signalText) {
			current = value;
			errorEl.hidden = true;
			resetCopy();
			copyButton.disabled = false;
			signal.textContent = signalText;
			updateMeter(prefix, bits);
			paint();
			announce();
		},
		fail(message, signalText) {
			errorEl.hidden = false;
			errorEl.textContent = message;
			empty(signalText);
		},
		disable(message) {
			this.fail(message, '$ ERROR · SIN ALEATORIEDAD SEGURA');
			regenerateButton.disabled = true;
			toggleButton.disabled = true;
		},
		onRegenerate(handler) {
			regenerateButton.addEventListener('click', handler);
		},
	};
}

export const NO_SECURE_RANDOM =
	'Tu navegador no ofrece aleatoriedad criptográfica, así que no generamos nada. Actualízalo o prueba con otro.';
