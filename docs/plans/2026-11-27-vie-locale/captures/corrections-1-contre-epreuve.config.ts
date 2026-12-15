// Corrections 1 de vie-locale : configuration de la contre-épreuve de la correction 2 (corrections-1-contre-epreuve.spec.ts),
// hors de la suite. Serveur de développement à part, port 4192 (jamais 4173, 4210, 5174, 5175).
// Lancer depuis la racine du dépôt : npx playwright test --config docs/plans/2026-11-27-vie-locale/captures/corrections-1-contre-epreuve.config.ts
import { defineConfig, devices } from '@playwright/test';
import base from '../../../../playwright.config';

const PORT = 4192;

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'corrections-1-contre-epreuve.spec.ts',
  workers: 1,
  use: { ...base.use, baseURL: `http://localhost:${PORT}` },
  projects: [{ name: 'bureau', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: { command: `npx vite --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: false, cwd: new URL('../../../../', import.meta.url).pathname },
});
