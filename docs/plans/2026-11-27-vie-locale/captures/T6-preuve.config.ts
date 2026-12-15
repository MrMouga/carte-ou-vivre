// Tâche 6 de vie-locale : la vérification de bout en bout de details.md sur la version construite (`npm run build`, puis
// `npx vite preview --port 4192 --strictPort`), hors de la suite de tests (Vitest ne lit que src/ et scripts/, Playwright
// que tests/e2e/ avec la config du projet).
// Lancer, serveur ouvert : T6_OUT=<dossier hors du dépôt> npx playwright test --config docs/plans/2026-11-27-vie-locale/captures/T6-preuve.config.ts
// Modèle : captures/T5-preuve.config.ts.
import { defineConfig, devices } from '@playwright/test';
import base from '../../../../playwright.config';

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'T6-preuve.spec.ts',
  workers: 1,
  fullyParallel: false,
  timeout: 1_200_000,
  // Pas de serveur lancé par Playwright : la version construite est servie à part, sur le port 4192.
  webServer: undefined,
  // Une action qui n'aboutit pas échoue au bout de 20 s (sans limite par défaut) : le journal le dit, au lieu d'attendre.
  use: { ...base.use, baseURL: process.env.BASE ?? 'http://localhost:4192', actionTimeout: 20_000, navigationTimeout: 60_000 },
  projects: [{ name: 'preuve', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
});
