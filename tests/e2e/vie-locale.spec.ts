import { expect, test, type Page, type Route } from '@playwright/test';
import cadreDeVie from '../../docs/specs/2026-10-14-cadre-de-vie/acceptance.json' with { type: 'json' };
import services from '../../docs/specs/2026-11-23-services/acceptance.json' with { type: 'json' };
import vieLocale from '../../docs/specs/2026-11-27-vie-locale/acceptance.json' with { type: 'json' };
import { servicesJson, servirFixture, vieLocaleJson, type Jeu } from './lib/carte';
import { voirCriteres, voirListe } from './lib/feuille';
import { lignes } from './lib/proches';

// Tranche vie-locale, sur la fixture « 6 communes » de services (celle de cadre-de-vie, tuiles de
// tests/fixtures/tuiles-immobilier/, étendue par les mairies, l'emploi et les temps des services), étendue par les six
// valeurs `vie_locale` de la fixture de vie-locale, prises par code INSEE (plan, « Fixtures »). vie-locale.json est fabriqué
// par tests/e2e/lib/carte.ts avec la fonction d'écriture de la page ; jamais le vrai fichier. Le jeu et les aides de
// services.spec.ts sont recopiés ici, jamais importés (Playwright refuse qu'un fichier de tests en importe un autre).
const tempsParCode = new Map(services.fixture.items.map((it) => [it.code_insee, { temps_services: it.temps_services, ile_sans_pont: it.ile_sans_pont }]));
const vieParCode = new Map(vieLocale.fixture.items.map((it) => [it.code_insee, { vie_locale: it.vie_locale }]));
/** Jeu « 6 communes · vie locale » ; le type `Jeu` de carte.ts ne connaît pas ces champs : conversion ici (accord du plan). */
const SIX_VIE = {
  items: cadreDeVie.fixture.items.map((it) => ({ ...it, ...tempsParCode.get(it.code_insee), ...vieParCode.get(it.code_insee) })),
  tuiles: new URL('../fixtures/tuiles-immobilier/', import.meta.url),
} as unknown as Jeu;

const nbsp = (t: string | null) => (t ?? '').replace(/ /g, ' ');
const adresse = (page: Page) => new URL(page.url()).pathname + new URL(page.url()).search;
const liste = (page: Page) => page.getByRole('region', { name: 'Les 10 premières' });
const reglagesZone = (page: Page) => page.getByRole('region', { name: 'Réglages' });
const prete = (page: Page) => expect(page.getByTestId('carte')).toHaveAttribute('data-carte-prete', '1');
/** Les lignes de la liste, « Rhinval (67) · 52 » (nom et score). */
const nomsEtScores = async (page: Page) => (await lignes(page)).map((l) => l.split(' · ').slice(1, 3).join(' · '));
async function listeEst(page: Page, compte: string, noms: string[]) {
  await voirListe(page);
  await expect(liste(page)).toContainText(compte);
  expect(await nomsEtScores(page)).toEqual(noms);
}
/** La liste de départ de la fixture (AC-1 de mairies, reprise par AC-1 de vie-locale) et celle d'AC-2 de vie-locale. */
const LISTE_DEPART = ['Terrebasse (23) · 65', 'Rhinval (67) · 52', 'Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9'];
const LISTE_COMMERCES_75 = ['Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9'];
/** AC-2 de services, « Médecin » à 10 min : Terrebasse (18 min) écartée. */
const LISTE_MEDECIN_10 = ['Rhinval (67) · 52', 'Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9'];

const INDISPONIBLE = 'Vie locale indisponible.';
/** Le contenu de la catégorie « Vie locale », par le bouton de son titre (aria-controls). */
async function categorieVie(page: Page) {
  const titre = reglagesZone(page).getByRole('heading', { level: 2, name: /^Vie locale/ }).getByRole('button');
  return { titre, contenu: page.locator(`[id="${await titre.getAttribute('aria-controls')}"]`) };
}
const caseMairie = (page: Page, nom: string) => reglagesZone(page).getByRole('group', { name: 'Mairie élue en 2026' }).getByRole('button', { name: nom, exact: true });
/** Une pastille de temps de « Services » (groupe nommé par sa ligne), « 10 min » (espace insécable). */
const tempsDe = (page: Page, ligne: string, minutes: number) =>
  reglagesZone(page).getByRole('group', { name: ligne, exact: true }).getByRole('button', { name: new RegExp(`^${minutes}\\smin$`) });

/**
 * Retient la demande de vie-locale.json (route posée après `servirFixture` : elle gagne) : l'état de la carte à ce moment,
 * et la réponse, envoyée ou mise en erreur quand le test le veut, sans délai réel.
 */
async function retenirVieLocale(page: Page, jeu: Jeu) {
  const r = { carteAuMoment: null as string | null, demandes: 0, route: null as Route | null };
  await page.route('**/data/vie-locale.json', async (route) => {
    r.route = route;
    r.carteAuMoment = await page.getByTestId('carte').getAttribute('data-carte-prete');
    r.demandes++; // en dernier : quand le test voit la demande, sa route est gardée
  });
  return {
    etat: r,
    repondre: () => r.route!.fulfill({ json: vieLocaleJson(jeu) }),
    echouer: () => r.route!.fulfill({ status: 500, body: '' }),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Tâche 2, hors critère (R71, plan « Chargement » et « Annonces ») : le fichier de la vie locale chargé par la page. AC-18
// (six lignes inactives, bloc de la fiche) est aux tâches 3 et 5.

test('R71 : sans `vie` dans l’adresse, vie-locale.json est demandé une seule fois, après la carte prête et sans attendre services.json ; la liste est là sans lui ; son arrivée ne change aucune annonce', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { annonces: string[] };
    w.annonces = [];
    const derniers = new Map<Element, string>();
    new MutationObserver(() => {
      for (const el of document.querySelectorAll('[role="status"], [role="alert"], [aria-live]')) {
        const t = el.textContent ?? '';
        if (derniers.get(el) !== t) {
          derniers.set(el, t);
          w.annonces.push(t);
        }
      }
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  });
  await servirFixture(page, { jeu: SIX_VIE });
  // services.json retenu lui aussi : la vie locale est demandée en parallèle, sans attendre sa réponse.
  let tempsRetenus: Route | null = null;
  await page.route('**/data/services.json', (r) => {
    tempsRetenus = r;
  });
  const v = await retenirVieLocale(page, SIX_VIE);
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(1);
  expect(v.etat.carteAuMoment).toBe('1');
  await expect.poll(() => tempsRetenus != null).toBe(true); // demandé, toujours sans réponse

  // La carte et la liste n'attendent pas le fichier ; la catégorie ne dit aucune erreur, la mairie se règle.
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
  await voirCriteres(page);
  const { contenu } = await categorieVie(page);
  await expect(contenu.getByRole('alert')).toHaveCount(0);
  await expect(contenu.getByRole('button', { name: 'Réessayer' })).toHaveCount(0);
  await expect(caseMairie(page, 'Gauche')).toBeEnabled();

  // Page au repos (indicateur de la carte parti, leçon 2026-10-16) avant de remettre le guetteur à zéro.
  await expect(page.getByTestId('message-carte')).toHaveText('');
  await page.evaluate(() => ((window as unknown as { annonces: string[] }).annonces = []));
  await v.repondre();
  await tempsRetenus!.fulfill({ json: servicesJson(SIX_VIE) });
  await expect(tempsDe(page, 'Médecin', 10)).toBeEnabled(); // les temps sont arrivés
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { annonces: string[] }).annonces)).toEqual([]);
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(v.etat.demandes).toBe(1);
  expect(adresse(page)).toBe('/?loyer=1200');
});

test('R71 : fichier de la vie locale en erreur, la catégorie dit « Vie locale indisponible. » et « Réessayer » sous son titre ; la mairie et « Services » marchent ; « Réessayer » relance lui seul et rend le focus au titre', async ({ page }) => {
  await servirFixture(page, { jeu: SIX_VIE });
  const v = await retenirVieLocale(page, SIX_VIE);
  const autres: string[] = [];
  page.on('request', (r) => r.url().includes('/data/') && !r.url().endsWith('/vie-locale.json') && autres.push(r.url()));
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(1);
  await v.echouer();

  await voirCriteres(page);
  const { titre, contenu } = await categorieVie(page);
  await expect(contenu.getByRole('alert')).toHaveText(INDISPONIBLE);
  // Sous le titre, avant « Mairie élue en 2026 ».
  const textes = (await contenu.locator('p, span, button').allTextContents()).map((x) => nbsp(x).trim());
  expect(textes.slice(0, 3)).toEqual([INDISPONIBLE, 'Réessayer', 'Mairie élue en 2026']);
  // Une seule erreur dans la page : ni la carte ni « Services » ne sont touchés.
  await expect(page.getByRole('alert')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Réessayer' })).toHaveCount(1);
  await expect(page.getByTestId('message-carte')).toHaveText('');

  // Le reste de la page marche : la liste, la mairie (active dans tous les états du fichier), « Services ».
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
  await voirCriteres(page);
  await caseMairie(page, 'Gauche').click();
  await expect(caseMairie(page, 'Gauche')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&mairie=gauche');
  await caseMairie(page, 'Gauche').click();
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200');
  await expect(tempsDe(page, 'Médecin', 10)).toBeEnabled();
  await tempsDe(page, 'Médecin', 10).click();
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&services=medecin:10');
  await listeEst(page, '4 communes passent tes critères', LISTE_MEDECIN_10);
  await voirCriteres(page);
  await expect(contenu.getByRole('alert')).toHaveText(INDISPONIBLE); // toujours en erreur
  const avant = autres.length;

  await contenu.getByRole('button', { name: 'Réessayer' }).click();
  await expect(titre).toBeFocused();
  await expect(titre).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => v.etat.demandes).toBe(2);
  await expect(contenu.getByRole('alert')).toHaveCount(0);
  await expect(contenu.getByRole('button', { name: 'Réessayer' })).toHaveCount(0);
  await v.repondre();
  await page.waitForTimeout(500);
  await expect(page.getByRole('alert')).toHaveCount(0); // rechargé : l'erreur ne revient pas
  await expect(titre).toBeFocused();
  expect(v.etat.demandes).toBe(2);
  expect(autres.length).toBe(avant); // aucune autre donnée redemandée
});

test('R71 : avec vie=commerces:75 dans l’adresse, la page attend le fichier avec les autres données (ni carte ni liste avant) ; la liste arrive directement filtrée, 3 communes', async ({ page }) => {
  await servirFixture(page, { jeu: SIX_VIE });
  // Une route à part (posée en dernier, elle gagne) : la carte n'existe pas avant le fichier, `retenirVieLocale` l'attendrait.
  let route: Route | null = null;
  let demandes = 0;
  await page.route('**/data/vie-locale.json', (r) => {
    route = r;
    demandes++;
  });
  await page.goto('/?loyer=1200&vie=commerces:75');
  await expect.poll(() => route != null).toBe(true);
  await page.waitForTimeout(500);
  await expect(page.getByTestId('carte')).toHaveCount(0);
  await expect(page.locator('#titre-liste')).toHaveCount(0); // ni affichée, ni cachée dans un onglet
  await route!.fulfill({ json: vieLocaleJson(SIX_VIE) });
  await prete(page);
  await listeEst(page, '3 communes passent tes critères', LISTE_COMMERCES_75);
  expect(adresse(page)).toBe('/?loyer=1200&vie=commerces:75');
  // Arrivé avec les autres données : pas redemandé une fois la carte prête. (Le nombre de demandes à l'ouverture n'est pas
  // compté : le serveur de test est en mode strict de React, qui lance deux fois le chargement de la page.)
  const aLOuverture = demandes;
  await page.waitForTimeout(500);
  expect(demandes).toBe(aLOuverture);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

// Hors critère, en plus des quatre tests du plan (H140 d'emploi, « même erreur ») : avec `vie` dans l'adresse, le fichier
// fait partie du chargement de la page ; son erreur est celle de la page, pas celle de la catégorie.
test('R71 : avec `vie` dans l’adresse, même sans entrée valide, le fichier en erreur met la page en erreur (un seul « Réessayer ») ; rétabli, « Réessayer » ouvre la page', async ({ page }) => {
  await servirFixture(page, { jeu: SIX_VIE });
  let panne = true;
  let demandes = 0;
  await page.route('**/data/vie-locale.json', (r) => {
    demandes++;
    return panne ? r.fulfill({ status: 500, body: '' }) : r.fulfill({ json: vieLocaleJson(SIX_VIE) });
  });
  await page.goto('/?loyer=1200&vie=zzz:10');
  await expect(page.getByTestId('message-carte')).toContainText("La carte n'a pas pu se charger.");
  await expect(page.getByRole('button', { name: 'Réessayer' })).toHaveCount(1);
  await expect(page.getByText(INDISPONIBLE)).toHaveCount(0);
  const enPanne = demandes; // 2 sur le serveur de test (mode strict de React : chargement lancé deux fois), 1 en ligne

  panne = false;
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await prete(page);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
  expect(adresse(page)).toBe('/?loyer=1200'); // R70 : réécrite sans `vie`
  await page.waitForTimeout(500);
  expect(demandes).toBe(enPanne + 1); // « Réessayer » : une demande, avec les autres données ; aucune de plus une fois la carte prête
});

// Horloge simulée (leçon 2026-10-13-delai-long-horloge-playwright).
test('R71 : fichier de la vie locale sans réponse, « Vie locale indisponible. » à 15 s dans la catégorie (horloge simulée) ; la mairie reste active', async ({ page }) => {
  await page.clock.install();
  await servirFixture(page, { jeu: SIX_VIE });
  const v = await retenirVieLocale(page, SIX_VIE); // la demande reste sans réponse
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(1);
  // Le délai a commencé un peu avant cet instant t (la demande part dès la carte prête).
  const t = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(t + 1_000); // on est entre 1 s et 1 s + (t − départ) du délai
  await voirCriteres(page);
  const { contenu } = await categorieVie(page);
  await page.clock.runFor(13_000); // ≈ 14 s : encore en chargement
  await expect(contenu.getByRole('alert')).toHaveCount(0);
  await page.clock.runFor(2_000); // ≈ 16 s : en erreur
  await expect(contenu.getByRole('alert')).toHaveText(INDISPONIBLE);
  await page.clock.resume();
  await expect(contenu.getByRole('button', { name: 'Réessayer' })).toBeVisible();
  await expect(caseMairie(page, 'Gauche')).toBeEnabled();
  await expect(page.getByTestId('message-carte')).toHaveText(''); // la page, elle, n'est pas en erreur
  expect(v.etat.demandes).toBe(1);
});
