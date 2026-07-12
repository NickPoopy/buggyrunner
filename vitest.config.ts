import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.{test,spec}.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts'],
      exclude: [
        'src/main.ts',
        'src/**/*.d.ts',
        'src/scenes/**',
        'src/game/entities/**',
        // Browser/Phaser-coupled modules require a real canvas/audio context
        // and are validated via the build + manual/e2e smoke tests instead.
        'src/systems/AudioManager.ts',
        'src/systems/InputManager.ts',
        'src/core/TextureFactory.ts',
        'src/core/Services.ts',
        'src/config/GameConfig.ts',
      ],
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 55,
        statements: 60,
      },
    },
  },
});
