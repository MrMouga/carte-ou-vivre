import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page, type Route } from '@playwright/test';
import cadreDeVie from '../../../specs/2026-10-14-cadre-de-vie/acceptance.json' with { type: 'json' };
import services from '../../../specs/2026-11-23-services/acceptance.json' with { type: 'json' };
import vieLocale from '../../../specs/2026-11-27-vie-locale/acceptance.json' with { type: 'json' };
import { ouvrir, servirFixture, vieLocaleJson, type Jeu } from '../../../../tests/e2e/lib/carte';
import { voirListe } from '../../../../tests/e2e/lib/feuille';

// Tâche 5 de vie-locale (preuve, pas un test de la suite) : le bloc « Vie locale » de la fiche sur la version construite.
// A. Fixture « 6 communes · vie locale » (le jeu de tests/e2e/vie-locale.spec.ts) : fiche de Portmer à 1 440 × 900 et
//    390 × 844 ; la même en chargement puis en erreur (fichier retenu, puis réponse 500), « Réessayer » de la fiche.
// B. Vraies données : fiche d'Auch et de L'Île-d'Yeu à 1 440 × 700, dernière phrase amenée à l'écran ; fiche d'une commune
//    sans service de proximité (« aucun service recensé (0) », sur deux lignes en bureau), à 1 440 × 900.
// Sorties dans T5_OUT (hors du dépôt, copiées ensuite dans captures/) : T5-preuve.txt et les captures T5-*.

const RACINE = new URL('../../../../', import.meta.url).pathname;
const OUT = process.env.T5_OUT;
if (!OUT) throw new Error('T5_OUT : dossier de sortie, hors du dépôt');
const journal = (l: string) => appendFileSync(join(OUT, 'T5-preuve.txt'), `${new Date().toLocaleTimeString('fr-FR')} ${l}\n`);
const NB = String.fromCharCode(0xa0);
const blanc = (t: string | null) => (t ?? '').replaceAll(NB, ' ').replaceAll(String.fromCharCode(0x202f), ' ').replace(/\s+/g, ' ').trim();
const taille = (page: Page) => `${page.viewportSize()!.width}x${page.viewportSize()!.height}`;

const tempsParCode = new Map(services.fixture.items.map((it) => [it.code_insee, { temps_services: it.temps_services, ile_sans_pont: it.ile_sans_pont }]));
const vieParCode = new Map(vieLocale.fixture.items.map((it) => [it.code_insee, { vie_locale: it.vie_locale }]));
const SIX_VIE = {
  items: cadreDeVie.fixture.items.map((it) => ({ ...it, ...tempsParCode.get(it.code_insee), ...vieParCode.get(it.code_insee) })),
  tuiles: new URL('../../../../tests/fixtures/tuiles-immobilier/', import.meta.url),
} as unknown as Jeu;

const fiche = (page: Page) => page.getByRole('region', { name: /\(\w+\)$/ });
const titreVie = (page: Page) => fiche(page).getByRole('heading', { level: 3, name: 'Vie locale' });
const blocVie = (page: Page) => titreVie(page).locator('xpath=..');
/** Le bloc tel qu'on le lit : titre, lignes, phrases, bouton. */
const textesBloc = async (page: Page) => (await blocVie(page).locator('h3, p, dl > div, button').allTextContents()).map(blanc);
/** Hauteur de chaque ligne du bloc et nombre de lignes de texte de son libellé et de sa valeur. */
const mesures = (page: Page) =>
  blocVie(page).locator('dl > div').evaluateAll((divs) =>
    divs.map((d) => {
      // Lignes de texte d'un nœud : ses rectangles, comptés par hauteur (le libellé est lu sur son seul texte, sans les
      // deux-points cachés hors de l'écran pour les lecteurs d'écran).
      const lignes = (n: Node) => {
        const r = document.createRange();
        r.selectNodeContents(n);
        return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
      };
      const [dt, dd] = [d.querySelector('dt')!, d.querySelector('dd')!];
      return `${(d.textContent ?? '').replace(/\s+/g, ' ')} — ${Math.round(d.getBoundingClientRect().height)} px, libellé ${lignes(dt.firstChild!)} ligne(s) (${Math.round(dt.getBoundingClientRect().width)} px), valeur ${lignes(dd)} ligne(s) (${Math.round(dd.getBoundingClientRect().width)} px), largeur ${Math.round(d.getBoundingClientRect().width)} px`;
    }),
  );
async function capturer(page: Page, nom: string) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT!, `${nom}.jpg`), type: 'jpeg', quality: 85 });
  await blocVie(page).screenshot({ path: join(OUT!, `${nom}-bloc.png`) });
  journal(`  captures : ${nom}.jpg, ${nom}-bloc.png`);
}
async function ficheDeListe(page: Page, nom: string) {
  await voirListe(page);
  await page.getByRole('region', { name: 'Les 10 premières' }).getByRole('button', { name: new RegExp(` ${nom} \\(`) }).click();
  await expect(fiche(page).getByRole('heading', { level: 2 })).toContainText(nom);
}
const erreurs: string[] = [];
test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => erreurs.push(String(e)));
  // Non comptés : le favicon, le fond IGN, et la réponse 500 de vie-locale.json que A2 provoque exprès.
  page.on('console', (m) => m.type() === 'error' && !/favicon|data\.geopf\.fr|vie-locale\.json/.test(m.location().url) && erreurs.push(m.text()));
});
test.afterAll(() => journal(`erreurs de page ou de console (hors favicon, fond IGN et erreur voulue de A2) : ${erreurs.length ? erreurs.join(' | ') : 'aucune'}`));

test('A1 — fixture : fiche de Portmer, bureau et 390 px', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    journal(`=== A1 fixture, ${taille(page)} : /?loyer=1200, fiche de Portmer ===`);
    await ouvrir(page, '/?loyer=1200', { jeu: SIX_VIE });
    await ficheDeListe(page, 'Portmer');
    await expect(blocVie(page).locator('dl')).toBeVisible();
    for (const t of await textesBloc(page)) journal(`  ${t}`);
    for (const m of await mesures(page)) journal(`  ${m}`);
    await titreVie(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await capturer(page, `T5-fiche-portmer-${taille(page)}`);
  }
});

test('A2 — fixture : fiche de Portmer en chargement, en erreur, puis « Réessayer »', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    journal(`=== A2 fixture, ${taille(page)} : fichier de la vie locale retenu, puis en erreur ===`);
    await servirFixture(page, { jeu: SIX_VIE });
    let route: Route | null = null;
    let demandes = 0;
    await page.route('**/data/vie-locale.json', (r) => {
      route = r;
      demandes++;
    });
    await page.goto('/?loyer=1200');
    await expect(page.getByTestId('carte')).toHaveAttribute('data-carte-prete', '1');
    await expect.poll(() => demandes).toBe(1);
    await ficheDeListe(page, 'Portmer');
    const chargement = await textesBloc(page);
    journal(`  en chargement : ${chargement.join(' | ')}`);
    expect(chargement).toEqual(['Vie locale', 'Chargement de la vie locale…']);
    await titreVie(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await capturer(page, `T5-fiche-chargement-${taille(page)}`);

    await route!.fulfill({ status: 500, body: '' });
    await expect(fiche(page).getByRole('alert')).toHaveText('Vie locale indisponible.');
    const erreur = await textesBloc(page);
    journal(`  en erreur : ${erreur.join(' | ')}`);
    expect(erreur).toEqual(['Vie locale', 'Vie locale indisponible.', 'Réessayer']);
    await titreVie(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await capturer(page, `T5-fiche-erreur-${taille(page)}`);

    await fiche(page).getByRole('button', { name: 'Réessayer' }).click();
    await expect(titreVie(page)).toBeFocused();
    await expect.poll(() => demandes).toBe(2);
    journal(`  « Réessayer » : focus au titre « Vie locale » du bloc, fichier redemandé (${demandes} demandes en tout)`);
    await route!.fulfill({ json: vieLocaleJson(SIX_VIE) });
    await expect(blocVie(page).locator('dl')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    journal(`  rétabli : ${(await textesBloc(page)).slice(0, 3).join(' | ')} …`);
  }
});

// ——— B. Vraies données ———
const lire = (f: string) => JSON.parse(readFileSync(`${RACINE}public/data/${f}`, 'utf8'));
const fichierVie = lire('vie-locale.json');
const communesJson = lire('communes.json');
const postaux: Record<string, string[]> = lire('codes-postaux.json');
const iPop = communesJson.champs.indexOf('population');
const iNom = communesJson.champs.indexOf('nom');
const iDep = communesJson.champs.indexOf('dep');
const commune = new Map<string, { nom: string; dep: string; population: number }>(
  communesJson.communes.map((l: unknown[]) => [l[0], { nom: l[iNom], dep: l[iDep], population: l[iPop] }]),
);
const valeurs = (code: string) => Object.fromEntries(['commerces', 'restaurants', 'services', 'culture', 'soins', 'age'].map((k) => [k, fichierVie[k][fichierVie.codes.indexOf(code)]]));
const postalDe = (code: string) => Object.keys(postaux).find((cp) => postaux[cp].includes(code))!;
const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Ouvre une adresse sur les vraies données : vrai fond Plan IGN, jusqu'à 3 ouvertures ; rend le fond obtenu. */
async function ouvrirVraie(page: Page, adresse: string) {
  for (let essai = 1; ; essai++) {
    await page.goto(adresse);
    const prete = await page.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60_000 }).then(() => true, () => false);
    const fond = prete ? await page.getByTestId('carte').getAttribute('data-fond') : null;
    if ((prete && fond === 'ign') || essai === 3) {
      if (!prete) throw new Error(`carte pas prête en 60 s, ${essai} essais`);
      journal(`  ${adresse} : ${essai} ouverture(s), fond « ${fond} »`);
      return fond;
    }
    journal(`  (ouverture ${essai} de ${adresse} : ${prete ? `fond « ${fond} »` : 'carte pas prête en 60 s'}, nouvel essai)`);
  }
}
/** Ouvre la fiche d'une commune par la recherche, par son code postal. */
async function ficheParRecherche(page: Page, code: string) {
  const c = commune.get(code)!;
  // La loupe ouvre le champ (H177 de recherche-et-mer), comme captures/T3-preuve.mjs.
  await page.getByRole('button', { name: 'Chercher une commune' }).first().click();
  const champ = page.getByRole('combobox', { name: 'Chercher une commune' });
  await champ.fill(postalDe(code), { timeout: 15_000 });
  journal(`  recherche : « ${postalDe(code)} »`);
  await page.getByRole('option', { name: new RegExp(`${echapper(c.nom)} \\(${c.dep}\\)`) }).first().click({ timeout: 15_000 });
  await expect(fiche(page).getByRole('heading', { level: 2 })).toContainText(c.nom);
  await expect(blocVie(page).locator('dl')).toBeVisible({ timeout: 30_000 });
}
/** La dernière phrase de la fiche (limites de la vie locale), amenée à l'écran en faisant défiler la fiche. */
async function dernierePhrase(page: Page) {
  const derniere = blocVie(page).locator('p').last();
  await fiche(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(300);
  await expect(derniere).toBeInViewport({ ratio: 1 });
  const b = (await derniere.boundingBox())!;
  const f = (await fiche(page).boundingBox())!;
  journal(`  dernière phrase entière à l'écran : de ${Math.round(b.y)} à ${Math.round(b.y + b.height)} px (fiche de ${Math.round(f.y)} à ${Math.round(f.y + f.height)} px, fenêtre ${page.viewportSize()!.height} px) ; « ${blanc(await derniere.textContent()).slice(0, 60)}… »`);
}

test('B1 — vraies données : fiche d’Auch et de L’Île-d’Yeu à 1 440 × 700, dernière phrase lisible', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  for (const [code, attendues] of [
    ['32013', ['Commerces : offre diversifiée (100)', 'Restaurants : 42', 'Services de proximité : offre diversifiée (100)', 'Âge moyen : 45,3 ans (France : 42,0)']],
    ['85113', []],
  ] as [string, string[]][]) {
    journal(`=== B1 vraies données, ${taille(page)} : fiche de ${commune.get(code)!.nom} (${code}) ; fichier servi : ${JSON.stringify(valeurs(code))}, age_france ${fichierVie.age_france} ===`);
    await ouvrirVraie(page, '/?loyer=1200');
    await ficheParRecherche(page, code);
    const t = await textesBloc(page);
    for (const x of t) journal(`  ${x}`);
    for (const a of attendues) expect(t).toContain(a);
    for (const m of await mesures(page)) journal(`  ${m}`);
    const nom = code === '32013' ? 'auch' : 'ile-d-yeu';
    await titreVie(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await capturer(page, `T5-fiche-${nom}-${taille(page)}`);
    await dernierePhrase(page);
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(OUT!, `T5-fiche-${nom}-${taille(page)}-bas.jpg`), type: 'jpeg', quality: 85 });
    journal(`  capture : T5-fiche-${nom}-${taille(page)}-bas.jpg`);
  }
});

test('B2 — vraies données : une commune sans service de proximité, ligne sur deux lignes en bureau (1 440 × 900)', async ({ page }) => {
  // La commune habitée la plus peuplée dont la note de services vaut 0 (choisie ici dans le fichier servi).
  const code = fichierVie.codes
    .filter((c: string, i: number) => fichierVie.services[i] === 0 && (commune.get(c)?.population ?? 0) > 0 && postalDe(c))
    .sort((a: string, b: string) => commune.get(b)!.population - commune.get(a)!.population)[0];
  journal(`=== B2 vraies données, ${taille(page)} : ${commune.get(code)!.nom} (${code}, ${commune.get(code)!.population} habitants) ; fichier servi : ${JSON.stringify(valeurs(code))} ===`);
  await ouvrirVraie(page, '/?loyer=1200');
  await ficheParRecherche(page, code);
  const t = await textesBloc(page);
  for (const x of t) journal(`  ${x}`);
  expect(t).toContain('Services de proximité : aucun service recensé (0)');
  const m = await mesures(page);
  for (const x of m) journal(`  ${x}`);
  await titreVie(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await capturer(page, `T5-fiche-deux-lignes-${taille(page)}`);
});
