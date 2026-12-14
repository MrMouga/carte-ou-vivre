// Tâche 5 de vie-locale : preuve sur la version construite (`npm run build`, puis `npx vite preview --port 4180`), hors de
// la suite de tests (Vitest ne lit que src/ et scripts/, Playwright que tests/e2e/ avec la config du projet).
// Lancer, serveur ouvert : T5_OUT=<dossier hors du dépôt> npx playwright test --config docs/plans/2026-11-27-vie-locale/captures/T5-preuve.config.ts
// Modèle : docs/plans/2026-11-26-services-revision/captures/T1-captures.config.ts.
import { defineConfig, devices } from '@playwright/test';
import base from '../../../../playwright.config';

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'T5-preuve.spec.ts',
  workers: 1,
  timeout: 400_000,
  // Pas de serveur lancé par Playwright : la version construite est servie à part, sur le port 4180.
  webServer: undefined,
  use: { ...base.use, baseURL: process.env.BASE ?? 'http://localhost:4180' },
  projects: [{ name: 'preuve', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
});
