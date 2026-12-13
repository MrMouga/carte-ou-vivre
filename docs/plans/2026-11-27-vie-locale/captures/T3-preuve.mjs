// Tâche 3 de vie-locale (script jetable de preuve) : les six lignes de « Vie locale » sur la vraie page, vraies données,
// version construite servie par `npx vite preview --port 4180`.
//
// A. /?loyer=1200 : six lignes devant « Mairie élue en 2026 », rien de coché ; mesures dans la page : hauteur ajoutée par
//    les six lignes (distance du haut du contenu de la catégorie au titre « Mairie élue en 2026 », qui commençait en haut
//    avant la tâche), hauteur de chaque ligne, largeur de chaque libellé de pastille contre sa place.
// B. « Diversifiée » pour « Commerces » : la pastille est cochée, l'adresse porte vie=commerces:75, la liste est filtrée
//    (compte comparé à un recompte fait ici à la main sur public/data/, sans le code du filtre), « 1 choix » repliée, la
//    fiche de Saint-Véran (05157, ouverte par la recherche) dit pourquoi elle est écartée ; touchée encore, la pastille se
//    décoche. Au clavier en bureau : Entrée sur « Satisfaisante ».
// C. 375 × 548 à l'ouverture : le curseur « Loyer maximum » entier dans la feuille (H48 d'interface-telephone).
// Captures : la catégorie aux quatre largeurs ; « -entiere » = même largeur dans une fenêtre haute, pour voir toute la
// catégorie d'un coup (au téléphone, la feuille n'en montre qu'une partie à la fois).
//
// Usage (depuis la racine, serveur lancé) : node docs/plans/2026-11-27-vie-locale/captures/T3-preuve.mjs <dossier de sortie>
// Écrit dans ce dossier (hors du dépôt, copié ensuite dans captures/) : T3-preuve.txt et les captures T3-*.png / .jpg.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const RACINE = new URL('../../../../', import.meta.url).pathname;
const BASE = process.env.BASE ?? 'http://localhost:4180';
const OUT = process.argv[2];
if (!OUT) throw new Error('usage : node T3-preuve.mjs <dossier de sortie>');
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

// ——— Le compte attendu, depuis les fichiers servis (comme captures/T2-preuve.mjs) ———
const vite = await createServer({ root: RACINE, configFile: false, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false } });
const { communeDeLigne, evaluer } = await vite.ssrLoadModule('/src/domain/score.ts');
const { joindreAchats } = await vite.ssrLoadModule('/src/domain/prix.ts');
const { lireAdresse, lirePrix } = await vite.ssrLoadModule('/src/domain/url.ts');
const communes = joindreAchats(lire('communes.json').communes.map(communeDeLigne), lire('achat.json'));
const fichier = lire('vie-locale.json');
const depart = evaluer(communes, lireAdresse('?loyer=1200'), [], lirePrix('?loyer=1200')).classement.map((e) => e.commune);
await vite.close();
// Recompte à la main, sans le code du filtre : la note de commerces de chaque code INSEE, lue dans le fichier servi.
const commerces = new Map(fichier.codes.map((code, i) => [code, fichier.commerces[i]]));
const passe = (seuil) => depart.filter((c) => c.population !== 0 && (commerces.get(c.code) == null || commerces.get(c.code) >= seuil)).length;
const [attendu75, attendu60] = [passe(75), passe(60)];
journal(`Fichiers servis : ${communes.length} communes ; à /?loyer=1200 : ${depart.length} ; recompte à la main, commerces ≥ 75 : ${attendu75} ; ≥ 60 : ${attendu60}`);
journal(`Saint-Véran (05157) dans le fichier servi : commerces ${commerces.get('05157')}`);

// ——— La page ———
const navigateur = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const chemin = (pg) => new URL(pg.url()).pathname + new URL(pg.url()).search;
const reglagesZone = (pg) => pg.getByRole('region', { name: 'Réglages' });
const titreVie = (pg) => reglagesZone(pg).getByRole('heading', { level: 2, name: /^Vie locale/ }).getByRole('button');
const contenuVie = async (pg) => pg.locator(`[id="${await titreVie(pg).getAttribute('aria-controls')}"]`);
const categorie = (pg) => titreVie(pg).locator('xpath=../../..');
const groupe = (pg, ligne) => reglagesZone(pg).getByRole('group', { name: ligne, exact: true });
const pastille = (pg, ligne, nom) => groupe(pg, ligne).getByRole('button', { name: nom, exact: true });
const carteprete = (pg) => pg.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60000 });
/** Le fichier de la vie locale est arrivé : les pastilles des six lignes sont actives. */
async function lignesActives(pg) {
  await pastille(pg, 'Commerces', 'Diversifiée').waitFor();
  for (let i = 0; i < 200 && (await pastille(pg, 'Commerces', 'Diversifiée').isDisabled()); i++) await pg.waitForTimeout(100);
}
const LIGNES = ['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen'];
const ATTENDU = [
  'Commerces', 'Limitée', 'Satisfaisante', 'Diversifiée',
  'Restaurants', 'Au moins', '1', '3', '10',
  'Services de proximité', 'Limitée', 'Satisfaisante', 'Diversifiée',
  'Culture', 'Limitée', 'Satisfaisante', 'Diversifiée',
  'Soins', 'Limitée', 'Satisfaisante', 'Bonne',
  'Âge moyen', 'Sous', '38 ans', '42 ans', '50 ans',
  'Mairie élue en 2026', 'Gauche', 'Divers', 'Centre', 'Droite', 'Extrême droite', 'Sans étiquette',
];
/** « 34 674 communes passent tes critères » → 34674, lu dans la liste (sous 1 024 px : son onglet). */
async function compteListe(pg, mobile) {
  if (mobile) await pg.getByRole('tab', { name: 'Les 10 premières', exact: true }).click();
  const texte = nbsp(await pg.getByRole('region', { name: 'Les 10 premières' }).innerText());
  if (mobile) await pg.getByRole('tab', { name: 'Critères', exact: true }).click();
  const m = texte.match(/([\d ]+) communes? passent tes critères/);
  return m ? Number(m[1].replace(/ /g, '')) : null;
}
/** Le titre de la catégorie en haut du panneau (bureau) ou de l'onglet (téléphone). */
const enHaut = async (pg) => {
  await titreVie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await pg.waitForTimeout(400);
};
/** Mesures dans la page : hauteur ajoutée, hauteur de chaque ligne, largeur de chaque libellé de pastille contre sa place. */
async function mesurer(pg) {
  const contenu = await contenuVie(pg);
  const haut = (await contenu.boundingBox()).y;
  const mairie = (await reglagesZone(pg).getByText('Mairie élue en 2026', { exact: true }).boundingBox()).y;
  const parLigne = [];
  for (const nom of LIGNES) {
    const g = groupe(pg, nom);
    const ligne = await g.locator('xpath=..').boundingBox();
    const libelle = await g.locator('xpath=..').locator('span').first().evaluate((s) => {
      const r = document.createRange();
      r.selectNodeContents(s);
      return { lignes: r.getClientRects().length, largeur: r.getBoundingClientRect().width, place: s.parentElement.clientWidth };
    });
    const cases = await g.getByRole('button').evaluateAll((bs) =>
      bs.map((b) => {
        const r = document.createRange();
        r.selectNodeContents(b);
        const s = getComputedStyle(b);
        return {
          libelle: b.textContent,
          lignes: r.getClientRects().length,
          largeur: r.getBoundingClientRect().width,
          place: b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight),
          hauteur: b.getBoundingClientRect().height,
          police: `${s.fontFamily.split(',')[0]} ${s.fontSize}`,
        };
      }),
    );
    parLigne.push({ nom, hauteur: ligne.height, libelle, cases });
  }
  return { ajoutee: mairie - haut, parLigne };
}
function dire(m) {
  journal(`  hauteur ajoutée par les six lignes et le filet : ${r1(m.ajoutee)} px`);
  for (const l of m.parLigne) {
    journal(`  ${l.nom} : ligne de ${r1(l.hauteur)} px ; libellé ${r1(l.libelle.largeur)} px sur ${l.libelle.lignes} ligne(s) dans ${r1(l.libelle.place)} px ; cases : ${l.cases.map((c) => `« ${nbsp(c.libelle)} » ${r1(c.largeur)} px pour ${r1(c.place)}`).join(', ')} (hauteur ${r1(l.cases[0].hauteur)} px, ${l.cases[0].police})`);
  }
}
const casesCoupees = (m) => m.parLigne.flatMap((l) => l.cases.filter((c) => c.lignes !== 1 || c.largeur > c.place).map((c) => `${l.nom} · ${nbsp(c.libelle)}`));

async function parcours(nom, options, mobile) {
  journal(`\n=== ${nom} ===`);
  const contexte = await navigateur.newContext(options);
  const pg = await contexte.newPage();
  const erreursPage = [];
  pg.on('pageerror', (e) => erreursPage.push(String(e)));
  pg.on('console', (m) => m.type() === 'error' && erreursPage.push(`${m.text()} [${m.location().url}]`));
  const toucher = (l) => (mobile ? l.tap() : l.click());

  journal('A. /?loyer=1200');
  await pg.goto(`${BASE}/?loyer=1200`);
  await carteprete(pg);
  await lignesActives(pg);
  const contenu = await contenuVie(pg);
  const textes = (await contenu.locator('span, button').allTextContents()).map((t) => nbsp(t).trim());
  verifier(JSON.stringify(textes) === JSON.stringify(ATTENDU), `ordre lu dans la catégorie : ${textes.join(' | ')}`);
  const groupes = await contenu.getByRole('group').evaluateAll((els) => els.map((g) => g.getAttribute('aria-label') ?? document.getElementById(g.getAttribute('aria-labelledby')).textContent));
  verifier(JSON.stringify(groupes) === JSON.stringify([...LIGNES, 'Mairie élue en 2026']), `groupes nommés : ${groupes.join(', ')}`);
  const decrits = await contenu.getByRole('group').evaluateAll((els) => els.map((g) => (g.getAttribute('aria-describedby') ? document.getElementById(g.getAttribute('aria-describedby')).textContent : '')).filter(Boolean).map((t) => t.slice(0, 20)));
  journal(`  groupes décrits (aria-describedby) : ${decrits.map(nbsp).join(' | ')}`);
  const etats = await contenu.getByRole('button').evaluateAll((bs) => ({ n: bs.length, inactives: bs.filter((b) => b.disabled).length, cochees: bs.filter((b) => b.getAttribute('aria-pressed') === 'true').length }));
  verifier(etats.n === 24 && etats.inactives === 0 && etats.cochees === 0, `24 pastilles (18 + 6 de la mairie), ${etats.inactives} inactive, ${etats.cochees} cochée`);
  const n0 = await compteListe(pg, mobile);
  verifier(n0 === depart.length, `liste : ${n0} communes (attendu ${depart.length})`);
  const m = await mesurer(pg);
  dire(m);
  if (mobile) {
    verifier(m.ajoutee <= 350, `H226 : ${r1(m.ajoutee)} px ajoutés, limite 350`);
    verifier(m.parLigne.every((l) => l.cases[0].hauteur >= 44), 'cases de 44 px de haut au moins');
  }
  const coupees = casesCoupees(m);
  verifier(coupees.length === 0, `libellés de pastille coupés ou sur deux lignes : ${coupees.length ? coupees.join(', ') : 'aucun'}`);
  await enHaut(pg);
  await pg.screenshot({ path: `${OUT}/T3-categorie-${nom}.jpg`, type: 'jpeg', quality: 85 });
  journal(`  capture : T3-categorie-${nom}.jpg (rien de coché)`);

  journal('B. « Diversifiée » pour « Commerces »');
  await toucher(pastille(pg, 'Commerces', 'Diversifiée'));
  verifier((await pastille(pg, 'Commerces', 'Diversifiée').getAttribute('aria-pressed')) === 'true', '« Diversifiée » cochée');
  await pg.waitForFunction(() => location.search.includes('vie='));
  verifier(chemin(pg) === '/?loyer=1200&vie=commerces:75', `adresse ${chemin(pg)}`);
  const n1 = await compteListe(pg, mobile);
  verifier(n1 === attendu75, `liste filtrée : ${n1} communes (recompte à la main : ${attendu75})`);
  await enHaut(pg);
  await pg.screenshot({ path: `${OUT}/T3-categorie-${nom}-diversifiee.jpg`, type: 'jpeg', quality: 85 });
  journal(`  capture : T3-categorie-${nom}-diversifiee.jpg`);
  await titreVie(pg).click();
  const replie = nbsp(await titreVie(pg).innerText()).replace(/\s+/g, ' ').trim();
  verifier(/1 choix$/.test(replie), `« Vie locale » repliée dit : ${replie}`);
  await titreVie(pg).click();

  if (!mobile) {
    // Au clavier : Entrée sur « Satisfaisante » la coche et décoche « Diversifiée ».
    await pastille(pg, 'Commerces', 'Satisfaisante').focus();
    await pg.keyboard.press('Enter');
    await pg.waitForFunction(() => location.search.includes('commerces:60'));
    const cochees = await groupe(pg, 'Commerces').getByRole('button', { pressed: true }).allTextContents();
    verifier(chemin(pg) === '/?loyer=1200&vie=commerces:60' && cochees.join() === 'Satisfaisante', `au clavier (Entrée) : adresse ${chemin(pg)}, cochée : ${cochees.join()}`);
    const n2 = await compteListe(pg, mobile);
    verifier(n2 === attendu60, `liste : ${n2} communes (recompte à la main, ≥ 60 : ${attendu60})`);
    await pg.keyboard.press('Tab');
    await pg.keyboard.press('Space');
    await pg.waitForFunction(() => location.search.includes('commerces:75'));
    verifier(chemin(pg) === '/?loyer=1200&vie=commerces:75', `Tab puis Espace : la case suivante, adresse ${chemin(pg)}`);

    // La fiche d'une commune écartée, ouverte par la recherche (bureau seulement : même fiche au téléphone).
    try {
      await pg.getByRole('button', { name: 'Chercher une commune' }).first().click();
      await pg.getByRole('combobox', { name: 'Chercher une commune' }).fill('05350');
      await pg.getByRole('option', { name: /Saint-Véran/ }).first().click();
      const fiche = pg.getByRole('region', { name: /\(\w+\)$/ });
      await fiche.getByRole('heading', { level: 2 }).waitFor();
      const raisons = (await fiche.getByRole('listitem').allTextContents()).map(nbsp);
      const titreFiche = nbsp(await fiche.getByRole('heading', { level: 2 }).innerText());
      verifier(raisons.includes(`Commerces ${commerces.get('05157')} : sous ton niveau « Diversifiée » (75)`), `fiche de ${titreFiche}, raisons : ${raisons.filter((r) => r.startsWith('Commerces')).join(' | ')}`);
      await pg.screenshot({ path: `${OUT}/T3-fiche-saint-veran-${nom}.jpg`, type: 'jpeg', quality: 85 });
      journal(`  capture : T3-fiche-saint-veran-${nom}.jpg`);
      await fiche.getByRole('button', { name: '← Les 10 premières' }).click();
    } catch (e) {
      verifier(false, `fiche de Saint-Véran par la recherche : ${String(e).split('\n')[0]}`);
    }
  }

  // Toucher la pastille cochée la décoche.
  await toucher(pastille(pg, 'Commerces', 'Diversifiée'));
  await pg.waitForFunction(() => !location.search.includes('vie='));
  const n3 = await compteListe(pg, mobile);
  verifier(chemin(pg) === '/?loyer=1200' && n3 === depart.length, `« Diversifiée » touchée encore : adresse ${chemin(pg)}, liste ${n3}`);
  // Hors de la tâche, notés sans compter : le site n'a pas de favicon.ico (404 demandé par le navigateur), et le fond IGN
  // (data.geopf.fr) dépend du réseau de la machine.
  const horsTache = erreursPage.filter((e) => /favicon\.ico|data\.geopf\.fr/.test(e));
  const erreurs = erreursPage.filter((e) => !horsTache.includes(e));
  if (horsTache.length) journal(`  hors de la tâche, non compté : ${horsTache.join(' | ')}`);
  verifier(erreurs.length === 0, `erreurs de page ou de console : ${erreurs.length ? erreurs.join(' | ') : 'aucune'}`);
  await contexte.close();
}

/** La catégorie entière en une image : même largeur, fenêtre haute (au téléphone, la feuille en montre une partie à la fois). */
async function entiere(nom, options, mobile) {
  const contexte = await navigateur.newContext(options);
  const pg = await contexte.newPage();
  await pg.goto(`${BASE}/?loyer=1200`);
  await carteprete(pg);
  await lignesActives(pg);
  await enHaut(pg);
  await categorie(pg).screenshot({ path: `${OUT}/T3-categorie-${nom}-entiere.png` });
  await (mobile ? pastille(pg, 'Commerces', 'Diversifiée').tap() : pastille(pg, 'Commerces', 'Diversifiée').click());
  await (mobile ? pastille(pg, 'Restaurants', '3').tap() : pastille(pg, 'Restaurants', '3').click());
  await (mobile ? pastille(pg, 'Âge moyen', '42 ans').tap() : pastille(pg, 'Âge moyen', '42 ans').click());
  await pg.waitForFunction(() => location.search.includes('age:42'));
  await enHaut(pg);
  await categorie(pg).screenshot({ path: `${OUT}/T3-categorie-${nom}-entiere-cochee.png` });
  journal(`\n${nom} : captures T3-categorie-${nom}-entiere.png et -entiere-cochee.png (fenêtre haute ; « Diversifiée », « 3 » et « 42 ans » cochées ; adresse ${chemin(pg)})`);
  await contexte.close();
}

try {
  await parcours('1440x900', { viewport: { width: 1440, height: 900 } }, false);
  await parcours('390x844', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, true);
  await parcours('375x667', { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, true);

  journal('\n=== 375x548, à l’ouverture ===');
  const contexte = await navigateur.newContext({ viewport: { width: 375, height: 548 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const pg = await contexte.newPage();
  await pg.goto(`${BASE}/?loyer=1200`);
  await carteprete(pg);
  await lignesActives(pg);
  const f = await pg.locator('[data-testid="feuille"]').boundingBox();
  const curseur = await pg.getByRole('slider', { name: 'Loyer maximum' }).boundingBox();
  verifier(curseur.y >= f.y && curseur.y + curseur.height <= 548, `curseur « Loyer maximum » de ${r1(curseur.y)} à ${r1(curseur.y + curseur.height)} px, feuille à partir de ${r1(f.y)} px, écran de 548 px`);
  const titre = await titreVie(pg).boundingBox();
  journal(`  titre « Vie locale » à ${r1(titre.y)} px (sous le curseur, plus bas dans l’onglet)`);
  await pg.screenshot({ path: `${OUT}/T3-ouverture-375x548.jpg`, type: 'jpeg', quality: 85 });
  journal('  capture : T3-ouverture-375x548.jpg');
  await contexte.close();

  await entiere('1440', { viewport: { width: 1440, height: 1400 } }, false);
  await entiere('390', { viewport: { width: 390, height: 1700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, true);
  await entiere('375', { viewport: { width: 375, height: 1700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, true);
} finally {
  await navigateur.close();
  journal(`\n${echecs.length ? `ÉCHECS : ${echecs.length}\n- ${echecs.join('\n- ')}` : 'Toutes les vérifications passent.'}`);
  writeFileSync(`${OUT}/T3-preuve.txt`, lignes.join('\n') + '\n');
}
process.exit(echecs.length ? 1 : 0);
