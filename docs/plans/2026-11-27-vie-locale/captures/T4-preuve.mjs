// Tâche 4 de vie-locale (script de preuve) : la vraie page, vraies données, version construite servie par
// `npx vite preview --port 4180`. Sur le modèle de captures/T3-preuve.mjs.
//
// A. 390 × 844 au toucher (AC-19) : onglet « Critères » défilé jusqu'à « Vie locale » (capture), « Diversifiée » touchée
//    pour « Commerces », vie=commerces:75, « Les 10 premières » filtrée (compte recompté ici à la main dans le fichier
//    servi, sans le code du filtre) ; puis les mentions au bas des deux onglets (AC-17, captures).
// B. 1 440 × 900 : les mentions au bas du panneau de réglages, avant le compte collé (AC-17, capture) ; les autres lignes
//    filtrées par l'adresse (« 3 » restaurants, « 42 ans », « Bonne » des soins, puis les trois ensemble), chaque compte
//    recompté à la main ; les trois liens d'AC-16 avec les vrais métiers (V1X80 = « Infirmiers et sages-femmes »).
// Fond : le vrai fond Plan IGN ; si la carte n'est pas prête en 60 s ou tombe sur le fond de secours (style IGN sans réponse
// dans Chromium, passager, 2026-12-13 et 2026-12-14), jusqu'à 3 ouvertures ; le fond obtenu est écrit.
//
// Usage (depuis la racine, serveur lancé) : node docs/plans/2026-11-27-vie-locale/captures/T4-preuve.mjs <dossier de sortie>
// Écrit dans ce dossier (hors du dépôt, copié ensuite dans captures/) : T4-preuve.txt et les captures T4-*.jpg.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const RACINE = new URL('../../../../', import.meta.url).pathname;
const BASE = process.env.BASE ?? 'http://localhost:4180';
const OUT = process.argv[2];
if (!OUT) throw new Error('usage : node T4-preuve.mjs <dossier de sortie>');
const lignes = [];
const journal = (...a) => {
  const l = [new Date().toLocaleTimeString('fr-FR'), ...a].join(' ');
  lignes.push(l);
  console.log(l);
};
const echecs = [];
const verifier = (ok, quoi) => {
  journal(ok ? '  ok   ' : '  ÉCHEC', quoi);
  if (!ok) echecs.push(quoi);
};
const NBSP = String.fromCharCode(0xa0);
const NNBSP = String.fromCharCode(0x202f);
const nbsp = (t) => (t ?? '').replaceAll(NBSP, ' ').replaceAll(NNBSP, ' ');
const lire = (f) => JSON.parse(readFileSync(`${RACINE}public/data/${f}`, 'utf8'));
const r1 = (x) => Math.round(x * 10) / 10;

// ——— Les comptes attendus, recomptés à la main dans le fichier servi (le filtre de la page n'est pas appelé) ———
const vite = await createServer({ root: RACINE, configFile: false, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false } });
const { communeDeLigne, evaluer } = await vite.ssrLoadModule('/src/domain/score.ts');
const { joindreAchats } = await vite.ssrLoadModule('/src/domain/prix.ts');
const { lireAdresse, lirePrix } = await vite.ssrLoadModule('/src/domain/url.ts');
const communes = joindreAchats(lire('communes.json').communes.map(communeDeLigne), lire('achat.json'));
const fichier = lire('vie-locale.json');
// Les communes de /?loyer=1200 sans vie locale : le filtre de la page n'entre pas dans ce compte.
const depart = evaluer(communes, lireAdresse('?loyer=1200'), [], lirePrix('?loyer=1200')).classement.map((e) => e.commune);
await vite.close();
const colonne = (cle) => new Map(fichier.codes.map((code, i) => [code, fichier[cle][i]]));
const V = { commerces: colonne('commerces'), restaurants: colonne('restaurants'), soins: colonne('soins'), age: colonne('age') };
/** R68 à la main : population 0 ne passe jamais ; sans chiffre passe ; ≥ pour notes et restaurants ; âge strictement sous le plafond, en dixièmes. */
const passeLigne = (c, cle, niveau) => {
  if (c.population === 0) return false;
  const v = V[cle].get(c.code);
  if (v == null) return true;
  return cle === 'age' ? v < niveau * 10 : v >= niveau;
};
const compter = (filtres) => depart.filter((c) => filtres.every(([cle, n]) => passeLigne(c, cle, n))).length;
journal(`Fichiers servis : ${communes.length} communes ; à /?loyer=1200 : ${depart.length} ; âge des Français ${fichier.age_france} dixièmes`);

// ——— La page ———
const navigateur = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const chemin = (pg) => new URL(pg.url()).pathname + new URL(pg.url()).search;
const reglagesZone = (pg) => pg.getByRole('region', { name: 'Réglages' });
const titreVie = (pg) => reglagesZone(pg).getByRole('heading', { level: 2, name: /^Vie locale/ }).getByRole('button');
const groupe = (pg, ligne) => reglagesZone(pg).getByRole('group', { name: ligne, exact: true });
const pastille = (pg, ligne, nom) => groupe(pg, ligne).getByRole('button', { name: nom, exact: true });
const onglet = (pg, nom) => pg.getByRole('tab', { name: nom, exact: true });
const MENTIONS = [
  'Commerces, restaurants, services et lieux culturels : Insee, base permanente des équipements 2025 (fichier du 02/11/2026)',
  "Accès aux soins : Drees, indicateur d'accessibilité potentielle localisée 2024 (publié le 22/07/2026)",
  'Âge moyen : Insee, recensement de la population 2023',
];
const AVANT = "Temps d'accès aux services : Insee, base permanente des équipements, distancier Metric-OSRM, © les contributeurs d'OpenStreetMap et du projet OSRM (équipements 2025)";

/** Ouvre une adresse, carte prête et fichier de la vie locale arrivé (pastilles actives) ; rend le fond obtenu. */
async function ouvrir(pg, adresse) {
  for (let essai = 1; ; essai++) {
    await pg.goto(BASE + adresse);
    const prete = await pg.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60000 }).then(() => true, () => false);
    const fond = prete ? await pg.getByTestId('carte').getAttribute('data-fond') : null;
    if ((prete && fond === 'ign') || essai === 3) {
      if (!prete) throw new Error(`carte pas prête en 60 s, ${essai} essais`);
      await pastille(pg, 'Commerces', 'Diversifiée').waitFor();
      for (let i = 0; i < 200 && (await pastille(pg, 'Commerces', 'Diversifiée').isDisabled()); i++) await pg.waitForTimeout(100);
      if (essai > 1 || fond !== 'ign') journal(`  (${adresse} : ${essai} ouverture(s), fond « ${fond} »)`);
      return fond;
    }
    journal(`  (ouverture ${essai} de ${adresse} : carte ${prete ? `prête sur le fond « ${fond} »` : 'pas prête en 60 s'}, nouvel essai)`);
  }
}
/** « 34 674 communes passent tes critères » → 34674, lu dans la liste (sous 1 024 px : son onglet, puis retour aux critères). */
async function compteListe(pg, mobile) {
  if (mobile) await onglet(pg, 'Les 10 premières').click();
  const region = pg.getByRole('region', { name: 'Les 10 premières' });
  await region.waitFor();
  const texte = nbsp(await region.innerText());
  const premiere = nbsp((await region.getByRole('button').first().getAttribute('aria-label')) ?? '');
  if (mobile) await onglet(pg, 'Critères').click();
  const m = texte.match(/([\d ]+) communes? passen?t? tes critères/);
  return { n: m ? Number(m[1].replace(/ /g, '')) : null, premiere };
}
async function lireMentions(pg, mentions, nom) {
  const texte = nbsp(await mentions.innerText()).replace(/\s+/g, ' ');
  for (const t of [...MENTIONS, AVANT]) verifier(texte.includes(t), `${nom} : mentions contiennent « ${t.slice(0, 60)}… »`);
  const i = texte.indexOf(AVANT);
  verifier(i >= 0 && texte.indexOf(MENTIONS[0]) > i, `${nom} : les trois mentions viennent après celle des temps d'accès aux services`);
}

try {
  // ——— A. Téléphone 390 × 844 au toucher ———
  journal('\n=== A. 390 × 844, au toucher ===');
  let contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  let pg = await contexte.newPage();
  const erreursPage = [];
  const surveiller = (p) => {
    p.on('pageerror', (e) => erreursPage.push(String(e)));
    p.on('console', (m) => m.type() === 'error' && erreursPage.push(`${m.text()} [${m.location().url}]`));
  };
  surveiller(pg);
  const fondA = await ouvrir(pg, '/?loyer=1200');
  journal(`  fond : ${fondA}`);
  await onglet(pg, 'Critères').tap();
  const criteres = pg.getByRole('tabpanel', { name: 'Critères' });
  const titres = (await criteres.getByRole('heading', { level: 2 }).allTextContents()).map((t) => nbsp(t).trim());
  verifier(titres.indexOf('Vie locale') === titres.indexOf('Cadre de vie') + 1, `titres de l'onglet : ${titres.join(' | ')}`);
  // Défilé jusqu'aux six lignes : le titre « Vie locale » en haut de l'onglet.
  await titreVie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await pg.waitForTimeout(400);
  const o = await criteres.boundingBox();
  const vus = [];
  for (const l of ['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen']) {
    const b = await groupe(pg, l).boundingBox();
    if (b.y >= o.y && b.y + b.height <= Math.min(o.y + o.height, 844)) vus.push(l);
  }
  journal(`  lignes entières à l'écran, titre « Vie locale » en haut de l'onglet : ${vus.join(', ')} (onglet de ${r1(o.y)} à ${r1(o.y + o.height)} px)`);
  await pg.screenshot({ path: `${OUT}/T4-criteres-390x844-six-lignes.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T4-criteres-390x844-six-lignes.jpg');
  // L'onglet ne montre que quatre lignes à la fois : la suite, défilée jusqu'à « Âge moyen » en bas.
  await groupe(pg, 'Âge moyen').evaluate((el) => {
    const panneau = el.closest('[role="tabpanel"]');
    panneau.scrollTop += el.getBoundingClientRect().bottom - (innerHeight - 16);
  });
  await pg.waitForTimeout(400);
  const vusSuite = [];
  for (const l of ['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen']) {
    const g = await groupe(pg, l).boundingBox();
    if (g.y >= o.y && g.y + g.height <= Math.min(o.y + o.height, 844)) vusSuite.push(l);
  }
  journal(`  défilé jusqu'à « Âge moyen » : lignes entières à l'écran : ${vusSuite.join(', ')}`);
  await pg.screenshot({ path: `${OUT}/T4-criteres-390x844-six-lignes-suite.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T4-criteres-390x844-six-lignes-suite.jpg');
  // AC-19 : « Diversifiée » amenée à l'écran, touchée.
  const b = pastille(pg, 'Commerces', 'Diversifiée');
  await b.evaluate((el) => {
    const panneau = el.closest('[role="tabpanel"]');
    panneau.scrollTop += el.getBoundingClientRect().bottom - (innerHeight - 16);
  });
  const p = await b.boundingBox();
  await pg.touchscreen.tap(p.x + p.width / 2, p.y + p.height / 2);
  await pg.waitForFunction(() => location.search.includes('vie='));
  verifier((await b.getAttribute('aria-pressed')) === 'true', '« Diversifiée » cochée au toucher');
  verifier(chemin(pg) === '/?loyer=1200&vie=commerces:75', `adresse ${chemin(pg)}`);
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${OUT}/T4-criteres-390x844-diversifiee.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T4-criteres-390x844-diversifiee.jpg');
  await onglet(pg, 'Les 10 premières').tap();
  const liste = pg.getByRole('region', { name: 'Les 10 premières' });
  const texteListe = nbsp(await liste.innerText());
  const m = texteListe.match(/([\d ]+) communes passent tes critères/);
  const attendu75 = compter([['commerces', 75]]);
  verifier(m && Number(m[1].replace(/ /g, '')) === attendu75, `« Les 10 premières » : ${m?.[0]} (recompte à la main : ${attendu75})`);
  journal(`  en tête : ${nbsp(await liste.getByRole('button').first().getAttribute('aria-label'))}`);
  await pg.screenshot({ path: `${OUT}/T4-liste-390x844-diversifiee.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T4-liste-390x844-diversifiee.jpg');
  // AC-17 : les mentions au bas des deux onglets.
  for (const [nom, fichierCapture] of [['Les 10 premières', 'liste'], ['Critères', 'criteres']]) {
    await onglet(pg, nom).tap();
    const panneau = pg.getByRole('tabpanel', { name: nom });
    const mentions = panneau.getByRole('contentinfo');
    verifier((await mentions.count()) === 1 && (await mentions.evaluate((el) => el.parentElement.lastElementChild === el)), `onglet « ${nom} » : un bloc de mentions, dernier élément de l'onglet`);
    await panneau.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await pg.waitForTimeout(300);
    await lireMentions(pg, mentions, `onglet « ${nom} »`);
    await pg.screenshot({ path: `${OUT}/T4-mentions-390x844-${fichierCapture}.jpg`, type: 'jpeg', quality: 85 });
    journal(`  capture : T4-mentions-390x844-${fichierCapture}.jpg`);
  }
  await contexte.close();

  // ——— B. Bureau 1 440 × 900 ———
  journal('\n=== B. 1 440 × 900 ===');
  contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 } });
  pg = await contexte.newPage();
  surveiller(pg);
  const fondB = await ouvrir(pg, '/?loyer=1200');
  journal(`  fond : ${fondB}`);
  const mentions = reglagesZone(pg).getByRole('contentinfo');
  verifier((await mentions.count()) === 1, 'un bloc de mentions dans le panneau de réglages');
  verifier(JSON.stringify(await mentions.evaluate((el) => [el.nextElementSibling?.getAttribute('role'), el.nextElementSibling?.nextElementSibling == null])) === '["status",true]', 'les mentions sont le dernier bloc du panneau, juste avant le compte collé');
  // Panneau défilé jusqu'au bout, comme l'utilisateur (un `scrollIntoView` cacherait le bas des mentions sous le compte collé).
  await reglagesZone(pg).evaluate((el) => (el.scrollTop = el.scrollHeight));
  await pg.waitForTimeout(300);
  const [bm, bs] = [await mentions.boundingBox(), await pg.getByRole('status').first().boundingBox()];
  verifier(bm.y + bm.height <= bs.y + 0.5, `panneau défilé jusqu'au bout : mentions entières au-dessus du compte (bas ${r1(bm.y + bm.height)} px, compte à ${r1(bs.y)} px)`);
  await lireMentions(pg, mentions, 'panneau de réglages');
  await pg.screenshot({ path: `${OUT}/T4-mentions-1440x900.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T4-mentions-1440x900.jpg');

  // Les autres lignes, ouvertes par l'adresse, recomptées à la main.
  for (const [adresse, filtres] of [
    ['/?loyer=1200&vie=restaurants:3', [['restaurants', 3]]],
    ['/?loyer=1200&vie=age:42', [['age', 42]]],
    ['/?loyer=1200&vie=soins:75', [['soins', 75]]],
    ['/?loyer=1200&vie=commerces:60,restaurants:3,age:42', [['commerces', 60], ['restaurants', 3], ['age', 42]]],
  ]) {
    await ouvrir(pg, adresse);
    const { n, premiere } = await compteListe(pg, false);
    const attendu = compter(filtres);
    verifier(n === attendu && chemin(pg) === adresse, `${adresse} : ${n} communes (recompte à la main : ${attendu}) ; en tête : ${premiere}`);
  }

  // AC-16 avec les vrais métiers.
  for (const [lien, reecrite, cochees] of [
    ['/?loyer=1200&vie=age:42,age:50,commerces:50,bars:3', '/?loyer=1200&vie=age:42', ['42 ans']],
    ['/?loyer=1200&metier=V1X80&vie=restaurants:3&mairie=gauche', '/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80', ['3', 'Gauche']],
    ['/?loyer=1200&vie=soins:10', '/?loyer=1200', []],
  ]) {
    await ouvrir(pg, lien);
    await pg.waitForTimeout(300);
    const contenu = pg.locator(`[id="${await titreVie(pg).getAttribute('aria-controls')}"]`);
    const c = (await contenu.getByRole('button', { pressed: true }).allTextContents()).map(nbsp);
    verifier(chemin(pg) === reecrite && JSON.stringify(c) === JSON.stringify(cochees), `AC-16 ${lien} → ${chemin(pg)} ; cochées : ${c.join(', ') || 'aucune'}`);
    if (lien.includes('V1X80')) verifier((await reglagesZone(pg).getByRole('button', { name: 'Retirer Infirmiers et sages-femmes', exact: true }).count()) === 1, 'le métier V1X80 est connu de la page : « Infirmiers et sages-femmes » affiché');
  }
  await contexte.close();

  const horsTache = erreursPage.filter((e) => /favicon\.ico|data\.geopf\.fr/.test(e));
  const erreurs = erreursPage.filter((e) => !horsTache.includes(e));
  if (horsTache.length) journal(`  hors de la tâche, non compté : ${horsTache.length} message(s) (favicon ou fond IGN)`);
  verifier(erreurs.length === 0, `erreurs de page ou de console : ${erreurs.length ? erreurs.join(' | ') : 'aucune'}`);
} finally {
  await navigateur.close();
  journal(`\n${echecs.length ? `ÉCHECS : ${echecs.length}\n- ${echecs.join('\n- ')}` : 'Toutes les vérifications passent.'}`);
  writeFileSync(`${OUT}/T4-preuve.txt`, lignes.join('\n') + '\n');
}
process.exit(echecs.length ? 1 : 0);
