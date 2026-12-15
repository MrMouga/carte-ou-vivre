// Corrections 1 de vie-locale, correction 2 : contre-épreuve de l'attente ajoutée au test « R69 : fiche de Montcher… »
// (tests/e2e/vie-locale.spec.ts l. 831). Le fichier de la vie locale arrive ici 3 s après sa demande (machine lente) ; le
// même test est joué sans l'attente (version d'avant la correction) puis avec. Attendu : sans l'attente, la lecture de la
// fiche tombe (« Chargement de la vie locale… ») ; avec, le test passe. Hors de la suite (Playwright ne lit que tests/e2e/).
// Lancer : npx playwright test --config docs/plans/2026-11-27-vie-locale/captures/corrections-1-contre-epreuve.config.ts
import { expect, test, type Page } from '@playwright/test';
import cadreDeVie from '../../../specs/2026-10-14-cadre-de-vie/acceptance.json' with { type: 'json' };
import services from '../../../specs/2026-11-23-services/acceptance.json' with { type: 'json' };
import vieLocale from '../../../specs/2026-11-27-vie-locale/acceptance.json' with { type: 'json' };
import { servirFixture, vieLocaleJson, vue, type Jeu } from '../../../../tests/e2e/lib/carte';

// Recopié de tests/e2e/vie-locale.spec.ts (jeu « 6 communes · vie locale », aides de la fiche).
const tempsParCode = new Map(services.fixture.items.map((it) => [it.code_insee, { temps_services: it.temps_services, ile_sans_pont: it.ile_sans_pont }]));
const vieParCode = new Map(vieLocale.fixture.items.map((it) => [it.code_insee, { vie_locale: it.vie_locale }]));
const SIX_VIE = {
  items: cadreDeVie.fixture.items.map((it) => ({ ...it, ...tempsParCode.get(it.code_insee), ...vieParCode.get(it.code_insee) })),
  tuiles: new URL('../../../../tests/fixtures/tuiles-immobilier/', import.meta.url),
} as unknown as Jeu;
const nbsp = (t: string | null) => (t ?? '').replace(/ /g, ' ');
const NB = String.fromCharCode(0xa0);
const fiche = (page: Page) => page.getByRole('region', { name: /\(\w+\)$/ });
const ID_DE: Record<string, string> = Object.fromEntries(vieLocale.fixture.items.map((it) => [it.nom, it.id]));
const textesBruts = (page: Page) => fiche(page).locator('h3, p, li, dl > div').allTextContents();
const textesFiche = async (page: Page) => (await textesBruts(page)).map((t) => nbsp(t).replace(/\s+/g, ' ').trim());
async function blocVieFiche(page: Page) {
  const t = await textesFiche(page);
  const i = t.indexOf('Vie locale');
  expect(i).toBeGreaterThanOrEqual(0);
  return t.slice(i);
}
const LIMITES_VIE =
  "Commerces, restaurants traditionnels (hors restauration rapide) et services : recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. Culture et soins : temps en voiture, sans embouteillages, que la moitié des habitants ne dépasse pas. Soins : médecins de 65 ans ou moins, dentistes, infirmiers et kinés d'après la Drees (2024), comptés par rapport aux autres Français. Âge moyen : recensement 2023.";

/** `ouvrir` puis `ficheDeCarte` du test, avec le fichier de la vie locale servi 3 s après sa demande (route posée en dernier : elle gagne). */
async function ficheDeMontcherFichierLent(page: Page) {
  await servirFixture(page, { jeu: SIX_VIE });
  await page.route('**/data/vie-locale.json', async (r) => {
    await new Promise((fin) => setTimeout(fin, 3_000));
    await r.fulfill({ json: vieLocaleJson(SIX_VIE) });
  });
  await page.goto('/?loyer=1200');
  await expect(page.getByTestId('carte')).toHaveAttribute('data-carte-prete', '1', { timeout: 30_000 });
  const { centre } = vue(page, SIX_VIE);
  await page.mouse.click(centre(ID_DE.Montcher).x, centre(ID_DE.Montcher).y);
  await expect(fiche(page).getByRole('heading', { level: 2 })).toContainText('Montcher');
}

async function lireLaFiche(page: Page) {
  expect(await textesBruts(page)).toContain(`Restaurants${NB}: 9${NB}800`);
  expect(await blocVieFiche(page)).toEqual([
    'Vie locale',
    'Commerces : offre diversifiée (100)',
    'Restaurants : 9 800',
    'Services de proximité : offre diversifiée (100)',
    'Culture : offre culturelle diversifiée (100)',
    'Soins : bonne offre de soins (91)',
    'Âge moyen : 40,5 ans (France : 42,0)',
    LIMITES_VIE,
  ]);
}

test('avant la correction (sans attente), fichier lent : la lecture de la fiche tombe', async ({ page }) => {
  await ficheDeMontcherFichierLent(page);
  await expect(fiche(page)).toContainText('Ne passe pas tes critères');
  await lireLaFiche(page);
});

test('après la correction (attente de la ligne « Restaurants »), fichier lent : le test passe', async ({ page }) => {
  await ficheDeMontcherFichierLent(page);
  await expect(fiche(page)).toContainText('Ne passe pas tes critères');
  await expect(fiche(page).locator('dl > div', { hasText: /^Restaurants/ })).toBeVisible(); // le fichier de la vie locale est arrivé
  await lireLaFiche(page);
});
