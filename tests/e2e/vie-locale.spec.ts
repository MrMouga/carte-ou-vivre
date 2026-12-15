import { expect, test, type Locator, type Page, type Route } from '@playwright/test';
import cadreDeVie from '../../docs/specs/2026-10-14-cadre-de-vie/acceptance.json' with { type: 'json' };
import services from '../../docs/specs/2026-11-23-services/acceptance.json' with { type: 'json' };
import vieLocale from '../../docs/specs/2026-11-27-vie-locale/acceptance.json' with { type: 'json' };
import { ouvrir, servicesJson, servirFixture, vieLocaleJson, vue, type Jeu } from './lib/carte';
import { amenerEnBas, mobile, onglet, voirCriteres, voirListe } from './lib/feuille';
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
  // Sous le titre, avant la première des six lignes (tâche 3 : elles viennent devant « Mairie élue en 2026 », H211).
  const textes = (await contenu.locator('p, span, button').allTextContents()).map((x) => nbsp(x).trim());
  expect(textes.slice(0, 3)).toEqual([INDISPONIBLE, 'Réessayer', 'Commerces']);
  expect(textes.indexOf('Mairie élue en 2026')).toBeGreaterThan(2);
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

// ---------------------------------------------------------------------------------------------------------------------
// Tâche 3 : la catégorie à six lignes (R64, H211, H212) et « Commerces » de bout en bout (R68) : AC-1, AC-2, AC-3. Les
// autres lignes, l'adresse ouverte par un lien, les mentions et le téléphone au toucher sont en tâche 4 ; le bloc de la
// fiche en tâche 5.

/** R64, AC-1 : les six lignes dans l'ordre, leur titre visible (H212) et leurs trois pastilles. */
const LIGNES: { nom: string; titre?: string; pastilles: string[] }[] = [
  { nom: 'Commerces', pastilles: ['Limitée', 'Satisfaisante', 'Diversifiée'] },
  { nom: 'Restaurants', titre: 'Au moins', pastilles: ['1', '3', '10'] },
  { nom: 'Services de proximité', pastilles: ['Limitée', 'Satisfaisante', 'Diversifiée'] },
  { nom: 'Culture', pastilles: ['Limitée', 'Satisfaisante', 'Diversifiée'] },
  { nom: 'Soins', pastilles: ['Limitée', 'Satisfaisante', 'Bonne'] },
  { nom: 'Âge moyen', titre: 'Sous', pastilles: ['38 ans', '42 ans', '50 ans'] },
];
/** Le groupe d'une ligne, nommé exactement par son titre (« Services de proximité » n'est pas « Services »). */
const groupeVie = (page: Page, ligne: string) => reglagesZone(page).getByRole('group', { name: ligne, exact: true });
/** Une pastille d'une ligne, par son libellé entier (« Diversifiée » contient « Divers », « 10 » est dans « 10 min »). */
const pastilleVie = (page: Page, ligne: string, nom: string) => groupeVie(page, ligne).getByRole('button', { name: nom, exact: true });
/** Les pastilles cochées de toute la catégorie (six lignes et mairie). */
const cocheesVie = async (page: Page) => (await (await categorieVie(page)).contenu.getByRole('button', { pressed: true }).allTextContents()).map(nbsp);
/** Coche ou décoche une pastille, une fois le fichier de la vie locale arrivé (elle doit être active). */
async function toucher(bouton: Locator) {
  await voirCriteres(bouton.page());
  await expect(bouton).toBeEnabled();
  await bouton.click();
}
const fiche = (page: Page) => page.getByRole('region', { name: /\(\w+\)$/ }); // \w : départements 2A et 2B
const raisonsFiche = async (page: Page) => (await fiche(page).getByRole('listitem').allTextContents()).map(nbsp);
const ID_DE: Record<string, string> = Object.fromEntries(vieLocale.fixture.items.map((it) => [it.nom, it.id]));
/**
 * Ouvre la fiche d'une commune sur la carte (une commune écartée n'est pas dans la liste). L'adresse est rouverte d'abord :
 * les points de `vue()` sont ceux de la vue d'ouverture (leçon 2026-10-19-clic-sur-la-carte-apres-un-choix-de-commune).
 */
async function ficheDeCarte(page: Page, nom: string, jeu: Jeu = SIX_VIE) {
  const u = new URL(page.url());
  await ouvrir(page, u.pathname + u.search, { jeu });
  const { centre } = vue(page, jeu);
  await page.mouse.click(centre(ID_DE[nom]).x, centre(ID_DE[nom]).y);
  await expect(fiche(page).getByRole('heading', { level: 2 })).toContainText(nom);
}

test('AC-1 / : /?loyer=1200 ; « Vie locale », ouverte, suit « Cadre de vie » ; six lignes dans l’ordre, groupes nommés par leur titre, « Au moins » et « Sous », puis « Mairie élue en 2026 » ; aucune pastille cochée ; 5 communes, Terrebasse (23) 65 en tête ; repliée, « Peu importe »', async ({ page }) => {
  await ouvrir(page, '/', { jeu: SIX_VIE });
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200');
  const titres = (await reglagesZone(page).getByRole('heading', { level: 2 }).allTextContents()).map((t) => nbsp(t).trim());
  expect(titres.indexOf('Vie locale')).toBe(titres.indexOf('Cadre de vie') + 1);
  const { titre, contenu } = await categorieVie(page);
  await expect(titre).toHaveAttribute('aria-expanded', 'true');

  // L'ordre de ce qu'on lit : titre de ligne, titre visible « Au moins » ou « Sous », pastilles ; puis la mairie.
  const textes = (await contenu.locator('span, button').allTextContents()).map((t) => nbsp(t).trim());
  expect(textes).toEqual([
    'Commerces', 'Limitée', 'Satisfaisante', 'Diversifiée',
    'Restaurants', 'Au moins', '1', '3', '10',
    'Services de proximité', 'Limitée', 'Satisfaisante', 'Diversifiée',
    'Culture', 'Limitée', 'Satisfaisante', 'Diversifiée',
    'Soins', 'Limitée', 'Satisfaisante', 'Bonne',
    'Âge moyen', 'Sous', '38 ans', '42 ans', '50 ans',
    'Mairie élue en 2026', 'Gauche', 'Divers', 'Centre', 'Droite', 'Extrême droite', 'Sans étiquette',
  ]);
  await expect(contenu.getByText('Au moins', { exact: true })).toBeVisible();
  await expect(contenu.getByText('Sous', { exact: true })).toBeVisible();
  // Chaque ligne est un groupe nommé par son titre, dans l'ordre du document ; la mairie vient après.
  const groupes = await contenu.getByRole('group').evaluateAll((els) =>
    els.map((g) => g.getAttribute('aria-label') ?? document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent),
  );
  expect(groupes).toEqual(['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen', 'Mairie élue en 2026']);
  for (const l of LIGNES) {
    await expect(groupeVie(page, l.nom)).toHaveCount(1);
    expect((await groupeVie(page, l.nom).getByRole('button').allTextContents()).map(nbsp)).toEqual(l.pastilles);
    for (const p of l.pastilles) await expect(pastilleVie(page, l.nom, p)).toHaveAttribute('aria-pressed', 'false');
  }
  // Aucune pastille cochée, mairie comprise ; le fichier arrivé, les six lignes se règlent.
  expect(await cocheesVie(page)).toEqual([]);
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toBeEnabled();

  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
  await voirCriteres(page);
  await titre.click();
  await expect(titre).toHaveAttribute('aria-expanded', 'false');
  expect(nbsp(await titre.textContent())).toBe('Vie localePeu importe');
  await expect(contenu).toBeHidden();
});

test('AC-2 /?loyer=1200, « Diversifiée » pour « Commerces » : vie=commerces:75, 3 communes (Portmer 46, Grandeville 31, Quaibleu 9, scores inchangés) ; raison de Terrebasse ; repliée, « 1 choix »', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Commerces', 'Diversifiée'));
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=commerces:75');
  expect(await cocheesVie(page)).toEqual(['Diversifiée']);
  await listeEst(page, '3 communes passent tes critères', LISTE_COMMERCES_75);

  await voirCriteres(page);
  const { titre } = await categorieVie(page);
  await titre.click();
  await expect(titre).toHaveAttribute('aria-expanded', 'false');
  expect(nbsp(await titre.textContent())).toBe('Vie locale1 choix');

  await ficheDeCarte(page, 'Terrebasse');
  expect(await raisonsFiche(page)).toContain('Commerces 60 : sous ton niveau « Diversifiée » (75)');
  expect(adresse(page)).toBe('/?loyer=1200&vie=commerces:75');
});

test('AC-3 /?loyer=1200&vie=commerces:75, « Satisfaisante » puis « Limitée » pour « Commerces » : commerces:60 (« Diversifiée » décochée, 5 communes, Terrebasse à 60 passe), commerces:30 (mêmes 5 communes) ; « Limitée » encore : /?loyer=1200', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200&vie=commerces:75', { jeu: SIX_VIE });
  await voirCriteres(page);
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toHaveAttribute('aria-pressed', 'true');
  await listeEst(page, '3 communes passent tes critères', LISTE_COMMERCES_75);

  await toucher(pastilleVie(page, 'Commerces', 'Satisfaisante'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=commerces:60');
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toHaveAttribute('aria-pressed', 'false');
  expect(await cocheesVie(page)).toEqual(['Satisfaisante']);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);

  await toucher(pastilleVie(page, 'Commerces', 'Limitée'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=commerces:30');
  expect(await cocheesVie(page)).toEqual(['Limitée']);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);

  // Toucher la pastille cochée la décoche (H212).
  await toucher(pastilleVie(page, 'Commerces', 'Limitée'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200');
  expect(await cocheesVie(page)).toEqual([]);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
});

// Hors critère (R71, plan tâche 3, sortie 2) : les six lignes dépendent du fichier, pas la mairie. AC-18 entier (avec le
// bloc de la fiche) est en tâche 5.
test('R71 : les 18 pastilles des six lignes sont inactives tant que le fichier n’est pas arrivé, puis en erreur ; la mairie reste active ; le fichier reçu, elles s’activent', async ({ page }) => {
  await servirFixture(page, { jeu: SIX_VIE });
  const v = await retenirVieLocale(page, SIX_VIE);
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(1);
  await voirCriteres(page);
  const { contenu } = await categorieVie(page);
  /** Pour chaque pastille des six lignes, dans l'ordre : inactive ou non. */
  const inactives = async () =>
    (await Promise.all(LIGNES.map((l) => groupeVie(page, l.nom).getByRole('button').evaluateAll((bs) => bs.map((b) => (b as HTMLButtonElement).disabled))))).flat();

  // En chargement.
  expect(await inactives()).toEqual(Array(18).fill(true));
  await expect(caseMairie(page, 'Gauche')).toBeEnabled();
  // En erreur.
  await v.echouer();
  await expect(contenu.getByRole('alert')).toHaveText(INDISPONIBLE);
  expect(await inactives()).toEqual(Array(18).fill(true));
  await expect(caseMairie(page, 'Gauche')).toBeEnabled();
  expect(adresse(page)).toBe('/?loyer=1200');
  // « Réessayer », puis le fichier : les six lignes se règlent.
  await contenu.getByRole('button', { name: 'Réessayer' }).click();
  await expect.poll(() => v.etat.demandes).toBe(2);
  expect(await inactives()).toEqual(Array(18).fill(true));
  await v.repondre();
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toBeEnabled();
  expect(await inactives()).toEqual(Array(18).fill(false));
  await toucher(pastilleVie(page, 'Commerces', 'Diversifiée'));
  await listeEst(page, '3 communes passent tes critères', LISTE_COMMERCES_75);
});

// Hors critère (plan tâche 3, sortie 4) : deux lignes de vie locale peuvent écarter la même commune ; la clé d'une raison
// porte sa ligne. Le serveur de test (mode développement de React) écrit une erreur dans la console pour deux clés égales.
test('Fiche : /?loyer=1200&vie=commerces:75,restaurants:10, Terrebasse a deux raisons de vie locale, chacune avec sa clé (aucun avertissement de clé dans la console)', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await ouvrir(page, '/?loyer=1200&vie=commerces:75,restaurants:10', { jeu: SIX_VIE });
  await ficheDeCarte(page, 'Terrebasse');
  const r = await raisonsFiche(page);
  const [c, n] = ['Commerces 60 : sous ton niveau « Diversifiée » (75)', 'Restaurants 2 : sous ton minimum de 10'].map((x) => r.indexOf(x));
  expect(c).toBeGreaterThanOrEqual(0);
  expect(n).toBe(c + 1);
  expect(erreurs.filter((e) => /same key/.test(e))).toEqual([]);
});

// Hors critère (H226, conditions d'arrêt de la tâche 3) : la hauteur que les six lignes ajoutent au panneau du téléphone,
// et la place des libellés dans leurs pastilles à 375 px. Avant la tâche, « Mairie élue en 2026 » commençait en haut du
// contenu de la catégorie : sa distance au haut du contenu est la hauteur ajoutée (six lignes, écarts et filet).
test('H226 : à 390 px, les six lignes et leur filet ajoutent au plus 350 px à « Vie locale » ; à 375 px, aucun libellé de pastille coupé ni sur deux lignes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await voirCriteres(page);
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toBeEnabled();
  const { contenu } = await categorieVie(page);
  const ajoutee = async () => (await reglagesZone(page).getByText('Mairie élue en 2026', { exact: true }).boundingBox())!.y - (await contenu.boundingBox())!.y;
  const a390 = await ajoutee();
  expect(a390).toBeGreaterThan(0);
  expect(a390).toBeLessThanOrEqual(350);

  await page.setViewportSize({ width: 375, height: 667 });
  expect(await ajoutee()).toBeLessThanOrEqual(350);
  for (const l of LIGNES) {
    const mesures = await groupeVie(page, l.nom).getByRole('button').evaluateAll((bs) =>
      bs.map((b) => {
        const texte = document.createRange();
        texte.selectNodeContents(b);
        const s = getComputedStyle(b);
        return {
          libelle: b.textContent,
          lignes: texte.getClientRects().length,
          largeur: texte.getBoundingClientRect().width,
          place: b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight),
        };
      }),
    );
    expect(mesures).toHaveLength(3);
    for (const m of mesures) {
      expect(m.lignes, `${l.nom} · ${m.libelle} : sur une ligne`).toBe(1);
      expect(m.largeur, `${l.nom} · ${m.libelle} : ${m.largeur} px pour ${m.place}`).toBeLessThanOrEqual(m.place);
    }
  }
});

// ---------------------------------------------------------------------------------------------------------------------
// Tâche 4 : les cinq autres lignes de bout en bout (R68 : AC-4, AC-5, AC-6, AC-8), plusieurs lignes avec la mairie (AC-9),
// l'adresse ouverte par un lien (R70 : AC-16), les mentions (R70, H225 : AC-17), le téléphone au toucher (R64 : AC-19) et
// l'ordre des raisons (H222). Le bloc « Vie locale » de la fiche est en tâche 5.

/** AC-5, AC-6 : Terrebasse seule écartée (Services de proximité 40, Culture 36). */
const LISTE_SANS_TERREBASSE = ['Rhinval (67) · 52', 'Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9'];
/** Rouvre l'adresse courante : la fiche se ferme, le panneau revient (au téléphone, l'onglet « Critères »). */
const rouvrir = (page: Page) => ouvrir(page, adresse(page), { jeu: SIX_VIE });

test('AC-4 /?loyer=1200, « 3 » pour « Restaurants » : vie=restaurants:3, 4 communes, Rhinval (3, égal au minimum) passe ; raison de Terrebasse ; « 10 » : vie=restaurants:10, 3 communes, raison de Rhinval', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Restaurants', '3'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=restaurants:3');
  expect(await cocheesVie(page)).toEqual(['3']);
  await listeEst(page, '4 communes passent tes critères', ['Rhinval (67) · 52', 'Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9']);
  await ficheDeCarte(page, 'Terrebasse');
  expect(await raisonsFiche(page)).toContain('Restaurants 2 : sous ton minimum de 3');

  await rouvrir(page);
  await toucher(pastilleVie(page, 'Restaurants', '10'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=restaurants:10');
  expect(await cocheesVie(page)).toEqual(['10']);
  await listeEst(page, '3 communes passent tes critères', ['Portmer (17) · 46', 'Grandeville (33) · 31', 'Quaibleu (13) · 9']);
  await ficheDeCarte(page, 'Rhinval');
  expect(await raisonsFiche(page)).toContain('Restaurants 3 : sous ton minimum de 10');
});

test('AC-5 /?loyer=1200, « Limitée » puis « Satisfaisante » pour « Services de proximité » : vie=services:30, 5 communes (Terrebasse à 40 passe) ; vie=services:60, 4 communes, raison de Terrebasse', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Services de proximité', 'Limitée'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=services:30');
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);

  await toucher(pastilleVie(page, 'Services de proximité', 'Satisfaisante'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=services:60');
  expect(await cocheesVie(page)).toEqual(['Satisfaisante']);
  await listeEst(page, '4 communes passent tes critères', LISTE_SANS_TERREBASSE);
  await ficheDeCarte(page, 'Terrebasse');
  expect(await raisonsFiche(page)).toContain('Services de proximité 40 : sous ton niveau « Satisfaisante » (60)');
});

test('AC-6 /?loyer=1200, « Satisfaisante » pour « Culture » : vie=culture:60, 4 communes (Rhinval 52, Portmer 46, Grandeville 31, Quaibleu 9) ; raison de Terrebasse', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Culture', 'Satisfaisante'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=culture:60');
  expect(await cocheesVie(page)).toEqual(['Satisfaisante']);
  await listeEst(page, '4 communes passent tes critères', LISTE_SANS_TERREBASSE);
  await ficheDeCarte(page, 'Terrebasse');
  expect(await raisonsFiche(page)).toContain('Culture 36 : sous ton niveau « Satisfaisante » (60)');
});

test('AC-8 /?loyer=1200, « 42 ans » pour « Âge moyen » : vie=age:42, 2 communes (Rhinval, Grandeville) ; Quaibleu (42,0, égal) et Portmer écartées ; « 50 ans » : vie=age:50, 5 communes', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Âge moyen', '42 ans'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=age:42');
  expect(await cocheesVie(page)).toEqual(['42 ans']);
  await listeEst(page, '2 communes passent tes critères', ['Rhinval (67) · 52', 'Grandeville (33) · 31']);
  await ficheDeCarte(page, 'Quaibleu');
  expect(await raisonsFiche(page)).toContain('Âge moyen 42,0 ans : au-dessus de ton plafond de 42 ans');
  await ficheDeCarte(page, 'Portmer');
  expect(await raisonsFiche(page)).toContain('Âge moyen 43,4 ans : au-dessus de ton plafond de 42 ans');

  await rouvrir(page);
  await toucher(pastilleVie(page, 'Âge moyen', '50 ans'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=age:50');
  expect(await cocheesVie(page)).toEqual(['50 ans']);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
});

test('AC-9 /?loyer=1200&mairie=gauche, « Satisfaisante » (Commerces), « 10 » (Restaurants), « 50 ans » (Âge moyen) : vie=commerces:60,restaurants:10,age:50 après mairie, 1 commune (Grandeville 31) ; repliée « 4 choix » ; Terrebasse : mairie puis restaurants, ni commerces ni âge', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200&mairie=gauche', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Commerces', 'Satisfaisante'));
  await toucher(pastilleVie(page, 'Restaurants', '10'));
  await toucher(pastilleVie(page, 'Âge moyen', '50 ans'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&mairie=gauche&vie=commerces:60,restaurants:10,age:50');
  expect(await cocheesVie(page)).toEqual(['Satisfaisante', '10', '50 ans', 'Gauche']);
  await listeEst(page, '1 commune passe tes critères', ['Grandeville (33) · 31']);

  await voirCriteres(page);
  const { titre } = await categorieVie(page);
  await titre.click();
  await expect(titre).toHaveAttribute('aria-expanded', 'false');
  expect(nbsp(await titre.textContent())).toBe('Vie locale4 choix');

  await ficheDeCarte(page, 'Terrebasse');
  const r = await raisonsFiche(page);
  const mairie = r.indexOf('Mairie : sans étiquette, hors des mairies choisies');
  expect(mairie).toBeGreaterThanOrEqual(0);
  expect(r.indexOf('Restaurants 2 : sous ton minimum de 10')).toBe(mairie + 1);
  expect(r.filter((x) => /^(Commerces|Âge moyen)\b/.test(x))).toEqual([]);
});

test('AC-16 trois liens : vie=age:42,age:50,commerces:50,bars:3 → vie=age:42 (seule « 42 ans » cochée) ; metier=V1X80&vie=restaurants:3&mairie=gauche → mairie, vie, metier (infirmiers connus de la page) ; vie=soins:10 → /?loyer=1200, rien de coché', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200&vie=age:42,age:50,commerces:50,bars:3', { jeu: SIX_VIE });
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=age:42');
  await voirCriteres(page);
  expect(await cocheesVie(page)).toEqual(['42 ans']);
  await expect(pastilleVie(page, 'Âge moyen', '42 ans')).toHaveAttribute('aria-pressed', 'true');

  // La page connaît V1X80 : emploi.json de la fixture d'emploi (servi par servirFixture), où c'est le code des infirmiers ;
  // le métier est affiché par son libellé (un code inconnu serait retiré au chargement, R48 d'emploi).
  await ouvrir(page, '/?loyer=1200&metier=V1X80&vie=restaurants:3&mairie=gauche', { jeu: SIX_VIE });
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80');
  await voirCriteres(page);
  await expect(reglagesZone(page).getByRole('button', { name: 'Retirer Infirmiers et sages-femmes', exact: true })).toBeVisible();
  expect(await cocheesVie(page)).toEqual(['3', 'Gauche']);

  await ouvrir(page, '/?loyer=1200&vie=soins:10', { jeu: SIX_VIE });
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200');
  await voirCriteres(page);
  expect(await cocheesVie(page)).toEqual([]);
});

/** H225, mot pour mot. */
const MENTIONS_VIE = [
  'Commerces, restaurants, services et lieux culturels : Insee, base permanente des équipements 2025 (fichier du 02/11/2026)',
  "Accès aux soins : Drees, indicateur d'accessibilité potentielle localisée 2024 (publié le 22/07/2026)",
  'Âge moyen : Insee, recensement de la population 2023',
];
/** Quelques mentions des tranches précédentes, toujours là (loyer-mer, services, recherche-et-mer). */
const MENTIONS_AVANT = [
  'Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin',
  "Temps d'accès aux services : Insee, base permanente des équipements, distancier Metric-OSRM, © les contributeurs d'OpenStreetMap et du projet OSRM (équipements 2025)",
  'Gares grandes lignes : horaires SNCF (licence ODbL), temps depuis la mairie calculés avec openrouteservice, © OpenStreetMap contributors',
  'Codes postaux : La Poste, base officielle des codes postaux (fichier du 17/11/2026)',
  "Temps jusqu'à la mer : calculés avec openrouteservice, © OpenStreetMap contributors",
];

test('AC-17 /?loyer=1200 : les trois mentions de la vie locale, avec celles des tranches précédentes, en bas du panneau de réglages (bureau) ou des onglets « Critères » et « Les 10 premières » (390 px)', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  const lire = async (mentions: Locator) => {
    for (const t of [...MENTIONS_VIE, ...MENTIONS_AVANT]) await expect(mentions).toContainText(t);
    await mentions.scrollIntoViewIfNeeded();
    await expect(mentions).toBeInViewport();
  };
  if (!mobile(page)) {
    // En bureau : dans le panneau de réglages, en dernier avant le compte collé (R63 de recherche-et-mer).
    const mentions = reglagesZone(page).getByRole('contentinfo');
    await expect(mentions).toHaveCount(1);
    await lire(mentions);
    expect(await mentions.evaluate((el) => [el.nextElementSibling?.getAttribute('role'), el.nextElementSibling?.nextElementSibling == null])).toEqual(['status', true]);
    return;
  }
  // À 390 px : au bas de chacun des deux onglets, dernier élément de l'onglet.
  for (const nom of ['Critères', 'Les 10 premières'] as const) {
    await onglet(page, nom).click();
    const panneau = page.getByRole('tabpanel', { name: nom });
    await expect(panneau).toBeVisible();
    const mentions = panneau.getByRole('contentinfo');
    await expect(mentions).toHaveCount(1);
    await lire(mentions);
    expect(await mentions.evaluate((el) => el.parentElement!.lastElementChild === el)).toBe(true);
  }
});

// Hors critère (plan, tâche 4 ; H222) : les raisons de vie locale, dans l'ordre des lignes, chacune avec sa clé.
test('H222 : /?loyer=1200&vie=commerces:75,restaurants:3,age:42, fiche de Terrebasse : « Commerces 60… », « Restaurants 2… », « Âge moyen 47,8 ans… », dans cet ordre, sans avertissement de clé dans la console', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await ouvrir(page, '/?loyer=1200&vie=commerces:75,restaurants:3,age:42', { jeu: SIX_VIE });
  await ficheDeCarte(page, 'Terrebasse');
  const r = await raisonsFiche(page);
  const attendues = [
    'Commerces 60 : sous ton niveau « Diversifiée » (75)',
    'Restaurants 2 : sous ton minimum de 3',
    'Âge moyen 47,8 ans : au-dessus de ton plafond de 42 ans',
  ];
  const debut = r.indexOf(attendues[0]);
  expect(debut).toBeGreaterThanOrEqual(0);
  expect(r.slice(debut, debut + 3)).toEqual(attendues);
  expect(erreurs.filter((e) => /same key/.test(e))).toEqual([]);
});

// ---------------------------------------------------------------------------------------------------------------------
// Tâche 5 : le bloc « Vie locale » de la fiche (R69, H221) et ses états (R71) : AC-7, AC-10, AC-15, AC-18 ; hors critère,
// les milliers (R69), les valeurs entre parenthèses d'AC-6 à AC-9 lues dans la fiche, et la fiche longue en bureau.

/** L'espace insécable (U+00A0), écrite par son code pour qu'on la voie. */
const NB = String.fromCharCode(0xa0);
/** H221, mot pour mot (insécables remises en espaces). */
const LIMITES_VIE =
  "Commerces, restaurants traditionnels (hors restauration rapide) et services : recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. Culture et soins : temps en voiture, sans embouteillages, que la moitié des habitants ne dépasse pas. Soins : médecins de 65 ans ou moins, dentistes, infirmiers et kinés d'après la Drees (2024), comptés par rapport aux autres Français. Âge moyen : recensement 2023.";
/** AC-15 : les six lignes de Portmer, dans l'ordre de R69. */
const VIE_PORTMER = [
  'Commerces : offre diversifiée (90)',
  'Restaurants : 12',
  'Services de proximité : offre diversifiée (85)',
  'Culture : offre culturelle diversifiée (83)',
  'Soins : offre de soins satisfaisante (67)',
  'Âge moyen : 43,4 ans (France : 42,0)',
];
/**
 * Les textes de la fiche dans l'ordre du document, tels qu'écrits (titres, paragraphes, lignes de liste et lignes de
 * listes de définitions) ; `textesFiche` les donne avec les insécables remises en espaces.
 */
const textesBruts = (page: Page) => fiche(page).locator('h3, p, li, dl > div').allTextContents();
const textesFiche = async (page: Page) => (await textesBruts(page)).map((t) => nbsp(t).replace(/\s+/g, ' ').trim());
/** Le bloc « Vie locale » de la fiche : de son titre à la fin de la fiche (le dernier bloc, R69). */
async function blocVieFiche(page: Page) {
  const t = await textesFiche(page);
  const i = t.indexOf('Vie locale');
  expect(i).toBeGreaterThanOrEqual(0);
  return t.slice(i);
}
/** Ouvre la fiche de `nom` depuis la liste (390 px : son onglet), puis attend qu'elle soit affichée. */
async function ficheDeListe(page: Page, nom: string) {
  await voirListe(page);
  await liste(page).getByRole('button', { name: new RegExp(` ${nom} \\(`) }).click();
  await expect(fiche(page).getByRole('heading', { level: 2 })).toContainText(nom);
}
const retour = (page: Page) => fiche(page).getByRole('button', { name: '← Les 10 premières' }).click();
/** Pour chaque pastille des six lignes, dans l'ordre : inactive ou non. */
const pastillesInactives = async (page: Page) =>
  (await Promise.all(LIGNES.map((l) => groupeVie(page, l.nom).getByRole('button').evaluateAll((bs) => bs.map((b) => (b as HTMLButtonElement).disabled))))).flat();

/**
 * Variante « cas sûrs » (AC-10) : celle de services (îles de Portmer et Montcher, population 0 et temps vides de
 * Terrebasse, Quaibleu en 2B), où Terrebasse prend aussi les six valeurs vides de la variante de vie-locale.
 */
const VARIANTE_SERVICES = services.fixture.variante_cas_surs as unknown as Record<string, Record<string, unknown>>;
const VARIANTE_VIE = vieLocale.fixture.variante_cas_surs as unknown as Record<string, Record<string, unknown>>;
const CAS_SURS_VIE = {
  ...SIX_VIE,
  items: SIX_VIE.items.map((it) => {
    const id = (it as unknown as { id: string }).id;
    const [s, v] = [VARIANTE_SERVICES[id], VARIANTE_VIE[id]];
    if (!s && !v) return it;
    const { departement, ...reste } = (s ?? {}) as { departement?: string };
    return { ...it, ...reste, ...(departement ? { dep: departement } : {}), ...v };
  }),
} as unknown as Jeu;

test('AC-7 /?loyer=1200, « Satisfaisante » pour « Soins » : vie=soins:60, 4 communes (Rhinval sans chiffre passe, sans raison ; fiche « Soins : pas de chiffre ») ; « Bonne » : vie=soins:75, 2 communes (Rhinval, Grandeville) ; raisons de Quaibleu, Portmer, Terrebasse', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await toucher(pastilleVie(page, 'Soins', 'Satisfaisante'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=soins:60');
  expect(await cocheesVie(page)).toEqual(['Satisfaisante']);
  await listeEst(page, '4 communes passent tes critères', LISTE_SANS_TERREBASSE);
  await ficheDeListe(page, 'Rhinval');
  expect(await blocVieFiche(page)).toContain('Soins : pas de chiffre');
  await expect(fiche(page)).not.toContainText('Ne passe pas tes critères'); // elle passe, sans raison
  expect((await raisonsFiche(page)).filter((r) => r.startsWith('Soins') && r.includes('niveau'))).toEqual([]);

  await rouvrir(page);
  await toucher(pastilleVie(page, 'Soins', 'Bonne'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=soins:75');
  expect(await cocheesVie(page)).toEqual(['Bonne']);
  await listeEst(page, '2 communes passent tes critères', ['Rhinval (67) · 52', 'Grandeville (33) · 31']);
  for (const [nom, raison] of [
    ['Quaibleu', 'Soins 74 : sous ton niveau « Bonne » (75)'],
    ['Portmer', 'Soins 67 : sous ton niveau « Bonne » (75)'],
    ['Terrebasse', 'Soins 36 : sous ton niveau « Bonne » (75)'],
  ]) {
    await ficheDeCarte(page, nom);
    expect(await raisonsFiche(page)).toContain(raison);
  }
});

test('AC-10 cas sûrs (Terrebasse population 0), /?loyer=1200 : fiche de Terrebasse, six « pas de chiffre » ; « Limitée » pour « Commerces » : Terrebasse écartée, « Commerces : pas de chiffre, commune sans habitant », 4 communes', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: CAS_SURS_VIE });
  await ficheDeListe(page, 'Terrebasse');
  expect(await blocVieFiche(page)).toEqual([
    'Vie locale',
    'Commerces : pas de chiffre',
    'Restaurants : pas de chiffre',
    'Services de proximité : pas de chiffre',
    'Culture : pas de chiffre',
    'Soins : pas de chiffre',
    'Âge moyen : pas de chiffre',
    LIMITES_VIE,
  ]);

  await ouvrir(page, '/?loyer=1200', { jeu: CAS_SURS_VIE });
  await toucher(pastilleVie(page, 'Commerces', 'Limitée'));
  await expect.poll(() => adresse(page)).toBe('/?loyer=1200&vie=commerces:30');
  await voirListe(page);
  await expect(liste(page)).toContainText('4 communes passent tes critères');
  expect((await nomsEtScores(page)).filter((l) => l.startsWith('Terrebasse'))).toEqual([]);
  await ficheDeCarte(page, 'Terrebasse', CAS_SURS_VIE);
  expect(await raisonsFiche(page)).toContain('Commerces : pas de chiffre, commune sans habitant');
});

test('AC-15 /?loyer=1200 : fiche de Portmer, après « Services en voiture », « Vie locale », ses six lignes dans l’ordre et la phrase des limites ; fiche de Rhinval', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await ficheDeListe(page, 'Portmer');
  await expect(fiche(page)).toContainText('Médecin : 4 min'); // les deux fichiers sont arrivés
  await expect(fiche(page)).toContainText('Commerces : offre diversifiée (90)');
  const t = await textesFiche(page);
  const [services, limitesServices, vie] = [t.indexOf('Services en voiture'), t.findIndex((x) => x.startsWith('Temps en voiture')), t.indexOf('Vie locale')];
  expect(services).toBeGreaterThanOrEqual(0);
  expect(limitesServices).toBeGreaterThan(services);
  expect(vie).toBeGreaterThan(limitesServices); // après le bloc « Services en voiture », sa phrase des limites comprise
  expect(t.slice(vie)).toEqual(['Vie locale', ...VIE_PORTMER, LIMITES_VIE]);
  // H221, R69 : espace insécable avant « : » (lignes et phrase), avant « ans » ; aucune espace ordinaire devant « : ».
  const brut = (await textesBruts(page)).slice(vie);
  expect(brut[1]).toBe(`Commerces${NB}: offre diversifiée (90)`);
  expect(brut[6]).toBe(`Âge moyen${NB}: 43,4${NB}ans (France${NB}: 42,0)`);
  for (const x of brut) expect(x).not.toMatch(/ :/);
  await retour(page);

  await ficheDeListe(page, 'Rhinval');
  const rhinval = await blocVieFiche(page);
  for (const l of ['Commerces : offre satisfaisante (65)', 'Restaurants : 3', 'Soins : pas de chiffre', 'Âge moyen : 39,6 ans (France : 42,0)']) expect(rhinval).toContain(l);
});

test('AC-18 fichier retardé : carte et liste (5 communes) avant lui, six lignes inactives, fiche de Portmer « Chargement de la vie locale… » ; reçu : pastilles actives, six lignes ; en erreur : catégorie et fiche « Vie locale indisponible. » et « Réessayer », qui le recharge ; avec vie=commerces:75, la liste n’arrive qu’avec le fichier, 3 communes', async ({ page }) => {
  await servirFixture(page, { jeu: SIX_VIE });
  const v = await retenirVieLocale(page, SIX_VIE); // posée après servirFixture : elle gagne

  // 1. Le fichier retardé : la carte et la liste sont là, les six lignes inactives, la fiche attend.
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(1);
  await listeEst(page, '5 communes passent tes critères', LISTE_DEPART);
  await voirCriteres(page);
  expect(await pastillesInactives(page)).toEqual(Array(18).fill(true));
  await ficheDeListe(page, 'Portmer');
  expect(await blocVieFiche(page)).toEqual(['Vie locale', 'Chargement de la vie locale…']);
  // R71, plan « Annonces » : hors de toute zone d'annonce.
  expect(await fiche(page).getByText('Chargement de la vie locale…').evaluate((el) => el.closest('[role="status"], [role="alert"], [aria-live]'))).toBeNull();
  // Reçu : la fiche montre ses six lignes, les pastilles s'activent.
  await v.repondre();
  await expect(fiche(page)).toContainText('Commerces : offre diversifiée (90)');
  expect(await blocVieFiche(page)).toEqual(['Vie locale', ...VIE_PORTMER, LIMITES_VIE]);
  await retour(page);
  await voirCriteres(page);
  await expect(pastilleVie(page, 'Commerces', 'Diversifiée')).toBeEnabled();
  expect(await pastillesInactives(page)).toEqual(Array(18).fill(false));

  // 2. Rouverte, le fichier en erreur : la catégorie et le bloc de la fiche le disent, avec « Réessayer ».
  await page.goto('/?loyer=1200');
  await prete(page);
  await expect.poll(() => v.etat.demandes).toBe(2);
  await v.echouer();
  await voirCriteres(page);
  const { contenu } = await categorieVie(page);
  await expect(contenu.getByRole('alert')).toHaveText(INDISPONIBLE);
  await expect(contenu.getByRole('button', { name: 'Réessayer' })).toBeVisible();
  await ficheDeListe(page, 'Portmer');
  await expect(fiche(page).getByRole('alert')).toHaveText(INDISPONIBLE);
  expect(await blocVieFiche(page)).toEqual(['Vie locale', INDISPONIBLE]);
  // « Réessayer » de la fiche : le focus au titre du bloc (le bouton disparaît), le fichier redemandé, puis ses lignes.
  await fiche(page).getByRole('button', { name: 'Réessayer' }).click();
  await expect(fiche(page).getByRole('heading', { level: 3, name: 'Vie locale' })).toBeFocused();
  await expect.poll(() => v.etat.demandes).toBe(3);
  await expect(fiche(page)).toContainText('Chargement de la vie locale…');
  await v.repondre();
  await expect(fiche(page)).toContainText('Commerces : offre diversifiée (90)');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(fiche(page).getByRole('heading', { level: 3, name: 'Vie locale' })).toBeFocused();

  // 3. Avec vie=commerces:75 et le fichier retardé : aucune liste avant son arrivée, puis 3 communes. Une route à part
  // (posée en dernier, elle gagne) : la carte n'existe pas avant le fichier, `retenirVieLocale` l'attendrait.
  let retenue: Route | null = null;
  await page.route('**/data/vie-locale.json', (r) => {
    retenue = r;
  });
  await page.goto('/?loyer=1200&vie=commerces:75');
  await expect.poll(() => retenue != null).toBe(true);
  await page.waitForTimeout(500);
  await expect(page.getByTestId('carte')).toHaveCount(0);
  await expect(page.locator('#titre-liste')).toHaveCount(0); // ni affichée, ni cachée dans un onglet
  await retenue!.fulfill({ json: vieLocaleJson(SIX_VIE) });
  await prete(page);
  await listeEst(page, '3 communes passent tes critères', LISTE_COMMERCES_75);
  expect(adresse(page)).toBe('/?loyer=1200&vie=commerces:75');
});

test('R69 : fiche de Montcher (écartée par son loyer), « Restaurants : 9 800 », espace insécable des milliers', async ({ page }) => {
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await ficheDeCarte(page, 'Montcher');
  await expect(fiche(page)).toContainText('Ne passe pas tes critères');
  await expect(fiche(page).locator('dl > div', { hasText: /^Restaurants/ })).toBeVisible(); // le fichier de la vie locale est arrivé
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
});

// Hors critère (décision de l'orchestrateur après la tâche 4) : les valeurs entre parenthèses d'AC-6 à AC-9 disent pourquoi
// chaque commune passe ; la liste ne les montre pas (D2), la fiche de chacune les donne.
test('R69 — les valeurs entre parenthèses d’AC-6, AC-7, AC-8 et AC-9 se lisent dans la fiche des communes qui passent', async ({ page }) => {
  const cas: [string, string[], [string, string[]][]][] = [
    // AC-6 : culture.
    ['/?loyer=1200&vie=culture:60', LISTE_SANS_TERREBASSE, [
      ['Rhinval', ['Culture : offre culturelle diversifiée (78)']],
      ['Portmer', ['Culture : offre culturelle diversifiée (83)']],
      ['Grandeville', ['Culture : offre culturelle diversifiée (100)']],
      ['Quaibleu', ['Culture : offre culturelle diversifiée (95)']],
    ]],
    // AC-7 : soins.
    ['/?loyer=1200&vie=soins:60', LISTE_SANS_TERREBASSE, [
      ['Rhinval', ['Soins : pas de chiffre']],
      ['Portmer', ['Soins : offre de soins satisfaisante (67)']],
      ['Grandeville', ['Soins : bonne offre de soins (95)']],
      ['Quaibleu', ['Soins : offre de soins satisfaisante (74)']],
    ]],
    // AC-8 : âge moyen.
    ['/?loyer=1200&vie=age:42', ['Rhinval (67) · 52', 'Grandeville (33) · 31'], [
      ['Rhinval', ['Âge moyen : 39,6 ans (France : 42,0)']],
      ['Grandeville', ['Âge moyen : 37,9 ans (France : 42,0)']],
    ]],
    // AC-9 : mairie Gauche, commerces 100, restaurants 400, âge 37,9.
    ['/?loyer=1200&mairie=gauche&vie=commerces:60,restaurants:10,age:50', ['Grandeville (33) · 31'], [
      ['Grandeville', ['Commerces : offre diversifiée (100)', 'Restaurants : 400', 'Âge moyen : 37,9 ans (France : 42,0)']],
    ]],
  ];
  for (const [chemin, noms, fiches] of cas) {
    await ouvrir(page, chemin, { jeu: SIX_VIE });
    await listeEst(page, `${noms.length} commune${noms.length > 1 ? 's passent' : ' passe'} tes critères`, noms);
    for (const [nom, lignesAttendues] of fiches) {
      await ficheDeListe(page, nom);
      const bloc = await blocVieFiche(page);
      for (const l of lignesAttendues) expect(bloc, `${chemin} · ${nom}`).toContain(l);
      if (chemin.includes('mairie=gauche')) expect(await textesFiche(page)).toContainEqual(expect.stringMatching(/^Mairie : Gauche\b/));
      await retour(page);
    }
  }
});

// Hors critère (leçon 2026-11-24-fiche-de-bureau-sans-defilement) : en bureau, la fiche plus haute que l'écran défile ; la
// phrase des limites de la vie locale, sa dernière phrase, s'amène à l'écran.
test('fiche longue en bureau (1 440 × 700) : la phrase des limites de la vie locale de Portmer s’amène à l’écran en faisant défiler la fiche', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'bureau');
  await page.setViewportSize({ width: 1440, height: 700 });
  await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
  await ficheDeListe(page, 'Portmer');
  const derniere = fiche(page).getByText(/^Commerces, restaurants traditionnels \(hors restauration rapide\) et services/);
  await expect(derniere).toHaveCount(1);
  expect(await fiche(page).evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true); // la fiche défile
  await derniere.scrollIntoViewIfNeeded();
  await expect(derniere).toBeInViewport({ ratio: 1 });
  expect((await fiche(page).boundingBox())!.height).toBeLessThanOrEqual(700 - 2 * 16);
});

test.describe('téléphone, au toucher', () => {
  test.use({ hasTouch: true });

  test('AC-19 390 × 844, onglet « Critères » : les six lignes dans « Vie locale », après « Cadre de vie », devant « Mairie élue en 2026 » ; « Diversifiée » (Commerces) amenée à l’écran et touchée : cochée, vie=commerces:75 ; « Les 10 premières » : 3 communes, Portmer (17) 46 en tête', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'onglet « Critères » : sous 1 024 px, fenêtre de 390 × 844 du projet mobile');
    await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
    await onglet(page, 'Critères').tap();
    const criteres = page.getByRole('tabpanel', { name: 'Critères' });
    await expect(criteres).toBeVisible();
    const titres = (await criteres.getByRole('heading', { level: 2 }).allTextContents()).map((t) => nbsp(t).trim());
    expect(titres.indexOf('Vie locale')).toBe(titres.indexOf('Cadre de vie') + 1);
    const { contenu } = await categorieVie(page);
    await expect(criteres.locator(`[id="${await contenu.getAttribute('id')}"]`)).toHaveCount(1); // dans l'onglet
    const groupes = await contenu.getByRole('group').evaluateAll((els) =>
      els.map((g) => g.getAttribute('aria-label') ?? document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent),
    );
    expect(groupes).toEqual(['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen', 'Mairie élue en 2026']);

    // L'onglet défile jusqu'à la pastille : entière, dans l'onglet et à l'écran ; un toucher la coche.
    const b = pastilleVie(page, 'Commerces', 'Diversifiée');
    await expect(b).toBeEnabled();
    await amenerEnBas(b);
    const c = (await criteres.boundingBox())!;
    const p = (await b.boundingBox())!;
    expect(p.y).toBeGreaterThanOrEqual(c.y);
    expect(p.y + p.height).toBeLessThanOrEqual(Math.min(c.y + c.height, 844));
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.x + p.width).toBeLessThanOrEqual(390);
    await page.touchscreen.tap(p.x + p.width / 2, p.y + p.height / 2);
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => adresse(page)).toContain('vie=commerces:75');

    await onglet(page, 'Les 10 premières').tap();
    await expect(liste(page)).toContainText('3 communes passent tes critères');
    expect(await nomsEtScores(page)).toEqual(LISTE_COMMERCES_75);
  });
});
