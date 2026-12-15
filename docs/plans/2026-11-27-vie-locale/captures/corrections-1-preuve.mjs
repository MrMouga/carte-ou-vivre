// Corrections 1 de vie-locale (H221 amendée) : la fiche de Bompas (66021) sur la version construite, en bureau (1440 × 900)
// et au téléphone (390 × 844, toucher). Lit la phrase des limites telle qu'écrite dans la page (insécables comprises), la
// compare au texte attendu écrit à la main, et prend une capture du bloc « Vie locale » dans chaque largeur.
// Usage : BASE=http://localhost:<port> OUT=<dossier des captures> node c1-preuve.mjs
import { createRequire } from 'node:module';
import { appendFileSync, writeFileSync } from 'node:fs';
const REPO = '/Users/mouga/git-repository/carte-ou-vivre/';
const require = createRequire(REPO + 'package.json');
const { chromium } = require('@playwright/test');

const BASE = process.env.BASE;
const OUT = process.env.OUT;
const LOG = OUT + '/corrections-1-preuve.txt';
const heure = () => new Date().toLocaleTimeString('fr-FR');
const log = (s) => appendFileSync(LOG, `${s}\n`);
let echecs = 0;
const ok = (cond, quoi) => { log(`  ${cond ? 'ok   ' : 'ÉCHEC'} ${quoi}`); if (!cond) echecs++; };
const NB = ' ';
const vis = (s) => (s ?? '').replaceAll(NB, '⍽'); // l'insécable rendue visible : ⍽

// Attendu, écrit à la main d'après H221 amendée le 2026-12-15 (insécable avant chaque « : » et dans « 65 ans »).
const ATTENDU =
  `Commerces, restaurants traditionnels (hors restauration rapide) et services${NB}: recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. ` +
  `Culture et soins${NB}: temps en voiture, sans embouteillages, que la moitié des habitants ne dépasse pas. ` +
  `Soins${NB}: médecins de 65${NB}ans ou moins, dentistes, infirmiers et kinés d'après la Drees (2024), comptés par rapport aux autres Français. ` +
  `Âge moyen${NB}: recensement 2023.`;

async function ouvrir(pg) {
  for (let essai = 1; essai <= 3; essai++) {
    await pg.goto(BASE + '/?loyer=1200');
    const prete = await pg.locator('[data-testid="carte"][data-carte-prete="1"]').waitFor({ timeout: 60_000 }).then(() => true, () => false);
    if (prete) { log(`  ouverture de /?loyer=1200 : essai ${essai}, carte prête`); return; }
    log(`  ouverture : essai ${essai}, carte pas prête en 60 s`);
  }
  throw new Error('carte jamais prête');
}

async function parcours(browser, mobile) {
  const nom = mobile ? '390x844' : '1440x900';
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } });
  const pg = await ctx.newPage();
  const geste = async (loc) => { await loc.scrollIntoViewIfNeeded(); return mobile ? loc.tap() : loc.click(); };
  log(`\n=== ${nom} (${heure()}) ===`);
  try {
    await ouvrir(pg);
    const champ = pg.getByRole('combobox', { name: 'Chercher une commune' });
    if (!(await champ.isVisible())) await geste(pg.getByRole('button', { name: 'Chercher une commune' }).first());
    await champ.fill('66430');
    const option = pg.getByRole('option').filter({ hasText: 'Bompas (66)' }).first();
    await option.waitFor({ timeout: 15_000 });
    await geste(option);
    const fiche = pg.getByRole('region', { name: 'Bompas (66)', exact: true });
    await fiche.getByRole('heading', { level: 2 }).waitFor({ timeout: 15_000 });
    const titre = fiche.getByRole('heading', { level: 3, name: 'Vie locale', exact: true });
    const bloc = titre.locator('xpath=..');
    await bloc.locator('dl').waitFor({ timeout: 30_000 }); // le fichier de la vie locale est arrivé
    const lignes = await bloc.locator('dl > div').allTextContents();
    log(`  fiche : ${await fiche.getByRole('heading', { level: 2 }).textContent()}`);
    log(`  six lignes lues (⍽ = U+00A0) : ${lignes.map(vis).join(' | ')}`);
    const phrase = await bloc.locator('p').last().textContent();
    log(`  phrase lue (⍽ = U+00A0) : ${vis(phrase)}`);
    log(`  phrase lue, échappée : ${JSON.stringify(phrase).replaceAll(NB, '\\u00a0')}`);
    ok(phrase === ATTENDU, 'phrase identique, caractère pour caractère, au texte de H221 amendée (U+00A0 compris)');
    ok(phrase.split(`${NB}:`).length === 5, `quatre « : » précédés de U+00A0 (${phrase.split(`${NB}:`).length - 1})`);
    ok(!/ :/.test(phrase), 'aucune espace ordinaire devant « : »');
    ok(phrase.startsWith('Commerces, restaurants traditionnels (hors restauration rapide) et services'), 'commence par « Commerces, restaurants traditionnels (hors restauration rapide) et services »');
    ok(lignes.some((l) => l === `Restaurants${NB}: aucun recensé`), 'ligne « Restaurants : aucun recensé » (le cas qui a motivé la correction)');
    await titre.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await pg.waitForTimeout(1500);
    const visible = await bloc.locator('p').last().evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; });
    ok(visible, 'phrase entière à l\'écran au moment de la capture');
    const fichier = `corrections-1-bompas-${nom}.jpg`;
    await pg.screenshot({ path: `${OUT}/${fichier}`, type: 'jpeg', quality: 70 });
    log(`  capture : ${fichier} (${heure()})`);
  } catch (e) {
    ok(false, `arrêt : ${String(e).split('\n')[0]}`);
  }
  await ctx.close();
}

writeFileSync(LOG, `Corrections 1 de vie-locale — phrase des limites de la fiche de Bompas (66021), version construite, ${new Date().toLocaleString('fr-FR')}\n`);
const version = await (await fetch(BASE + '/version.txt')).text();
log(`version servie par ${BASE} : ${version.trim()} (version.txt de la version construite)`);
log(`attendu (⍽ = U+00A0) : ${vis(ATTENDU)}`);
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const mobile of [false, true]) await parcours(browser, mobile);
await browser.close();
log(`\nTOTAL : ${echecs} échec(s)`);
console.log(`échecs : ${echecs}`);
