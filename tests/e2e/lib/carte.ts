import { existsSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import acceptance from '../../../docs/specs/2026-10-12-loyer-mer/acceptance.json' with { type: 'json' };
import immobilier from '../../../docs/specs/2026-10-14-immobilier/acceptance.json' with { type: 'json' };
import cadreDeVie from '../../../docs/specs/2026-10-14-cadre-de-vie/acceptance.json' with { type: 'json' };
import mairies from '../../../docs/specs/2026-10-18-mairies/acceptance.json' with { type: 'json' };
import emploiSpec from '../../../docs/specs/2026-11-21-emploi/acceptance.json' with { type: 'json' };
import rechercheMer from '../../../docs/specs/2026-11-25-recherche-et-mer/acceptance.json' with { type: 'json' };
import metropole from '../../fixtures/metropole.json' with { type: 'json' };
import { color, map as carte } from '../../../src/theme/tokens';
import { paddingCarte } from '../../../src/map/view';
import { readPixels } from './pixels';
import { ecrireServices, SERVICES, type TempsServices } from '../../../src/domain/services';
import { ecrireVieLocale, type ValeursVieFixture } from '../../../src/domain/vieLocale';

// Fixture « 5 communes » servie à la place de public/data, et fond IGN remplacé par un style local uni (aucun appel réseau).
export type Id = 'A' | 'B' | 'C' | 'D' | 'E';
type Item = (typeof acceptance.fixture.items)[number] | (typeof metropole.items)[number] | (typeof immobilier.fixture.items)[number];
/** Un jeu de communes servi aux tests : ses lignes, ses carrés et le dossier de ses tuiles. */
export type Jeu = { items: Item[]; tuiles: URL };
const items = acceptance.fixture.items;
export const FIXTURE: Jeu = { items, tuiles: new URL('../../fixtures/tuiles/', import.meta.url) };
/**
 * Jeu d'AC-1 d'interface-telephone (python3 scripts/data/tuiles.py --fixture) : les 5 carrés décalés aux latitudes de la
 * métropole, et deux communes qui ne passent pas aux coins de l'emprise de la métropole avec la Corse (R1, R2).
 */
export const METROPOLE: Jeu = { items: metropole.items, tuiles: new URL('../../fixtures/tuiles-metropole/', import.meta.url) };
/**
 * Variante « D tous biens » de la fixture « 6 communes » d'immobilier, pour AC-14 seulement (D12, H84) : l'achat
 * d'appartement de Terrebasse (23) vaut { m2 : 1 100, source : « tous-biens » }, tout le reste inchangé.
 */
export const D_TOUS_BIENS: Jeu = {
  items: immobilier.fixture.items.map((it) => (it.id === 'D' ? { ...it, achat_appartement: { m2: 1100, source: 'tous-biens' } } : it)),
  tuiles: new URL('../../fixtures/tuiles-immobilier/', import.meta.url),
};

// Loyer des maisons et prix d'achat (spec immobilier) : un champ absent du jeu (5 communes de loyer-mer, métropole) est
// servi inconnu, `null` et source « inconnu-secteur ».
// Type d'environnement et distance à la montagne (cadre-de-vie) : pris dans la fixture « 6 communes · cadre de vie », par
// code INSEE (A à E ont les mêmes codes dans tous les jeux) ; le jeu « métropole » les sert inconnus (plan, « Fixtures »).
const cadreParCode = new Map(cadreDeVie.fixture.items.map((it) => [it.code_insee, it]));
// Temps jusqu'à la mer (recherche-et-mer, plan « Accordé en validant ce plan », tâche 3b) : `mer_min` de la fixture de
// recherche-et-mer, par code INSEE, pour tous les jeux, « métropole » compris (null = sans temps, Rhinval) ; une commune du
// jeu absente de cette fixture reçoit ses km servis arrondis à la minute, moitié vers le haut (H191 ; recalage.md :
// Coin-Sud-Ouest et Coin-Nord-Est, 300 km → 300 min).
const merMinParCode = new Map(rechercheMer.fixture.items.map((it) => [it.code_insee, it.mer_min]));
const merMin = (it: Item) => (merMinParCode.has(it.code_insee) ? merMinParCode.get(it.code_insee)! : it.mer_km == null ? null : Math.floor(it.mer_km + 0.5));
const communesJson = (jeu: Jeu) => ({
  champs: ['code', 'nom', 'dep', 'population', 'loyer_m2', 'estimation_propre', 'mer_km', 'loyer_maison_m2', 'estimation_propre_maison', 'type_env', 'montagne_km', 'mer_min'],
  communes: jeu.items.map((it) => {
    const cadre = jeu.items === METROPOLE.items ? undefined : cadreParCode.get(it.code_insee);
    return [
      it.code_insee, it.nom, it.dep, it.population, it.loyer_m2, it.estimation_propre, it.mer_km,
      'loyer_m2_maison' in it ? it.loyer_m2_maison : null,
      'estimation_propre_maison' in it ? it.estimation_propre_maison : null,
      cadre?.type_env ?? null,
      cadre?.montagne_km ?? null,
      merMin(it),
    ];
  }),
});
const INCONNU = { m2: null, source: 'inconnu-secteur' };
const achatJson = ({ items }: Jeu) => ({
  champs: ['code', 'appartement_m2', 'appartement_source', 'maison_m2', 'maison_source'],
  communes: items.map((it) => {
    const [a, m] = 'achat_appartement' in it ? [it.achat_appartement, it.achat_maison] : [INCONNU, INCONNU];
    return [it.code_insee, a.m2, a.source, m.m2, m.source];
  }),
});
// Mairies élues en 2026 (spec mairies, plan « Fixtures ») : prises dans la fixture « 6 communes » de mairies, par code INSEE
// (les « 5 communes » ont donc leur mairie) ; une nuance inventée par étiquette, de code égal à l'étiquette ; `[code, "",
// liste]` sans étiquette, `[code, null, null]` sans résultat, comme tout le jeu « métropole ».
const mairieParCode = new Map(mairies.fixture.items.map((it) => [it.code_insee, it]));
const nuancesJson = () =>
  Object.fromEntries(mairies.fixture.items.filter((it) => it.mairie_etiquette != null).map((it) => [it.mairie_etiquette, { etiquette: it.mairie_etiquette, bloc: it.mairie_bloc }]));
const mairiesJson = (jeu: Jeu) => ({
  champs: ['code', 'nuance', 'liste'],
  communes: jeu.items.map((it) => {
    const m = jeu.items === METROPOLE.items ? undefined : mairieParCode.get(it.code_insee);
    return !m || m.sans_resultat ? [it.code_insee, null, null] : [it.code_insee, m.mairie_etiquette ?? '', m.mairie_liste];
  }),
});
// Emploi (spec emploi, plan « Fixtures ») : pris dans la fixture « 6 communes » d'emploi, par code INSEE (les « 5
// communes » ont donc leurs bassins) ; servi à tous les jeux (H140 : la page ne s'ouvre pas sans lui). La ville principale
// d'un bassin est la commune de ce bassin à 0 km d'elle-même dans `distances_km` (99B1 Grandeville, 99B2 Montcher, 99B3
// Rhinval) ; un bassin dont la ville n'est pas dans le jeu n'est pas servi. `distances_km` passe des noms aux codes (nom de
// commune → code INSEE, nom de ville principale → code de bassin) ; la zone d'emploi a pour code son nom. Le jeu
// « métropole » n'a ni bassin ni zone (décidé par Claude).
type Niveau = '10' | '25' | 'tous';
export const emploiJson = (jeu: Jeu) => {
  const f = emploiSpec.fixture;
  const dansJeu = new Set(jeu.items === METROPOLE.items ? [] : jeu.items.map((it) => it.code_insee));
  const items = f.items.filter((it) => dansJeu.has(it.code_insee));
  const distances = f.distances_km as Record<string, Record<string, number>>;
  const villes = items.filter((it) => distances[it.nom][it.nom] === 0);
  const bassinDeVille = new Map(villes.map((v) => [v.nom, v.bassin]));
  const bassins = new Set(villes.map((v) => v.bassin));
  return {
    champs: { bassins: ['code', 'ville'], zones: ['code', 'nom', 'taux'], 'metiers.bassins': ['bassin', 'projets', 'niveau'], communes: ['code', 'bassin', 'zone'] },
    trimestre_chomage: f.trimestre_chomage,
    bassins: villes.map((v) => [v.bassin, v.code_insee]),
    zones: [...new Map(items.filter((it) => it.zone_emploi != null).map((it) => [it.zone_emploi, [it.zone_emploi, it.zone_emploi, it.chomage]])).values()],
    metiers: f.metiers.map((m) => ({
      code: m.code,
      libelle: m.libelle,
      noms: Object.entries(f.noms_courants).filter(([, code]) => code === m.code).map(([nom]) => nom),
      peu_chiffre: m.peu_chiffre,
      bassins: Object.entries(m.bassins as Record<string, { niveau: Niveau | null; projets?: number }>)
        .filter(([b, v]) => v.niveau != null && bassins.has(b))
        .map(([b, v]) => [b, v.projets, v.niveau]),
    })),
    communes: jeu.items.map((it) => {
      const e = items.find((x) => x.code_insee === it.code_insee);
      return [it.code_insee, e?.bassin ?? null, e?.zone_emploi ?? null];
    }),
    distances_km: Object.fromEntries(
      items.map((it) => [it.code_insee, Object.fromEntries(Object.entries(distances[it.nom]).filter(([v]) => bassinDeVille.has(v)).map(([v, km]) => [bassinDeVille.get(v), km]))]),
    ),
  };
};
// Temps des services (spec services, plan « Fixtures ») : servis à tous les jeux, écrits par la fonction d'écriture de la
// page ; temps et drapeau d'île pris dans les seules communes du jeu qui portent `temps_services` / `ile_sans_pont` (jeux de
// tests/e2e/services.spec.ts) ; les autres n'ont aucun chiffre et aucune île.
export const servicesJson = ({ items }: Jeu) =>
  ecrireServices(
    items.map((it) => ({
      code: it.code_insee,
      temps: 'temps_services' in it ? (it.temps_services as TempsServices) : (Object.fromEntries(SERVICES.map((s) => [s.cle, null])) as TempsServices),
      ile_sans_pont: 'ile_sans_pont' in it && it.ile_sans_pont === true,
    })),
  );
// Vie locale (spec vie-locale, plan « Fixtures », accord du plan pour ce fichier : ajout seulement) : servie à tous les
// jeux, écrite par la fonction d'écriture de la page ; les six valeurs sont prises dans les seules communes du jeu qui
// portent `vie_locale` (jeux de tests/e2e/vie-locale.spec.ts) ; les autres n'ont aucun chiffre. Âges en années dans la
// fixture, écrits en dixièmes ; âge moyen des Français : 42,0 (`age_france` 420).
export const vieLocaleJson = ({ items }: Jeu) =>
  ecrireVieLocale(items.map((it) => ('vie_locale' in it ? { code: it.code_insee, valeurs: it.vie_locale as ValeursVieFixture } : { code: it.code_insee })));
// Codes postaux (spec recherche-et-mer, plan « Accordé en validant ce plan », tâche 2) : `codes_postaux` de la fixture de
// recherche-et-mer, par code INSEE, pour tous les jeux, « métropole » compris (A à E ont les mêmes codes dans tous les
// jeux) ; une commune du jeu absente de cette fixture n'a aucun code. Écrits comme `public/data/codes-postaux.json` :
// `{ "<code postal>": ["<code INSEE>", …] }`, communes dans l'ordre du jeu.
const postauxParCode = new Map(rechercheMer.fixture.items.map((it) => [it.code_insee, it.codes_postaux]));
export const codesPostauxJson = ({ items }: Jeu) => {
  const codes: Record<string, string[]> = {};
  for (const it of items) for (const cp of postauxParCode.get(it.code_insee) ?? []) (codes[cp] ??= []).push(it.code_insee);
  return codes;
};
// Formes : tuiles du jeu ; repères : centre et cadre de chaque carré.
const reperesJson = ({ items }: Jeu) => ({
  champs: ['lon', 'lat', 'ouest', 'sud', 'est', 'nord'],
  reperes: items.map(({ forme }) => {
    const [xs, ys] = [forme.map((c) => c[0]), forme.map((c) => c[1])];
    const [w, s, e, n] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    return [(w + e) / 2, (s + n) / 2, w, s, e, n];
  }),
});
const PNG_TRANSPARENT = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
export const STYLE_LOCAL = { version: 8, sources: {}, layers: [{ id: 'fond', type: 'background', paint: { 'background-color': color.background } }] };

export async function servirFixture(page: Page, { fondEnPanne = false, jeu = FIXTURE } = {}) {
  await page.route('**/data/communes.json', (r) => r.fulfill({ json: communesJson(jeu) }));
  await page.route('**/data/reperes.json', (r) => r.fulfill({ json: reperesJson(jeu) }));
  await page.route('**/data/achat.json', (r) => r.fulfill({ json: achatJson(jeu) }));
  await page.route('**/data/mairies.json', (r) => r.fulfill({ json: mairiesJson(jeu) }));
  await page.route('**/data/nuances.json', (r) => r.fulfill({ json: nuancesJson() }));
  await page.route('**/data/emploi.json', (r) => r.fulfill({ json: emploiJson(jeu) }));
  await page.route('**/data/services.json', (r) => r.fulfill({ json: servicesJson(jeu) }));
  await page.route('**/data/vie-locale.json', (r) => r.fulfill({ json: vieLocaleJson(jeu) }));
  await page.route('**/data/codes-postaux.json', (r) => r.fulfill({ json: codesPostauxJson(jeu) }));
  await page.route('**/tuiles/**', (r) => {
    const tuile = new URL(new URL(r.request().url()).pathname.replace(/^\/tuiles\//, ''), jeu.tuiles);
    return existsSync(tuile) ? r.fulfill({ path: tuile.pathname }) : r.fulfill({ body: '' });
  });
  await page.route('https://data.geopf.fr/**', (r) => {
    if (fondEnPanne) return r.abort();
    if (r.request().url().includes('/styles/')) return r.fulfill({ json: STYLE_LOCAL });
    // Estompage : une image transparente (un refus réseau ne redemande pas d'image à MapLibre, et `idle` n'arrive pas).
    return r.fulfill({ contentType: 'image/png', body: PNG_TRANSPARENT });
  });
}

export async function ouvrir(page: Page, chemin = '/', { jeu = FIXTURE } = {}) {
  await servirFixture(page, { jeu });
  await page.goto(chemin);
  await expect(page.getByTestId('carte')).toHaveAttribute('data-carte-prete', '1');
}

/** Attend que la carte ait redessiné après un réglage (deux images). */
export async function apresRendu(page: Page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50)))));
}

// Où tombe le centre de chaque carré à l'ouverture : même calcul que fitBounds de MapLibre (tuiles de 512 px, Mercator),
// sur l'emprise du jeu (la fixture par défaut) et avec le cadrage de la largeur testée (bureau ou 390 px).
const mx = (lon: number) => (lon + 180) / 360;
const my = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;

export function vue(page: Page, { items } = FIXTURE) {
  const { width: W, height: H } = page.viewportSize()!;
  const p = paddingCarte(W, H); // à 390 px : la bande au-dessus de la feuille de la liste
  const lons = items.flatMap((it) => it.forme.map((c) => c[0]));
  const lats = items.flatMap((it) => it.forme.map((c) => c[1]));
  const [x0, x1, y0, y1] = [mx(Math.min(...lons)), mx(Math.max(...lons)), my(Math.max(...lats)), my(Math.min(...lats))];
  const z = Math.log2(Math.min((W - p.left - p.right) / ((x1 - x0) * 512), (H - p.top - p.bottom) / ((y1 - y0) * 512)));
  const monde = 512 * 2 ** z;
  const cx = p.left + (W - p.left - p.right) / 2, cy = p.top + (H - p.top - p.bottom) / 2;
  const ecran = (lon: number, lat: number) => ({ x: cx + (mx(lon) - (x0 + x1) / 2) * monde, y: cy + (my(lat) - (y0 + y1) / 2) * monde });
  const forme = (id: string) => items.find((it) => it.id === id)!.forme;
  /** Centre du carré : là où l'on clique (et où se pose le rond d'une commune du top 10). */
  const centre = (id: string) => ecran((forme(id)[0][0] + forme(id)[2][0]) / 2, (forme(id)[0][1] + forme(id)[2][1]) / 2);
  /** Point de lecture de la couleur : à 0,1° du coin sud-ouest, loin du rond et des bords. */
  const lecture = (id: string) => ecran(forme(id)[0][0] + 0.1, forme(id)[0][1] + 0.1);
  const opacite = Math.max(carte['opacite-zoom'], Math.min(carte['opacite-france'],
    carte['opacite-france'] + ((z - carte['zoom-france']) / (carte['zoom-ville'] - carte['zoom-france'])) * (carte['opacite-zoom'] - carte['opacite-france'])));
  return { z, centre, lecture, opacite, ecran };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Couleur attendue : le jeton posé sur le fond uni, à l'opacité du zoom courant. */
export function melange(jeton: keyof typeof color, opacite: number) {
  const [a, b] = [rgb(color[jeton]), rgb(color.background)];
  return a.map((v, i) => Math.round(v * opacite + b[i] * (1 - opacite)));
}

/**
 * Vérifie la couleur de chaque carré (± 3 par canal) ; null = non peinte (pixel = fond). Par défaut, lue près du coin
 * sud-ouest ; `au: 'centre'` pour un carré de quelques pixels (jeu métropole), dont le bord est adouci.
 */
export async function attendreCouleurs<K extends string = Id>(
  page: Page,
  attendu: Partial<Record<K, keyof typeof color | null>>,
  { jeu = FIXTURE, au = 'lecture' as 'lecture' | 'centre' } = {},
) {
  const v = vue(page, jeu);
  const { opacite } = v;
  const ids = Object.keys(attendu) as K[];
  const px = await readPixels(page, ids.map(v[au]));
  ids.forEach((id, k) => {
    const j = attendu[id];
    const cible = j == null ? rgb(color.background) : melange(j, j === 'area-unranked' ? carte['opacite-sans-plafond'] : opacite);
    const ecart = Math.max(...px[k].map((v, i) => Math.abs(v - cible[i])));
    expect(ecart, `${id} : lu ${px[k]} , attendu ${cible} (${j ?? 'fond'})`).toBeLessThanOrEqual(3);
  });
}
