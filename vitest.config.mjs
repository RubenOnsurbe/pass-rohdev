import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		include: ['src/**/*.test.ts'],
		// Algunos tests generan decenas de miles de contraseñas, y el de zxcvbn carga
		// diccionarios grandes: en una máquina lenta superan los 5 s por defecto.
		testTimeout: 30_000,
	},
});
