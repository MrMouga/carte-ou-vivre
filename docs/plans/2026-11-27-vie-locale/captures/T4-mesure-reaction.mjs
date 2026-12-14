// Vie locale, tâche 4 — H163 de services (étendue par details.md, « Interactions ») : réaction réglage → carte redessinée,
// geste « 1 » pour « Restaurants ». Copie du script de la révision des services (docs/plans/2026-11-26-services-revision/
// captures/T1-mesure-reaction.mjs), même méthode : version construite (vite preview), vraies données, 1 440 × 900, CPU × 4,
// rendu logiciel ; du keydown (capture) à la deuxième image qui suit le changement de l'adresse ; médiane de 15 essais par
// sens ; charge de la machine et version servie écrites à chaque tour. Gestes : « 1 » pour « Restaurants » ; le témoin
// (curseur du prix) et « Ville dense » (le plus grand écart en ligne, référence de la limite) sont remesurés dans le même
// tour, à charge égale.
// Ajout : le fond. FOND=uni (défaut, comme le modèle : style local uni, aucune requête à data.geopf.fr) ou FOND=ign (le vrai
// fond Plan IGN de la Géoplateforme, rien d'intercepté ; la page passe au fond de secours si l'IGN ne répond pas, et le
// script le dit : attribut `data-fond` de la carte).
// Le compte de communes qui passent est lu dans la zone du compte, une fois, hors chronométrage.
// Lancer : FOND=uni node docs/plans/2026-11-27-vie-locale/captures/T4-mesure-reaction.mjs (vite preview sur le port 4180)
import { loadavg } from 'node:os';
import { chromium } from '/Users/mouga/git-repository/carte-ou-vivre/node_modules/playwright/index.mjs';
const BASE = process.env.BASE ?? 'http://localhost:4180';
const TOURS = Number(process.env.TOURS ?? 2);
const FOND = process.env.FOND ?? 'uni';
const STYLE_LOCAL = { version: 8, sources: {}, layers: [{ id: 'fond', type: 'background', paint: { 'background-color': '#F7F4EE' } }] };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const N = 15;
const charge = () => loadavg().map((x) => x.toFixed(2)).join(' ');
const navigateur = await chromium.launch(); // comme le modèle
const page = await navigateur.newPage({ viewport: { width: 1440, height: 900 } });
if (FOND === 'uni')
  await page.route('https://data.geopf.fr/**', (r) =>
    r.request().url().includes('/styles/') ? r.fulfill({ json: STYLE_LOCAL }) : r.fulfill({ contentType: 'image/png', body: PNG }));
await page.addInitScript(() => {
  window.__t0 = null;
  addEventListener('keydown', () => (window.__t0 = performance.now()), { capture: true });
});
async function geste(cible, touche) {
  await cible.focus();
  await page.waitForTimeout(400);
  const avant = await page.evaluate(() => location.search);
  await page.keyboard.press(touche);
  return page.evaluate((avant) => new Promise((ok) => {
    const voir = () => {
      if (location.search !== avant) requestAnimationFrame(() => requestAnimationFrame(() => ok([performance.now() - window.__t0, location.search])));
      else requestAnimationFrame(voir);
    };
    voir();
  }), avant);
}
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const ligne = (nom, a) => `${nom} : médiane ${Math.round(med(a))} ms ; min ${Math.round(Math.min(...a))} max ${Math.round(Math.max(...a))} ; essais ${a.map(Math.round).join(' ')}`;
const compte = async () => (await page.getByRole('status').first().textContent()).trim();
// Le style IGN reste parfois sans réponse dans Chromium (2026-12-13 et 2026-12-14, passager) : jusqu'à 3 ouvertures, tant que
// la carte n'est pas prête en 60 s ou qu'elle tombe sur le fond de secours ; chaque nouvel essai est écrit.
async function ouvrir(chemin) {
  for (let essai = 1; ; essai++) {
    await page.goto(BASE + chemin);
    const prete = await page.getByTestId('carte').and(page.locator('[data-carte-prete="1"]')).waitFor({ timeout: 60000 }).then(() => true, () => false);
    const fond = prete ? await page.getByTestId('carte').getAttribute('data-fond') : null;
    if ((prete && fond === 'ign') || essai === 3) {
      if (!prete) throw new Error(`carte pas prête en 60 s, ${essai} essais`);
      await page.waitForTimeout(3000);
      return fond;
    }
    console.log(`   (ouverture ${essai} : carte ${prete ? `prête sur le fond « ${fond} »` : 'pas prête en 60 s'}, nouvel essai)`);
  }
}
async function basculer(nom, chemin, bouton, marque) {
  const fond = await ouvrir(chemin);
  await bouton.and(page.locator(':enabled')).waitFor({ timeout: 30000 });
  const sans = await compte();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const on = [], off = [];
  for (let i = 0; i < 2 * N; i++) {
    const [ms, adresse] = await geste(bouton, 'Enter');
    (adresse.includes(marque) ? on : off).push(ms);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await geste(bouton, 'Enter');
  await page.waitForTimeout(1000);
  const avec = await compte();
  const adresse = await page.evaluate(() => location.search);
  await geste(bouton, 'Enter');
  console.log(`tour ${tour}, ${nom} : fond « ${fond} » ; sans « ${sans} » ; avec « ${avec} » (${adresse})`);
  console.log(ligne(`tour ${tour}, ${nom} cochée`, on));
  console.log(ligne(`tour ${tour}, ${nom} décochée`, off));
}
const cdp = await page.context().newCDPSession(page);
const version = await (await fetch(BASE + '/version.txt')).text();
console.log(`${new Date().toLocaleString('fr-FR')} ; version servie ${version.trim()} ; fond demandé ${FOND} ; ${N} essais par sens ; ${TOURS} tours`);
let tour = 0;
for (tour = 1; tour <= TOURS; tour++) {
  console.log(`-- tour ${tour}, début ${new Date().toLocaleTimeString('fr-FR')}, charge ${charge()}`);
  const fond = await ouvrir('/?loyer=1200');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const curseur = page.getByRole('slider', { name: 'Loyer maximum' });
  const prix = [];
  for (let i = 0; i < N; i++) prix.push((await geste(curseur, i % 2 ? 'ArrowLeft' : 'ArrowRight'))[0]);
  console.log(ligne(`tour ${tour}, curseur du prix, un cran (témoin), fond « ${fond} »`, prix));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // SANS_VIE=1 : version d'avant la tranche (89aa192, servie à part), qui n'a pas la ligne « Restaurants ».
  // LIGNE, PASTILLE, MARQUE : un autre geste de vie locale (« 1 » des restaurants par défaut, celui du plan).
  const [l, p, marque] = [process.env.LIGNE ?? 'Restaurants', process.env.PASTILLE ?? '1', process.env.MARQUE ?? 'restaurants:1'];
  if (!process.env.SANS_VIE)
    await basculer(`« ${p} » pour « ${l} »`, '/?loyer=1200', page.getByRole('group', { name: l, exact: true }).getByRole('button', { name: p, exact: true }), marque);
  await basculer('« Ville dense », plus grand écart en ligne', '/?loyer=1200',
    page.getByRole('group', { name: "Type d'environnement" }).getByRole('button', { name: 'Ville dense', exact: true }), 'env=ville-dense');
  console.log(`-- tour ${tour}, fin ${new Date().toLocaleTimeString('fr-FR')}, charge ${charge()}`);
}
await navigateur.close();
