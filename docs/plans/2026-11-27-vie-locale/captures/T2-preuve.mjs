// Tâche 2 de vie-locale (script jetable de preuve) : le fichier de la vie locale chargé par la vraie page, sur les vraies
// données, version construite servie par `npx vite preview --port 4180` (pas de mode strict de React : une seule demande).
//
// A. /?loyer=1200 : vie-locale.json est demandé une fois, après la carte prête ; la liste est là ; aucune erreur.
// B. /?loyer=1200&vie=commerces:75 : le fichier arrive avec les autres données (avant la carte), la liste est filtrée ; son
//    compte est comparé à un recompte fait ici à la main sur public/data/ (R68 : parmi les communes qui passent à
//    /?loyer=1200, celles qui ont au moins un habitant et dont la note de commerces est absente ou d'au moins 75).
// C. Le fichier mis en erreur par le script (réponse 500), en bureau 1 440 × 900 puis à 390 × 844 au toucher : la catégorie
//    dit « Vie locale indisponible. » et « Réessayer », le reste marche ; fichier rétabli, « Réessayer » le recharge et le
//    focus est au titre. Captures de la catégorie dans les deux états.
//
// Usage (depuis la racine, serveur lancé) : node docs/plans/2026-11-27-vie-locale/captures/T2-preuve.mjs <dossier de sortie>
// Écrit dans ce dossier (hors du dépôt, copié ensuite dans captures/) : T2-preuve.txt et les captures T2-*.png / .jpg.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const RACINE = new URL('../../../../', import.meta.url).pathname;
const BASE = process.env.BASE ?? 'http://localhost:4180';
const OUT = process.argv[2];
if (!OUT) throw new Error('usage : node T2-preuve.mjs <dossier de sortie>');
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
const nbsp = (t) => (t ?? '').replace(/[  ]/g, ' ');
const lire = (f) => JSON.parse(readFileSync(`${RACINE}public/data/${f}`, 'utf8'));

// ——— Le compte attendu, depuis les fichiers servis ———
// Vite ne sert ici qu'à charger les modules TypeScript de src/domain/ (comme captures/T0d-listes.mjs) : pas de page.
const vite = await createServer({ root: RACINE, configFile: false, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false } });
const { communeDeLigne, evaluer } = await vite.ssrLoadModule('/src/domain/score.ts');
const { joindreAchats } = await vite.ssrLoadModule('/src/domain/prix.ts');
const { lireAdresse, lirePrix } = await vite.ssrLoadModule('/src/domain/url.ts');
const { lireVieLocale } = await vite.ssrLoadModule('/src/domain/vieLocale.ts');
const communes = joindreAchats(lire('communes.json').communes.map(communeDeLigne), lire('achat.json'));
const fichier = lire('vie-locale.json');
const depart = evaluer(communes, lireAdresse('?loyer=1200'), [], lirePrix('?loyer=1200')).classement.map((e) => e.commune);
// Recompte à la main, sans le code du filtre : la note de commerces de chaque code, lue dans le fichier.
const commerces = new Map(fichier.codes.map((code, i) => [code, fichier.commerces[i]]));
const attendu = depart.filter((c) => c.population !== 0 && (commerces.get(c.code) == null || commerces.get(c.code) >= 75)).length;
const parLeCode = evaluer(communes, lireAdresse('?loyer=1200&vie=commerces:75'), [], lirePrix('?loyer=1200'), undefined, undefined, lireVieLocale(fichier)).classement.length;
await vite.close();
journal(`Fichiers servis : ${communes.length} communes ; ${fichier.codes.length} codes dans vie-locale.json, age_france ${fichier.age_france}`);
journal(`Attendu à /?loyer=1200 : ${depart.length} communes ; avec vie=commerces:75, recompte à la main : ${attendu} ; par evaluer : ${parLeCode}`);
verifier(attendu === parLeCode, 'le recompte à la main et le code du filtre donnent le même nombre');

// ——— La page ———
const navigateur = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const chemin = (pg) => new URL(pg.url()).pathname + new URL(pg.url()).search;
const reglagesZone = (pg) => pg.getByRole('region', { name: 'Réglages' });
const titreVie = (pg) => reglagesZone(pg).getByRole('heading', { level: 2, name: /^Vie locale/ }).getByRole('button');
const contenuVie = async (pg) => pg.locator(`[id="${await titreVie(pg).getAttribute('aria-controls')}"]`);
const mairie = (pg) => reglagesZone(pg).getByRole('group', { name: 'Mairie élue en 2026' }).getByRole('button');
const carte = (pg) => pg.locator('[data-testid="carte"]');
const carteprete = (pg) => pg.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60000 });
/** « 34 674 communes passent tes critères » → 34674, lu dans la liste (390 px : son onglet). */
async function compteListe(pg, mobile) {
  if (mobile) await pg.getByRole('tab', { name: 'Les 10 premières', exact: true }).click();
  const texte = nbsp(await pg.getByRole('region', { name: 'Les 10 premières' }).innerText());
  if (mobile) await pg.getByRole('tab', { name: 'Critères', exact: true }).click();
  const m = texte.match(/([\d ]+) communes? passent tes critères/);
  return m ? Number(m[1].replace(/ /g, '')) : null;
}
/** Suit les demandes de vie-locale.json : l'état de la carte à ce moment, et la réponse (500 si `suivi.panne`). */
async function suivre(pg) {
  const suivi = { panne: false, demandes: [], reponses: [] };
  await pg.route('**/data/vie-locale.json', async (route) => {
    const prete = (await carte(pg).count()) ? await carte(pg).getAttribute('data-carte-prete') : 'pas de carte';
    suivi.demandes.push(prete === '1' ? 'carte prête' : prete == null ? 'carte pas encore prête' : prete);
    return suivi.panne ? route.fulfill({ status: 500, body: '' }) : route.continue();
  });
  pg.on('response', async (r) => {
    if (!r.url().endsWith('/data/vie-locale.json')) return;
    suivi.reponses.push(`${r.status()}${r.status() === 200 ? `, ${(await r.body()).length} octets lus` : ''}`);
  });
  return suivi;
}

async function parcours(nom, options, mobile) {
  journal(`\n=== ${nom} ===`);
  const contexte = await navigateur.newContext(options);
  const pg = await contexte.newPage();
  const erreursPage = [];
  pg.on('pageerror', (e) => erreursPage.push(String(e)));
  const suivi = await suivre(pg);

  // A. Sans `vie` dans l'adresse.
  journal('A. /?loyer=1200');
  await pg.goto(`${BASE}/?loyer=1200`);
  await carteprete(pg);
  await pg.waitForTimeout(3000);
  journal(`  demandes de vie-locale.json : ${suivi.demandes.length} (${suivi.demandes.join(' ; ')}) ; réponses : ${suivi.reponses.join(' ; ')}`);
  verifier(suivi.demandes.length === 1 && suivi.demandes[0] === 'carte prête', 'une seule demande, la carte étant prête');
  verifier(suivi.reponses.length === 1 && suivi.reponses[0].startsWith('200'), 'réponse 200');
  const n0 = await compteListe(pg, mobile);
  verifier(n0 === depart.length, `liste : ${n0} communes (attendu ${depart.length})`);
  verifier((await pg.getByRole('alert').count()) === 0, 'aucune alerte dans la page');
  verifier(chemin(pg) === '/?loyer=1200', `adresse ${chemin(pg)}`);

  // B. Avec `vie` dans l'adresse.
  journal('B. /?loyer=1200&vie=commerces:75');
  suivi.demandes.length = 0;
  suivi.reponses.length = 0;
  await pg.goto(`${BASE}/?loyer=1200&vie=commerces:75`);
  await carteprete(pg);
  await pg.waitForTimeout(3000);
  journal(`  demandes de vie-locale.json : ${suivi.demandes.length} (${suivi.demandes.join(' ; ')}) ; réponses : ${suivi.reponses.join(' ; ')}`);
  verifier(suivi.demandes.length === 1 && suivi.demandes[0] !== 'carte prête', 'une seule demande, avant la carte (avec les autres données)');
  const n1 = await compteListe(pg, mobile);
  verifier(n1 === attendu, `liste filtrée : ${n1} communes (recompte à la main : ${attendu} ; ${depart.length - attendu} écartées par les commerces)`);
  verifier(chemin(pg) === '/?loyer=1200&vie=commerces:75', `adresse ${chemin(pg)}`);
  await titreVie(pg).click();
  const replie = nbsp(await titreVie(pg).innerText()).replace(/\s+/g, ' ').trim();
  journal(`  « Vie locale » repliée dit : ${replie} (état intermédiaire connu : aucune pastille à l'écran avant la tâche 3)`);
  await titreVie(pg).click();

  // C. Le fichier en erreur.
  journal('C. /?loyer=1200, vie-locale.json en erreur (500 renvoyé par le script)');
  suivi.demandes.length = 0;
  suivi.reponses.length = 0;
  suivi.panne = true;
  await pg.goto(`${BASE}/?loyer=1200`);
  await carteprete(pg);
  const contenu = await contenuVie(pg);
  await contenu.getByRole('alert').waitFor({ timeout: 20000 });
  await pg.waitForTimeout(2500);
  const alerte = nbsp(await contenu.getByRole('alert').innerText());
  verifier(alerte === 'Vie locale indisponible.', `la catégorie dit : « ${alerte} »`);
  verifier((await contenu.getByRole('button', { name: 'Réessayer' }).count()) === 1, '« Réessayer » dans la catégorie');
  verifier((await pg.getByRole('alert').count()) === 1 && (await pg.getByRole('button', { name: 'Réessayer' }).count()) === 1, 'une seule alerte et un seul « Réessayer » dans la page');
  const mairies = await mairie(pg).evaluateAll((els) => els.map((b) => `${b.textContent}${b.disabled ? ' (inactive)' : ''}`));
  verifier(mairies.length === 6 && mairies.every((m) => !m.endsWith('(inactive)')), `cases de la mairie actives : ${mairies.join(', ')}`);
  const gare = reglagesZone(pg).getByRole('group', { name: 'Type de gare', exact: true }).getByRole('button').first();
  verifier(await gare.isEnabled(), '« Services » : réglages actifs');
  const n2 = await compteListe(pg, mobile);
  verifier(n2 === depart.length, `le reste marche, liste : ${n2} communes`);
  // Le titre de la catégorie en haut du panneau (bureau) ou de l'onglet (390 px) : la catégorie entière à l'écran.
  await titreVie(pg).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${OUT}/T2-categorie-erreur-${nom}.jpg`, type: 'jpeg', quality: 85 });
  await titreVie(pg).locator('xpath=../../..').screenshot({ path: `${OUT}/T2-categorie-erreur-${nom}-detail.png` });
  journal(`  captures : T2-categorie-erreur-${nom}.jpg, T2-categorie-erreur-${nom}-detail.png`);

  suivi.panne = false; // le fichier rétabli
  const avant = suivi.demandes.length;
  if (mobile) await contenu.getByRole('button', { name: 'Réessayer' }).tap();
  else await contenu.getByRole('button', { name: 'Réessayer' }).click();
  const focus = nbsp(await pg.evaluate(() => document.activeElement?.textContent ?? '')).trim();
  verifier(focus === 'Vie locale', `après « Réessayer », le focus est sur : « ${focus} »`);
  await pg.waitForTimeout(3000);
  journal(`  demandes après « Réessayer » : ${suivi.demandes.length - avant} ; réponses : ${suivi.reponses.join(' ; ')}`);
  verifier(suivi.demandes.length - avant === 1 && suivi.reponses.at(-1).startsWith('200'), 'une demande de plus, réponse 200');
  verifier((await pg.getByRole('alert').count()) === 0 && (await pg.getByRole('button', { name: 'Réessayer' }).count()) === 0, "l'alerte et « Réessayer » ont disparu");
  await pg.screenshot({ path: `${OUT}/T2-categorie-retablie-${nom}.jpg`, type: 'jpeg', quality: 85 });
  journal(`  capture : T2-categorie-retablie-${nom}.jpg`);
  verifier(erreursPage.length === 0, `erreurs de page : ${erreursPage.length ? erreursPage.join(' | ') : 'aucune'}`);
  await contexte.close();
}

try {
  await parcours('1440x900', { viewport: { width: 1440, height: 900 } }, false);
  await parcours('390x844', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, true);
} finally {
  await navigateur.close();
  journal(`\n${echecs.length ? `ÉCHECS : ${echecs.length}\n- ${echecs.join('\n- ')}` : 'Toutes les vérifications passent.'}`);
  writeFileSync(`${OUT}/T2-preuve.txt`, lignes.join('\n') + '\n');
}
process.exit(echecs.length ? 1 : 0);
