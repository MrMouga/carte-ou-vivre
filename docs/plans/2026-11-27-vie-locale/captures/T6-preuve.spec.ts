import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';
import { color, map as carte } from '../../../../src/theme/tokens';
import { readPixels } from '../../../../tests/e2e/lib/pixels';

// Tâche 6 de vie-locale (preuve, pas un test de la suite) : les 7 étapes de « Vérification de bout en bout » de
// docs/specs/2026-11-27-vie-locale/details.md (l. 114-123), sur la version construite (vraies données de dist/data/), en
// bureau (1 440 × 900, souris et clavier) puis à 390 × 844 (toucher). Chaque valeur attendue est recoupée par code INSEE
// dans dist/data/vie-locale.json, jamais par nom.
// A. Bureau, étapes 1 à 7. B. 390 × 844 au toucher, étapes 1 à 7. C. En plus : la couleur des communes sur la carte aux
//    étapes 2 à 4, lue au pixel sur le fond de secours (data.geopf.fr coupé : fond uni, couleurs connues), en bureau.
// Fond : le vrai Plan IGN pour A et B ; si la carte n'est pas prête en 60 s ou tombe sur le fond de secours, jusqu'à 3
// ouvertures, le fond obtenu est écrit.
// Sorties dans T6_OUT (hors du dépôt, copiées ensuite dans captures/) : T6-preuve.txt et les captures T6-etape-*.

const RACINE = new URL('../../../../', import.meta.url).pathname;
const BASE = process.env.BASE ?? 'http://localhost:4192';
const OUT = process.env.T6_OUT;
if (!OUT) throw new Error('T6_OUT : dossier de sortie, hors du dépôt');
const journal = (l: string) => appendFileSync(join(OUT, 'T6-preuve.txt'), `${new Date().toLocaleTimeString('fr-FR')} ${l}\n`);
const NBSP = String.fromCharCode(0xa0);
const NNBSP = String.fromCharCode(0x202f);
const blanc = (t: string | null) => (t ?? '').replaceAll(NBSP, ' ').replaceAll(NNBSP, ' ').replace(/\s+/g, ' ').trim();
const chemin = (pg: Page) => new URL(pg.url()).pathname + new URL(pg.url()).search;

// ——— Le fichier servi (dist/data/), joint par code INSEE ———
const lire = (f: string) => JSON.parse(readFileSync(`${RACINE}dist/data/${f}`, 'utf8'));
const vie = lire('vie-locale.json');
const communesJson = lire('communes.json');
const reperes: number[][] = lire('reperes.json').reperes;
const postaux: Record<string, string[]> = lire('codes-postaux.json');
const [iNom, iDep, iPop] = ['nom', 'dep', 'population'].map((c) => communesJson.champs.indexOf(c));
const indexDe = new Map<string, number>(communesJson.communes.map((l: unknown[], i: number) => [l[0] as string, i]));
const commune = (code: string) => {
  const l = communesJson.communes[indexDe.get(code)!];
  return { code, nom: l[iNom] as string, dep: l[iDep] as string, population: l[iPop] as number };
};
const CLES = ['commerces', 'restaurants', 'services', 'culture', 'soins', 'age'] as const;
type Cle = (typeof CLES)[number];
const iVie = new Map<string, number>(vie.codes.map((c: string, i: number) => [c, i]));
const valeur = (code: string, cle: Cle): number | null => vie[cle][iVie.get(code)!];
const valeurs = (code: string) => Object.fromEntries(CLES.map((k) => [k, valeur(code, k)]));
const postalDe = (code: string) => Object.keys(postaux).find((cp) => postaux[cp].includes(code))!;
const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const AUCH = '32013', MENDE = '48095', SAINT_VERAN = '05157', CHAMONIX = '74056', BORDEAUX = '33063', LE_HAVRE = '76351';
const CANTAL = ['15031', '15035', '15047', '15171'];
const SIX = [AUCH, MENDE, SAINT_VERAN, CHAMONIX, BORDEAUX, LE_HAVRE];

// ——— Les lignes du bloc « Vie locale » attendues, écrites ici à la main d'après H221 et R69 (pas le code de la page) ———
const milliers = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const palier = (n: number, libelles: [string, string, string, string, string]) =>
  n >= 75 ? libelles[0] : n >= 60 ? libelles[1] : n >= 30 ? libelles[2] : n >= 1 ? libelles[3] : libelles[4];
function lignesAttendues(code: string): string[] {
  const v = valeurs(code) as Record<Cle, number | null>;
  const note = (n: number | null, l: [string, string, string, string, string]) => (n == null ? 'pas de chiffre' : `${palier(n, l)} (${n})`);
  const age = v.age == null ? 'pas de chiffre' : `${String(v.age / 10).replace('.', ',')}${v.age % 10 === 0 ? ',0' : ''} ans (France : ${String(vie.age_france / 10).replace('.', ',')}${vie.age_france % 10 === 0 ? ',0' : ''})`;
  return [
    `Commerces : ${note(v.commerces, ['offre diversifiée', 'offre satisfaisante', 'offre limitée', 'offre très limitée', 'aucun commerce recensé'])}`,
    `Restaurants : ${v.restaurants == null ? 'pas de chiffre' : v.restaurants === 0 ? 'aucun recensé' : milliers(v.restaurants)}`,
    `Services de proximité : ${note(v.services, ['offre diversifiée', 'offre satisfaisante', 'offre limitée', 'offre très limitée', 'aucun service recensé'])}`,
    `Culture : ${note(v.culture, ['offre culturelle diversifiée', 'offre culturelle satisfaisante', 'offre culturelle limitée', 'offre culturelle très limitée', 'aucune offre culturelle accessible'])}`,
    `Soins : ${note(v.soins, ['bonne offre de soins', 'offre de soins satisfaisante', 'offre de soins limitée', 'offre de soins très limitée', 'aucune offre accessible'])}`,
    `Âge moyen : ${age}`,
  ];
}
/** R68 à la main : une commune passe-t-elle les lignes cochées ? (population 0 jamais ; sans chiffre passe ; âge strictement sous.) */
function passeALaMain(code: string, filtres: [Cle, number][]) {
  if (commune(code).population === 0) return false;
  return filtres.every(([cle, n]) => {
    const v = valeur(code, cle);
    return v == null || (cle === 'age' ? v < n * 10 : v >= n);
  });
}

// ——— Textes de details.md, mot pour mot ———
const ETAPES: Record<number, string> = {
  1: "Ouvrir `/` : l'adresse devient `/?loyer=1200` ; « Vie locale » montre six lignes puis « Mairie élue en 2026 », rien de coché ; la fiche d'Auch dit Commerces : offre diversifiée (100), Restaurants : 42, Services de proximité : offre diversifiée (100), Âge moyen : 45,3 ans (France : 42,0), et ses valeurs de culture et de soins de la tâche 0.",
  2: 'Loyer sur « Sans limite », cocher « Diversifiée » pour « Commerces » : Auch et Mende restent colorées, Saint-Véran non, sa raison dit « Commerces 30 : sous ton niveau « Diversifiée » (75) » ; l\'adresse contient `vie=commerces:75`.',
  3: 'Cocher « 10 » pour « Restaurants » : Chamonix reste, Saint-Véran dit « Restaurants 9 : sous ton minimum de 10 ».',
  4: 'Cocher « 42 ans » pour « Âge moyen » : Bordeaux et Le Havre restent, Auch non (« Âge moyen 45,3 ans : au-dessus de ton plafond de 42 ans ») ; l\'adresse contient `vie=commerces:75,restaurants:10,age:42`.',
  5: 'Ouvrir la fiche d\'une des 4 communes du Cantal de H220 : « Soins » a une valeur.',
  6: "Copier l'adresse dans un nouvel onglet : mêmes réglages, même carte.",
  7: 'Les trois mentions de H225 sont en bas du panneau (bureau) et des onglets (téléphone).',
};
const MENTIONS = [
  'Commerces, restaurants, services et lieux culturels : Insee, base permanente des équipements 2025 (fichier du 02/11/2026)',
  "Accès aux soins : Drees, indicateur d'accessibilité potentielle localisée 2024 (publié le 22/07/2026)",
  'Âge moyen : Insee, recensement de la population 2023',
];
const RAISON_2 = 'Commerces 30 : sous ton niveau « Diversifiée » (75)';
const RAISON_3 = 'Restaurants 9 : sous ton minimum de 10';
const RAISON_4 = 'Âge moyen 45,3 ans : au-dessus de ton plafond de 42 ans';

// ——— La page ———
const reglagesZone = (pg: Page) => pg.getByRole('region', { name: 'Réglages' });
const titreVieCategorie = (pg: Page) => reglagesZone(pg).getByRole('heading', { level: 2, name: /^Vie locale/ }).getByRole('button');
const contenuVie = async (pg: Page) => pg.locator(`[id="${await titreVieCategorie(pg).getAttribute('aria-controls')}"]`);
const groupe = (pg: Page, ligne: string) => reglagesZone(pg).getByRole('group', { name: ligne, exact: true });
const pastille = (pg: Page, ligne: string, nom: string | RegExp) =>
  groupe(pg, ligne).getByRole('button', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
const curseurLoyer = (pg: Page) => pg.getByRole('slider', { name: 'Loyer maximum' });
const liste = (pg: Page) => pg.getByRole('region', { name: 'Les 10 premières' });
const onglet = (pg: Page, nom: string) => pg.getByRole('tab', { name: nom, exact: true });
const fiche = (pg: Page) => pg.getByRole('region', { name: /\(\w+\)$/ });
const titreVieFiche = (pg: Page) => fiche(pg).getByRole('heading', { level: 3, name: 'Vie locale' });
const blocVie = (pg: Page) => titreVieFiche(pg).locator('xpath=..');

type Largeur = { nom: string; mobile: boolean; options: Parameters<Browser['newContext']>[0] };
const BUREAU: Largeur = { nom: '1440x900', mobile: false, options: { viewport: { width: 1440, height: 900 } } };
const TELEPHONE: Largeur = { nom: '390x844', mobile: true, options: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } };

function verifications() {
  const echecs: string[] = [];
  const verifier = (ok: boolean, quoi: string) => {
    journal(`  ${ok ? 'ok   ' : 'ÉCHEC'} ${quoi}`);
    if (!ok) echecs.push(quoi);
  };
  return { echecs, verifier };
}
function surveiller(pg: Page, erreurs: string[]) {
  pg.on('pageerror', (e) => erreurs.push(String(e)));
  pg.on('console', (m) => m.type() === 'error' && erreurs.push(`${m.text()} [${m.location().url}]`));
}

/** Ouvre une adresse : carte prête sur le vrai fond (jusqu'à 3 ouvertures), fichier de la vie locale arrivé (cases actives). */
async function ouvrirVraie(pg: Page, adresse: string, fondVoulu: 'ign' | 'secours' = 'ign') {
  for (let essai = 1; ; essai++) {
    await pg.goto(BASE + adresse);
    const prete = await pg.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60_000 }).then(() => true, () => false);
    const fond = prete ? await pg.getByTestId('carte').getAttribute('data-fond') : null;
    if ((prete && fond === fondVoulu) || essai === 3) {
      if (!prete) throw new Error(`carte pas prête en 60 s, ${essai} essais`);
      const p = pastille(pg, 'Commerces', 'Diversifiée');
      await p.waitFor({ state: 'attached' });
      for (let i = 0; i < 300 && (await p.isDisabled()); i++) await pg.waitForTimeout(100);
      journal(`  (ouverture de ${adresse} : ${essai} essai(s), fond « ${fond} », cases de la vie locale ${(await p.isDisabled()) ? 'INACTIVES' : 'actives'})`);
      return fond;
    }
    journal(`  (ouverture ${essai} de ${adresse} : ${prete ? `fond « ${fond} »` : 'carte pas prête en 60 s'}, nouvel essai)`);
  }
}

const toucher = (l: Locator, mobile: boolean) => (mobile ? l.tap() : l.click());

/** Ouvre la fiche d'une commune par la recherche, par son code postal ; rend sa lecture. */
async function ficheParRecherche(pg: Page, code: string, mobile: boolean) {
  const c = commune(code);
  // Bureau : la loupe est en tête du panneau de réglages, qui a pu être défilé jusqu'à « Vie locale ».
  if (!mobile) await reglagesZone(pg).evaluate((el) => (el.scrollTop = 0));
  const champ = pg.getByRole('combobox', { name: 'Chercher une commune' });
  // En bureau, le champ reste ouvert après un choix (H184 de recherche-et-mer) : la loupe n'est touchée que s'il est fermé.
  if (!(await champ.isVisible())) await toucher(pg.getByRole('button', { name: 'Chercher une commune' }).first(), mobile);
  await champ.fill(postalDe(code), { timeout: 15_000 });
  await toucher(pg.getByRole('option', { name: new RegExp(`${echapper(c.nom)} \\(${c.dep}\\)`) }).first(), mobile);
  await expect(fiche(pg).getByRole('heading', { level: 2 })).toHaveText(`${c.nom} (${c.dep})`, { timeout: 15_000 });
  await expect(blocVie(pg).locator('dl')).toBeVisible({ timeout: 30_000 });
  return lireFiche(pg);
}
async function lireFiche(pg: Page) {
  const f = fiche(pg);
  const titre = blanc(await f.getByRole('heading', { level: 2 }).textContent());
  const np = f.getByRole('heading', { level: 3, name: 'Ne passe pas tes critères' });
  const passe = (await np.count()) === 0;
  const raisonsBrutes = passe ? [] : await np.locator('xpath=following-sibling::ul[1]/li').allTextContents();
  const lignes = (await blocVie(pg).locator('dl > div').allTextContents()).map(blanc);
  return { titre, passe, raisons: raisonsBrutes.map(blanc), raisonsBrutes, lignes };
}
type Lecture = Awaited<ReturnType<typeof lireFiche>>;
const dire = (l: Lecture) => `${l.titre} : ${l.passe ? 'passe (aucune raison : colorée, couleur neutre de la page sans plafond)' : `ne passe pas — raisons : ${l.raisons.map((r) => `« ${r} »`).join(', ')}`}`;
/** Espace insécable avant « : » dans chaque raison brute. */
const insecables = (l: Lecture) => l.raisonsBrutes.every((r) => r.includes(`${NBSP}:`));

async function retourListe(pg: Page, mobile: boolean) {
  if ((await fiche(pg).count()) > 0) await toucher(fiche(pg).getByRole('button', { name: '← Les 10 premières' }), mobile);
  if (mobile) await toucher(onglet(pg, 'Critères'), mobile);
}
async function capturer(pg: Page, nom: string) {
  await pg.waitForTimeout(1500); // le zoom sur la commune (500 ms) et ses tuiles
  await pg.screenshot({ path: join(OUT!, `${nom}.jpg`), type: 'jpeg', quality: 75 });
  journal(`  capture : ${nom}.jpg`);
}
/** Bureau : le panneau de réglages défilé jusqu'à « Vie locale » ; la fiche défilée jusqu'au bloc (ou en haut, raisons). */
async function cadrerBureau(pg: Page, { bloc }: { bloc: boolean }) {
  await titreVieCategorie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  if ((await fiche(pg).count()) > 0) {
    if (bloc) await titreVieFiche(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    else await fiche(pg).evaluate((el) => (el.scrollTop = 0));
  }
}
/** 390 : la fiche défilée jusqu'au bloc « Vie locale » (sinon en haut, ses raisons). */
async function cadrerFiche(pg: Page, { bloc }: { bloc: boolean }) {
  if (bloc) await titreVieFiche(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
}
/** Cases cochées et curseurs des réglages, avec le nom de leur groupe. */
const etatReglages = (pg: Page) =>
  reglagesZone(pg).evaluate((zone) => {
    const nomGroupe = (el: Element) => {
      const g = el.closest('[role="group"]');
      if (!g) return '';
      const par = g.getAttribute('aria-labelledby');
      return g.getAttribute('aria-label') ?? (par ? document.getElementById(par)?.textContent ?? '' : '');
    };
    return {
      cochees: [...zone.querySelectorAll('[aria-pressed="true"]')].map((b) => `${nomGroupe(b)} › ${b.textContent}`.replace(/\s+/g, ' ')),
      curseurs: [...zone.querySelectorAll('[role="slider"]')].map((s) => `${s.getAttribute('aria-label')} = ${s.getAttribute('aria-valuetext')}`.replace(/\s+/g, ' ')),
    };
  });
/** Le texte de la liste (au téléphone : son onglet, puis retour aux critères). */
async function texteListe(pg: Page, mobile: boolean) {
  if (mobile) await toucher(onglet(pg, 'Les 10 premières'), mobile);
  const t = blanc(await liste(pg).innerText());
  const premieres = (await liste(pg).getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''))).map(blanc);
  if (mobile) await toucher(onglet(pg, 'Critères'), mobile);
  return { t, premieres };
}
/** Résumé de « Vie locale » repliée, puis rouverte. */
async function resumeReplie(pg: Page, mobile: boolean) {
  await toucher(titreVieCategorie(pg), mobile);
  const r = blanc(await titreVieCategorie(pg).innerText());
  await toucher(titreVieCategorie(pg), mobile);
  return r;
}

async function parcours(browser: Browser, l: Largeur) {
  const { echecs, verifier } = verifications();
  const erreurs: string[] = [];
  const contexte = await browser.newContext(l.options);
  const pg = await contexte.newPage();
  surveiller(pg, erreurs);
  const { mobile, nom } = l;
  const etape = (n: number) => {
    journal(`\n=== ${nom} · ÉTAPE ${n} ===`);
    journal(`attendu (details.md) : ${ETAPES[n]}`);
  };
  try {
    // ——— Étape 1 ———
    etape(1);
    await ouvrirVraie(pg, '/');
    await pg.waitForFunction(() => location.search !== '', null, { timeout: 15_000 });
    verifier(chemin(pg) === '/?loyer=1200', `adresse lue : ${chemin(pg)}`);
    const contenu = await contenuVie(pg);
    const groupes = await contenu.getByRole('group').evaluateAll((els) =>
      els.map((g) => g.getAttribute('aria-label') ?? document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent ?? ''),
    );
    verifier(
      JSON.stringify(groupes) === JSON.stringify(['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen', 'Mairie élue en 2026']),
      `« Vie locale », groupes lus dans l'ordre : ${groupes.join(' | ')}`,
    );
    const cases = await contenu.getByRole('button').evaluateAll((bs) => ({ n: bs.length, cochees: bs.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent) }));
    verifier(cases.n === 24 && cases.cochees.length === 0, `« Vie locale » : ${cases.n} cases, cochées : ${cases.cochees.length ? cases.cochees.join(', ') : 'aucune'}`);
    if (mobile) {
      await titreVieCategorie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await capturer(pg, `T6-etape-1-${nom}-criteres`);
    }
    journal(`  fichier servi, Auch (32013) : ${JSON.stringify(valeurs(AUCH))}, age_france ${vie.age_france}`);
    const auch1 = await ficheParRecherche(pg, AUCH, mobile);
    journal(`  lu, fiche : ${dire(auch1)}`);
    journal(`  lu, bloc « Vie locale » : ${auch1.lignes.join(' | ')}`);
    const attenduAuch = lignesAttendues(AUCH);
    for (const a of ['Commerces : offre diversifiée (100)', 'Restaurants : 42', 'Services de proximité : offre diversifiée (100)', 'Âge moyen : 45,3 ans (France : 42,0)'])
      verifier(auch1.lignes.includes(a), `fiche d'Auch, texte de details.md « ${a} »`);
    verifier(JSON.stringify(auch1.lignes) === JSON.stringify(attenduAuch), `fiche d'Auch, six lignes dans l'ordre = fichier servi (culture ${valeur(AUCH, 'culture')}, soins ${valeur(AUCH, 'soins')}) : ${attenduAuch.join(' | ')}`);
    if (mobile) await cadrerFiche(pg, { bloc: true });
    else await cadrerBureau(pg, { bloc: true });
    await capturer(pg, `T6-etape-1-${nom}`);
    await retourListe(pg, mobile);

    // ——— Étape 2 ———
    etape(2);
    if (mobile) {
      // Le pouce du curseur glissé au doigt jusqu'au bord droit (CDP, comme captures/T4-bout-en-bout.mjs de services).
      await curseurLoyer(pg).evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await pg.waitForTimeout(400);
      const pouce = (await curseurLoyer(pg).boundingBox())!;
      const cdp = await contexte.newCDPSession(pg);
      const doigt = (x: number) => [{ x, y: pouce.y + pouce.height / 2, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: doigt(pouce.x + pouce.width / 2) });
      for (let x = pouce.x + pouce.width / 2; x < 386; x += 15) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: doigt(x) });
        await pg.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: doigt(388) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      journal('  geste : pouce du curseur « Loyer maximum » glissé au doigt jusqu\'au bord droit');
    } else {
      await curseurLoyer(pg).focus();
      await pg.keyboard.press('End');
      journal('  geste : curseur « Loyer maximum » au clavier, touche Fin');
    }
    await pg.waitForTimeout(600);
    const valeurLoyer = await curseurLoyer(pg).getAttribute('aria-valuetext');
    verifier(valeurLoyer === 'Sans limite', `curseur du loyer : « ${valeurLoyer} » ; adresse ${chemin(pg)}`);
    await toucher(pastille(pg, 'Commerces', 'Diversifiée'), mobile);
    await pg.waitForFunction(() => location.search.includes('vie='), null, { timeout: 15_000 });
    verifier((await pastille(pg, 'Commerces', 'Diversifiée').getAttribute('aria-pressed')) === 'true', '« Diversifiée » de « Commerces » cochée');
    verifier(chemin(pg).includes('vie=commerces:75'), `adresse lue : ${chemin(pg)} (contient vie=commerces:75)`);
    const liste2 = await texteListe(pg, mobile);
    journal(`  lu, liste : « ${liste2.t} »`);
    for (const code of [AUCH, MENDE, SAINT_VERAN]) journal(`  fichier servi, ${commune(code).nom} (${code}) : commerces ${valeur(code, 'commerces')}`);
    const auch2 = await ficheParRecherche(pg, AUCH, mobile);
    journal(`  lu, fiche : ${dire(auch2)}`);
    verifier(auch2.passe && passeALaMain(AUCH, [['commerces', 75]]), 'Auch reste colorée (passe ; recompte à la main dans le fichier : passe)');
    if (mobile) await cadrerFiche(pg, { bloc: false });
    else await cadrerBureau(pg, { bloc: false });
    if (!mobile) await capturer(pg, `T6-etape-2-${nom}-auch`);
    await retourListe(pg, mobile);
    const mende2 = await ficheParRecherche(pg, MENDE, mobile);
    journal(`  lu, fiche : ${dire(mende2)}`);
    verifier(mende2.passe && passeALaMain(MENDE, [['commerces', 75]]), 'Mende reste colorée (passe ; recompte à la main : passe)');
    await retourListe(pg, mobile);
    const sv2 = await ficheParRecherche(pg, SAINT_VERAN, mobile);
    journal(`  lu, fiche : ${dire(sv2)}`);
    verifier(!sv2.passe && JSON.stringify(sv2.raisons) === JSON.stringify([RAISON_2]), `Saint-Véran non colorée, sa raison est exactement « ${RAISON_2} »`);
    verifier(insecables(sv2), 'espace insécable (U+00A0) avant « : » dans la raison');
    if (mobile) await cadrerFiche(pg, { bloc: false });
    else await cadrerBureau(pg, { bloc: false });
    await capturer(pg, `T6-etape-2-${nom}`);
    await retourListe(pg, mobile);

    // ——— Étape 3 ———
    etape(3);
    await toucher(pastille(pg, 'Restaurants', '10'), mobile);
    await pg.waitForFunction(() => location.search.includes('restaurants:10'), null, { timeout: 15_000 });
    verifier((await pastille(pg, 'Restaurants', '10').getAttribute('aria-pressed')) === 'true', '« 10 » de « Restaurants » cochée');
    journal(`  adresse lue : ${chemin(pg)}`);
    journal(`  fichier servi : Chamonix-Mont-Blanc (74056) commerces ${valeur(CHAMONIX, 'commerces')}, restaurants ${valeur(CHAMONIX, 'restaurants')} ; Saint-Véran (05157) commerces ${valeur(SAINT_VERAN, 'commerces')}, restaurants ${valeur(SAINT_VERAN, 'restaurants')}`);
    const cham3 = await ficheParRecherche(pg, CHAMONIX, mobile);
    journal(`  lu, fiche : ${dire(cham3)}`);
    verifier(cham3.passe && passeALaMain(CHAMONIX, [['commerces', 75], ['restaurants', 10]]), 'Chamonix-Mont-Blanc reste (passe ; recompte à la main : passe)');
    if (!mobile) {
      await cadrerBureau(pg, { bloc: false });
      await capturer(pg, `T6-etape-3-${nom}-chamonix`);
    }
    await retourListe(pg, mobile);
    const sv3 = await ficheParRecherche(pg, SAINT_VERAN, mobile);
    journal(`  lu, fiche : ${dire(sv3)}`);
    verifier(!sv3.passe && JSON.stringify(sv3.raisons) === JSON.stringify([RAISON_2, RAISON_3]), `Saint-Véran dit « ${RAISON_3} » (après « ${RAISON_2} »)`);
    verifier(insecables(sv3), 'espace insécable (U+00A0) avant « : » dans chaque raison');
    if (mobile) await cadrerFiche(pg, { bloc: false });
    else await cadrerBureau(pg, { bloc: false });
    await capturer(pg, `T6-etape-3-${nom}`);
    await retourListe(pg, mobile);

    // ——— Étape 4 ———
    etape(4);
    await toucher(pastille(pg, 'Âge moyen', /^42\sans$/), mobile);
    await pg.waitForFunction(() => location.search.includes('age:42'), null, { timeout: 15_000 });
    verifier((await pastille(pg, 'Âge moyen', /^42\sans$/).getAttribute('aria-pressed')) === 'true', '« 42 ans » de « Âge moyen » cochée');
    const adresse4 = chemin(pg);
    verifier(adresse4.includes('vie=commerces:75,restaurants:10,age:42'), `adresse lue : ${adresse4} (contient vie=commerces:75,restaurants:10,age:42)`);
    if (mobile) {
      await titreVieCategorie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await capturer(pg, `T6-etape-4-${nom}-criteres`);
    }
    const filtres4: [Cle, number][] = [['commerces', 75], ['restaurants', 10], ['age', 42]];
    for (const code of [BORDEAUX, LE_HAVRE, AUCH]) journal(`  fichier servi, ${commune(code).nom} (${code}) : commerces ${valeur(code, 'commerces')}, restaurants ${valeur(code, 'restaurants')}, âge ${valeur(code, 'age')} dixièmes`);
    const bx4 = await ficheParRecherche(pg, BORDEAUX, mobile);
    journal(`  lu, fiche : ${dire(bx4)}`);
    verifier(bx4.passe && passeALaMain(BORDEAUX, filtres4), 'Bordeaux reste (passe ; recompte à la main : passe)');
    if (!mobile) {
      await cadrerBureau(pg, { bloc: false });
      await capturer(pg, `T6-etape-4-${nom}-bordeaux`);
    }
    await retourListe(pg, mobile);
    const lh4 = await ficheParRecherche(pg, LE_HAVRE, mobile);
    journal(`  lu, fiche : ${dire(lh4)}`);
    verifier(lh4.passe && passeALaMain(LE_HAVRE, filtres4), 'Le Havre reste (passe ; recompte à la main : passe)');
    await retourListe(pg, mobile);
    const auch4 = await ficheParRecherche(pg, AUCH, mobile);
    journal(`  lu, fiche : ${dire(auch4)}`);
    verifier(!auch4.passe && JSON.stringify(auch4.raisons) === JSON.stringify([RAISON_4]), `Auch non, sa raison est exactement « ${RAISON_4} »`);
    verifier(insecables(auch4), 'espace insécable (U+00A0) avant « : » dans la raison');
    if (mobile) await cadrerFiche(pg, { bloc: false });
    else await cadrerBureau(pg, { bloc: false });
    await capturer(pg, `T6-etape-4-${nom}`);
    await retourListe(pg, mobile);

    // ——— Étape 5 ———
    etape(5);
    for (const code of CANTAL) journal(`  fichier servi, ${commune(code).nom} (${code}) : soins ${valeur(code, 'soins')} ; pour comparer, 15141 (commune d'origine) : ${valeur('15141', 'soins')}`);
    for (const code of CANTAL) {
      const f5 = await ficheParRecherche(pg, code, mobile);
      const soins = f5.lignes.find((x) => x.startsWith('Soins :')) ?? '(absente)';
      const attendu = lignesAttendues(code)[4];
      journal(`  lu, fiche de ${f5.titre} : ${f5.lignes.join(' | ')}`);
      verifier(soins !== 'Soins : pas de chiffre' && soins === attendu, `${f5.titre} : « ${soins} » a une valeur, celle du fichier servi (« ${attendu} »)`);
      if (code === CANTAL[0]) {
        if (mobile) await cadrerFiche(pg, { bloc: true });
        else await cadrerBureau(pg, { bloc: true });
        await capturer(pg, `T6-etape-5-${nom}`);
      }
      await retourListe(pg, mobile);
    }

    // ——— Étape 6 ———
    etape(6);
    const adresse6 = chemin(pg);
    journal(`  adresse copiée : ${adresse6}`);
    const avant = await etatReglages(pg);
    const listeAvant = await texteListe(pg, mobile);
    const resumeAvant = await resumeReplie(pg, mobile);
    const fichesAvant: Record<string, string> = {};
    for (const code of SIX) {
      fichesAvant[code] = dire(await ficheParRecherche(pg, code, mobile));
      await retourListe(pg, mobile);
    }
    const pg2 = await contexte.newPage();
    surveiller(pg2, erreurs);
    await ouvrirVraie(pg2, adresse6);
    const adresseApres = chemin(pg2);
    verifier(adresseApres === adresse6, `nouvel onglet, adresse : ${adresseApres}`);
    const apres = await etatReglages(pg2);
    journal(`  lu, onglet 1 : cochées ${avant.cochees.join(' ; ')} · curseurs ${avant.curseurs.join(' ; ')}`);
    journal(`  lu, onglet 2 : cochées ${apres.cochees.join(' ; ')} · curseurs ${apres.curseurs.join(' ; ')}`);
    verifier(JSON.stringify(avant) === JSON.stringify(apres), 'mêmes cases cochées et mêmes curseurs dans les deux onglets');
    const listeApres = await texteListe(pg2, mobile);
    journal(`  lu, liste, onglet 1 : « ${listeAvant.t} » ; onglet 2 : « ${listeApres.t} »`);
    verifier(listeAvant.t === listeApres.t && JSON.stringify(listeAvant.premieres) === JSON.stringify(listeApres.premieres), 'même liste (page sans plafond : pas de compte, même message)');
    const resumeApres = await resumeReplie(pg2, mobile);
    verifier(resumeAvant === resumeApres && /3 choix$/.test(resumeApres), `« Vie locale » repliée : onglet 1 « ${resumeAvant} », onglet 2 « ${resumeApres} »`);
    for (const code of SIX) {
      const d = dire(await ficheParRecherche(pg2, code, mobile));
      verifier(d === fichesAvant[code], `même sort dans les deux onglets : ${d}`);
      await retourListe(pg2, mobile);
    }
    if (mobile) await titreVieCategorie(pg2).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    else await cadrerBureau(pg2, { bloc: false });
    await capturer(pg2, `T6-etape-6-${nom}`);
    // En plus de l'étape : un cran de moins sur le curseur du loyer (← au clavier), dans les deux onglets, pour lire un
    // compte de communes (la page sans plafond n'en affiche pas).
    const comptes: string[] = [];
    for (const p of [pg, pg2]) {
      await p.bringToFront();
      if (mobile) await curseurLoyer(p).evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await curseurLoyer(p).focus();
      await p.keyboard.press('ArrowLeft');
      await p.waitForFunction(() => !location.search.includes('loyer=aucun'), null, { timeout: 15_000 });
      await p.waitForTimeout(500);
      const lu = await texteListe(p, mobile);
      comptes.push(`${chemin(p)} → « ${lu.t.match(/[\d ]+ communes? passen?t? tes critères/)?.[0] ?? lu.t.slice(0, 80)} » ; en tête : ${lu.premieres.slice(0, 3).join(' / ')}`);
    }
    journal(`  en plus, un cran sous « Sans limite » : onglet 1 ${comptes[0]}`);
    journal(`  en plus, un cran sous « Sans limite » : onglet 2 ${comptes[1]}`);
    verifier(comptes[0] === comptes[1], 'même adresse, même compte et même tête de liste dans les deux onglets, un cran sous « Sans limite »');
    await pg2.close();

    // ——— Étape 7 ———
    etape(7);
    const lireMentions = async (mentions: Locator, ou: string) => {
      const texte = blanc(await mentions.innerText());
      for (const m of MENTIONS) verifier(texte.includes(m), `${ou} : « ${m} »`);
    };
    if (!mobile) {
      const mentions = reglagesZone(pg).getByRole('contentinfo');
      verifier((await mentions.count()) === 1, 'un seul bloc de mentions dans le panneau de réglages');
      const place = await mentions.evaluate((el) => [el.nextElementSibling?.getAttribute('role'), el.nextElementSibling?.nextElementSibling == null]);
      verifier(JSON.stringify(place) === '["status",true]', 'les mentions sont le dernier bloc du panneau, juste avant le compte collé');
      await reglagesZone(pg).evaluate((el) => (el.scrollTop = el.scrollHeight));
      await lireMentions(mentions, 'bas du panneau');
      await capturer(pg, `T6-etape-7-${nom}`);
    } else {
      for (const [o, suffixe] of [['Les 10 premières', '-liste'], ['Critères', '']] as const) {
        await toucher(onglet(pg, o), mobile);
        const panneau = pg.getByRole('tabpanel', { name: o });
        const mentions = panneau.getByRole('contentinfo');
        verifier((await mentions.count()) === 1 && (await mentions.evaluate((el) => el.parentElement!.lastElementChild === el)), `onglet « ${o} » : un bloc de mentions, dernier élément de l'onglet`);
        await panneau.evaluate((el) => (el.scrollTop = el.scrollHeight));
        await lireMentions(mentions, `bas de l'onglet « ${o} »`);
        await capturer(pg, `T6-etape-7-${nom}${suffixe}`);
      }
    }
  } catch (e) {
    verifier(false, `arrêt : ${String(e).split('\n').slice(0, 14).join('\n      ')}`);
  } finally {
    const horsTache = erreurs.filter((e) => /favicon\.ico|data\.geopf\.fr/.test(e));
    const autres = erreurs.filter((e) => !horsTache.includes(e));
    if (horsTache.length) journal(`  hors de la tâche, non compté : ${horsTache.length} message(s) (favicon ou fond IGN)`);
    verifier(autres.length === 0, `erreurs de page ou de console : ${autres.length ? autres.join(' | ') : 'aucune'}`);
    journal(`${nom} : ${echecs.length ? `ÉCHECS ${echecs.length}` : 'toutes les vérifications passent'}`);
    await contexte.close();
  }
  return echecs;
}

test.beforeAll(async ({ playwright }) => {
  const request = await playwright.request.newContext();
  const version = (await (await request.get(`${BASE}/version.txt`)).text()).trim();
  await request.dispose();
  journal(`Version construite servie par ${BASE} : ${version}`);
  journal(`Fichier servi : dist/data/vie-locale.json, ${vie.codes.length} communes, age_france ${vie.age_france}`);
});

test('A — bureau 1 440 × 900 : étapes 1 à 7', async ({ browser }) => {
  expect(await parcours(browser, BUREAU)).toEqual([]);
});

test('B — téléphone 390 × 844 au toucher : étapes 1 à 7', async ({ browser }) => {
  expect(await parcours(browser, TELEPHONE)).toEqual([]);
});

// ——— C. Couleurs au pixel, fond de secours ———
const mx = (lon: number) => (lon + 180) / 360;
const my = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const NEUTRE = rgb(color['area-unranked']).map((v, i) => Math.round(v * carte['opacite-sans-plafond'] + rgb(color.background)[i] * (1 - carte['opacite-sans-plafond'])));
const ECARTEE = rgb(color['area-excluded']);

test('C — couleurs des communes aux étapes 2 à 4, lues au pixel sur le fond de secours (bureau)', async ({ browser }) => {
  const { echecs, verifier } = verifications();
  journal('\n=== C · couleurs sur la carte, fond de secours (data.geopf.fr coupé), 1 440 × 900 ===');
  journal(`attendu : colorée = couleur neutre à ${carte['opacite-sans-plafond'] * 100} % sur le socle (${NEUTRE.join(', ')}) ; non colorée = socle « area-excluded » (${ECARTEE.join(', ')}) ; lue à la mairie (point de reperes.json), ± 3 par canal`);
  const contexte = await browser.newContext(BUREAU.options);
  await contexte.route('https://data.geopf.fr/**', (r) => r.abort());
  const pg = await contexte.newPage();
  for (const [etapeN, adresse, filtres] of [
    [2, '/?loyer=aucun&vie=commerces:75', [['commerces', 75]]],
    [3, '/?loyer=aucun&vie=commerces:75,restaurants:10', [['commerces', 75], ['restaurants', 10]]],
    [4, '/?loyer=aucun&vie=commerces:75,restaurants:10,age:42', [['commerces', 75], ['restaurants', 10], ['age', 42]]],
  ] as [number, string, [Cle, number][]][]) {
    journal(`-- étape ${etapeN} : ${adresse}`);
    await ouvrirVraie(pg, adresse, 'secours');
    for (const code of SIX) {
      const vueAvant = await pg.getByTestId('carte').getAttribute('data-vue');
      const f = await ficheParRecherche(pg, code, false);
      await expect.poll(() => pg.getByTestId('carte').getAttribute('data-vue'), { timeout: 10_000 }).not.toBe(vueAvant);
      await pg.waitForTimeout(1500);
      const [z, lng, lat] = (await pg.getByTestId('carte').getAttribute('data-vue'))!.split(' ').map(Number);
      const toile = (await pg.locator('[data-testid="carte"] canvas').boundingBox())!;
      const [lon, la] = reperes[indexDe.get(code)!];
      const monde = 512 * 2 ** z;
      const point = { x: toile.x + toile.width / 2 + (mx(lon) - mx(lng)) * monde, y: toile.y + toile.height / 2 + (my(la) - my(lat)) * monde };
      const [px] = await readPixels(pg, [point]);
      const attenduePasse = passeALaMain(code, filtres);
      const cible = attenduePasse ? NEUTRE : ECARTEE;
      const ecart = Math.max(...px.map((v, i) => Math.abs(v - cible[i])));
      verifier(
        ecart <= 3 && f.passe === attenduePasse,
        `${commune(code).nom} (${code}) : pixel ${px.join(', ')} à la mairie (${Math.round(point.x)}, ${Math.round(point.y)} px) → ${attenduePasse ? 'colorée' : 'non colorée'} attendue (recompte à la main), écart ${ecart} ; fiche : ${f.passe ? 'passe' : 'ne passe pas'}`,
      );
      if ((etapeN === 2 && (code === SAINT_VERAN || code === AUCH)))
        await capturer(pg, `T6-couleurs-secours-etape-2-${code === AUCH ? 'auch' : 'saint-veran'}`);
      await retourListe(pg, false);
      await pg.waitForTimeout(1000); // retour à la France entière (fin du zoom) avant la commune suivante
    }
  }
  await contexte.close();
  journal(`C : ${echecs.length ? `ÉCHECS ${echecs.length}` : 'toutes les vérifications passent'}`);
  expect(echecs).toEqual([]);
});
