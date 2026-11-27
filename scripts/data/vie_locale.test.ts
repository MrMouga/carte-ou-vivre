import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CLES_VIE, lireVieLocale, type CleVie, type VieLocaleJson } from '../../src/domain/vieLocale';

// Tranche vie-locale, tâche 0b : commerces, restaurants, services et âge de chaque commune (R65, R67), calculés par
// scripts/data/vie_locale.py. Les modes de test du script lisent des lignes au format des sources (base des équipements :
// DEPCOM, DEP, TYPEQU, TYPERESTO ; recensement : GEO, GEO_OBJECT, AGE, SEX, OBS_VALUE ; séparateur « ; ») et écrivent, par
// le même chemin que le vrai calcul, le format servi de public/data/vie-locale.json (âge en dixièmes d'année entiers).
const lireJson = (chemin: string) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
const fixture = lireJson('../../docs/specs/2026-11-27-vie-locale/acceptance.json').fixture;
const script = fileURLToPath(new URL('./vie_locale.py', import.meta.url));

type LigneEquipement = { depcom: string; dep: string; typequ: string; typeresto?: string };
type LigneAge = { geo: string; geo_object: string; age: string; sex: string; obs_value: number };
/** Une ligne de l'extrait des temps (une part de carreau) : sa population et ses minutes par sorte de la fixture. */
type LigneTemps = { depcom: string; iris?: string; idSrc?: string; pop: number; minutes: Record<string, number | null> };
/** Une ligne d'un classeur de la Drees ; `tousAges` : la colonne « tous âges » des généralistes, qui ne doit pas être lue. */
type LigneApl = { code: string; apl: number | null; pop_totale: number; pop_standardisee: number; tousAges?: number };
type Profession = 'generalistes' | 'dentistes' | 'infirmiers' | 'kines';
type Extraits = {
  /** Population de chaque commune du calcul (les communes « de la carte » du test). */
  populations?: Record<string, number>;
  arrondissements?: Record<string, string>;
  equipements?: LigneEquipement[];
  ages?: LigneAge[];
  /** Contenu de la table des retraits (H228), en-tête comprise. */
  retraits?: string;
  /** Tâche 0c — extrait des temps : `sortes` = les sortes qui ont une colonne (une sorte sans colonne est « sans temps »). */
  temps?: { sortes: string[]; lignes: LigneTemps[] };
  /** Tâche 0c — les quatre classeurs de la Drees, et les mouvements du COG (D11). */
  apl?: Record<Profession, LigneApl[]>;
  mouvements?: { ancien: string; nouveau: string; mod?: string }[];
  /** Tâche 0c — `true` : le script écrit les rangs parmi les Français (H217) au lieu du fichier. */
  rangs?: boolean;
};

// Populations et arrondissements de l'extrait d'équipements : X 99101, Y 99104, W 99103 (99301, 99302), S 99106,
// V 99105 (population 0).
const POPULATIONS: Record<string, number> = fixture.extrait_equipements.populations;
const ARRONDISSEMENTS: Record<string, string> = fixture.extrait_equipements.arrondissements;
const EQUIPEMENTS: LigneEquipement[] = fixture.extrait_equipements.lignes;
const AGES: LigneAge[] = fixture.extrait_ages.lignes;

// H214 : code de la base des équipements de chaque sorte de culture et de soins (noms de la fixture).
const CODE_SORTE: Record<string, string> = {
  cinema: 'F303', bibliotheque: 'F307', spectacle: 'F315', exposition: 'F312', conservatoire: 'F305', patrimoine: 'F313',
  pharmacie: 'D307', laboratoire: 'D302', ophtalmologue: 'D270', gynecologue: 'D276', cardiologue: 'D266',
  dermatologue: 'D267', pediatre: 'D272', radiologue: 'D274', psychiatre: 'D269', orl: 'D271', gastro: 'D268',
  pneumologue: 'D273',
};
// Les quatre classeurs de la Drees, feuille « APL 2024 » (mesure de la tâche 0a) : nom du fichier, titres des colonnes
// d'APL (la colonne lue en premier ; les titres des généralistes par âge finissent par une espace) et de la population
// standardisée.
const CLASSEURS: Record<Profession, { fichier: string; apl: string[]; standardisee: string }> = {
  generalistes: {
    fichier: 'apl-medecins-generalistes.csv',
    apl: ['APL aux médecins généralistes de 65 ans ou moins ', 'APL aux médecins généralistes'],
    standardisee: 'Population standardisée 2022 pour la médecine générale',
  },
  dentistes: { fichier: 'apl-chirurgiens-dentistes.csv', apl: ['APL aux chirurgiens-dentistes'], standardisee: 'Population standardisée 2022 pour les chirurgiens-dentistes' },
  infirmiers: { fichier: 'apl-infirmiers.csv', apl: ['APL aux infirmières'], standardisee: 'Population standardisée 2022 pour les infirmières' },
  kines: { fichier: 'apl-kinesitherapeutes.csv', apl: ['APL aux kinésithérapeutes'], standardisee: 'Population standardisée 2022 pour les kinésithérapeutes' },
};

/** Un classeur de la Drees en CSV, tel que la feuille se lit : lignes de titre, en-tête, ligne d'unités, données. */
function classeurCsv(profession: Profession, lignes: LigneApl[]): string {
  const { apl, standardisee } = CLASSEURS[profession];
  // Généralistes : la colonne « tous âges » d'abord (comme dans le classeur), puis celle des 65 ans ou moins.
  const titresApl = apl.length === 2 ? [apl[1], apl[0]] : apl;
  const entete = ['Code commune INSEE', 'Commune', ...titresApl, standardisee, 'Population totale 2022'];
  const unites = ['', '', ...titresApl.map(() => 'unité'), "En nombre d'habitants standardisés", "En nombre d'habitants"];
  const donnees = lignes.map((l) => {
    const valeur = l.apl === null ? '' : String(l.apl);
    const colonnesApl = apl.length === 2 ? [String(l.tousAges ?? 0), valeur] : [valeur];
    return [l.code, `Commune ${l.code}`, ...colonnesApl, String(l.pop_standardisee), String(l.pop_totale)];
  });
  const titre = [["Accessibilité potentielle localisée (APL)"], [], ['Millésime : 2024'], []];
  return [...titre, entete, unites, ...donnees].map((ligne) => ligne.join(';')).join('\n') + '\n';
}

/** Lance le script sur des extraits écrits dans un dossier temporaire ; renvoie ce qu'il écrit (le fichier qu'il aurait servi). */
function executer({ populations = POPULATIONS, arrondissements = ARRONDISSEMENTS, equipements, ages, retraits, temps, apl, mouvements, rangs }: Extraits): unknown {
  const dossier = mkdtempSync(join(tmpdir(), 'vie-locale-'));
  const communes = join(dossier, 'communes.json');
  writeFileSync(communes, JSON.stringify({ populations, arrondissements }));
  const options = ['--communes', communes];
  if (temps) {
    // Comme data-raw/vie-locale-carreaux.csv.gz : une ligne par (commune, IRIS, carreau), durées en minutes, vides sans temps.
    const fichier = join(dossier, 'temps.csv');
    const codes = temps.sortes.map((s) => CODE_SORTE[s]);
    const lignes = temps.lignes.map((l, i) =>
      [l.depcom, l.iris ?? `${l.depcom}0000`, l.idSrc ?? `C${i}`, String(l.pop), ...temps.sortes.map((s) => l.minutes[s] ?? '')].join(','),
    );
    writeFileSync(fichier, [['depcom', 'iris', 'idSrc', 'pop', ...codes].join(','), ...lignes].join('\n') + '\n');
    options.push('--extrait-temps', fichier);
  }
  if (apl) {
    const classeurs = mkdtempSync(join(dossier, 'apl-'));
    for (const profession of Object.keys(CLASSEURS) as Profession[]) {
      writeFileSync(join(classeurs, CLASSEURS[profession].fichier), classeurCsv(profession, apl[profession]));
    }
    // Comme v_mvt_commune_2025.csv : une ligne par mouvement, « 21 » = rétablissement (D11).
    const mvt = (mouvements ?? []).map((m) => [m.mod ?? '21', '2025-01-01', 'COM', m.ancien, 'COM', m.nouveau].map((v) => `"${v}"`).join(','));
    writeFileSync(join(classeurs, 'mouvements.csv'), ['"MOD","DATE_EFF","TYPECOM_AV","COM_AV","TYPECOM_AP","COM_AP"', ...mvt].join('\n') + '\n');
    options.push('--extrait-apl', classeurs);
  }
  if (rangs) options.push('--rangs');
  if (equipements) {
    const fichier = join(dossier, 'equipements.csv');
    // Comme dans BPE25.csv : « _Z » quand la colonne ne s'applique pas à la sorte.
    const lignes = equipements.map((l) => [l.depcom, l.dep, l.typequ, l.typeresto ?? '_Z'].map((v) => `"${v}"`).join(';'));
    writeFileSync(fichier, ['"DEPCOM";"DEP";"TYPEQU";"TYPERESTO"', ...lignes].join('\r\n') + '\r\n');
    options.push('--extrait-equipements', fichier);
  }
  if (ages) {
    const fichier = join(dossier, 'ages.csv');
    const lignes = ages.map((l) => [`"${l.geo}"`, `"${l.geo_object}"`, `"${l.age}"`, `"${l.sex}"`, String(l.obs_value)].join(';'));
    writeFileSync(fichier, ['"GEO";"GEO_OBJECT";"AGE";"SEX";"OBS_VALUE"', ...lignes].join('\n') + '\n');
    options.push('--extrait-ages', fichier);
  }
  if (retraits !== undefined) {
    const fichier = join(dossier, 'retraits.csv');
    writeFileSync(fichier, retraits);
    options.push('--retraits', fichier);
  }
  return JSON.parse(execFileSync('python3', ['-I', script, ...options], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
}
const calculer = (extraits: Extraits) => executer(extraits) as VieLocaleJson;
/** H217 : les rangs parmi les Français (0 à 100, non arrondis) de chaque commune du calcul, par profession ; null sans rang. */
const rangs = (extraits: Extraits) => executer({ ...extraits, rangs: true }) as Record<Profession, Record<string, number | null>>;

/** Les valeurs d'une commune dans le fichier écrit, par code INSEE (jamais par position). */
function valeurs(json: VieLocaleJson, code: string, cles: readonly CleVie[] = CLES_VIE) {
  const i = json.codes.indexOf(code);
  if (i < 0) throw new Error(`commune ${code} absente du fichier`);
  return Object.fromEntries(cles.map((cle) => [cle, json[cle][i]]));
}
const TROIS = ['commerces', 'restaurants', 'services'] as const;

describe('scripts/data/vie_locale.py --extrait-equipements (R65)', () => {
  it('AC-11 : X commerces 90, restaurants 2, services 85 ; Y 60, 2, 40 ; W 60, 1, 0 par ses deux arrondissements ; S 0, 0, 0 ; 97101 ignorée ; V sans chiffre (population 0)', () => {
    const json = calculer({ equipements: EQUIPEMENTS });

    // X : boulangerie 30 (3 boulangeries, une fois), épicerie ou supérette 30 (B201 et B202 ensemble), boucherie 15,
    // primeur 10, poissonnerie 5 ; 2 restaurants 5610A (5610B et 5610C ne comptent pas) ; poste 20 (relais), coiffeur 20
    // (une fois), banque 15, fleuriste 10, presse 10, pressing 5, optique 5.
    expect(valeurs(json, '99101', TROIS)).toEqual({ commerces: 90, restaurants: 2, services: 85 });
    // Y : B205 surgelés et B104 hypermarché ne comptent pas ; la pharmacie D307 non plus.
    expect(valeurs(json, '99104', TROIS)).toEqual({ commerces: 60, restaurants: 2, services: 40 });
    // W : boulangerie de 99301, épicerie et restaurant de 99302.
    expect(valeurs(json, '99103', TROIS)).toEqual({ commerces: 60, restaurants: 1, services: 0 });
    // S : aucune ligne, commune habitée → 0, pas « pas de chiffre ».
    expect(valeurs(json, '99106', TROIS)).toEqual({ commerces: 0, restaurants: 0, services: 0 });
    // V : une boulangerie et un restaurant, mais population 0.
    expect(valeurs(json, '99105', TROIS)).toEqual({ commerces: null, restaurants: null, services: null });
    // Ni l'outre-mer ni les arrondissements n'ont de ligne à eux.
    expect([...json.codes].sort()).toEqual(['99101', '99103', '99104', '99105', '99106']);
  });

  it("R65 : une commune d'outre-mer, même connue du calcul, ne reçoit rien de ses lignes", () => {
    // Construit par le test : 97101 dans les communes du calcul ; sa boulangerie de la fixture (DEP 971) est écartée.
    const json = calculer({ populations: { ...POPULATIONS, '97101': 500 }, equipements: EQUIPEMENTS });
    expect(valeurs(json, '97101', TROIS)).toEqual({ commerces: 0, restaurants: 0, services: 0 });
  });

  it("R65 : un équipement de métropole dans une commune inconnue du calcul arrête le script en la nommant", () => {
    const inconnue: LigneEquipement = { depcom: '99199', dep: '17', typequ: 'B207' };
    expect(() => calculer({ equipements: [...EQUIPEMENTS, inconnue] })).toThrow(/99199/);
  });
});

describe('scripts/data/vie_locale.py --extrait-ages (R67)', () => {
  it('AC-14 : X 40,3 (lignes AGE _T et SEX F hors compte, Y_GE100 compté 100) ; Y 42,5 ; W 40,0 par sa ligne COM, pas par son arrondissement ; sans ligne COM ou population 0 : pas de chiffre', () => {
    const json = calculer({ ages: AGES });

    // Format servi : dixièmes d'année entiers. X : (30 × 100 + 50 × 100 + 100 × 1) ÷ 201 = 40,298 → 40,3.
    expect(valeurs(json, '99101', ['age'])).toEqual({ age: 403 });
    expect(valeurs(json, '99104', ['age'])).toEqual({ age: 425 });
    // W : sa ligne COM (40 ans), la ligne ARM de 99301 (20 ans) est ignorée.
    expect(valeurs(json, '99103', ['age'])).toEqual({ age: 400 });
    // S (99106) : aucune ligne COM ; V (99105) : population 0.
    expect(valeurs(json, '99106', ['age'])).toEqual({ age: null });
    expect(valeurs(json, '99105', ['age'])).toEqual({ age: null });

    // Lu comme la page le lira : par code INSEE.
    const lu = lireVieLocale(json);
    expect(lu.valeurs.get('99101')?.age).toBe(403);
    expect(lu.valeurs.get('99106')?.age).toBeNull();
  });

  it("R67 : population 0 → pas de chiffre même avec des lignes d'âge ; moitié vers le haut (40,05 → 40,1)", () => {
    // Construit par le test (hors fixture). V : population 0 et 10 habitants de 30 ans au recensement. Y : 19 habitants
    // de 40 ans et 1 de 41 → 40,05, qui s'arrondit à 40,1 (et non 40,0 comme l'arrondi au pair).
    const ages: LigneAge[] = [
      { geo: '99105', geo_object: 'COM', age: 'Y30', sex: '_T', obs_value: 10 },
      { geo: '99104', geo_object: 'COM', age: 'Y40', sex: '_T', obs_value: 19 },
      { geo: '99104', geo_object: 'COM', age: 'Y41', sex: '_T', obs_value: 1 },
    ];
    const json = calculer({ ages });
    expect(valeurs(json, '99105', ['age'])).toEqual({ age: null });
    expect(valeurs(json, '99104', ['age'])).toEqual({ age: 401 });
  });

  it("H218 : l'âge moyen de l'ensemble (age_france) est le même calcul sur toutes les communes habitées réunies", () => {
    // Extrait d'AC-14 : X 8 100 années pour 201 habitants, Y 127,5 pour 3, W 400 pour 10 → 8 627,5 ÷ 214 = 40,315 → 40,3.
    // Ce n'est pas la moyenne des trois âges (40,9).
    expect(calculer({ ages: AGES }).age_france).toBe(403);
  });
});

describe('public/data/vie-locale.json (R65, R67, vraies données)', () => {
  it("le fichier servi, lu par lireVieLocale, a une ligne par commune de la carte ; Auch 100, 42, 100, 45,3 ans ; Saint-Véran 30, 9, 20, 51,1 ans ; les 6 villages sans habitant sans chiffre ; Français 42,0 ans", () => {
    // Valeurs d'AC-20 pour les colonnes de la tâche 0b ; le critère entier (soins, Cantal) se teste en tâche 0c.
    const lu = lireVieLocale(lireJson('../../public/data/vie-locale.json') as VieLocaleJson);
    const carte = lireJson('../../public/data/communes.json') as { communes: unknown[][] };
    const codes = carte.communes.map((c) => c[0] as string);
    expect(codes.length).toBe(34746);
    expect(lu.valeurs.size).toBe(34746);
    expect(codes.every((c) => lu.valeurs.has(c))).toBe(true);

    const quatre = (code: string) => {
      const v = lu.valeurs.get(code);
      if (!v) throw new Error(`commune ${code} absente du fichier`);
      return [v.commerces, v.restaurants, v.services, v.age];
    };
    expect(quatre('32013')).toEqual([100, 42, 100, 453]);
    expect(quatre('05157')).toEqual([30, 9, 20, 511]);
    for (const code of ['55039', '55050', '55139', '55189', '55239', '55307']) {
      expect(quatre(code), code).toEqual([null, null, null, null]);
    }
    expect(lu.ageFrance).toBe(420);
  });
});

describe('scripts/data/vie_locale.py — format écrit et retraits', () => {
  it('le fichier écrit a les clés du fichier servi, dans leur ordre ; culture et soins restent sans chiffre tant que leurs sources ne sont pas données', () => {
    const json = calculer({ equipements: EQUIPEMENTS, ages: AGES });
    expect(Object.keys(json)).toEqual(['codes', 'commerces', 'restaurants', 'services', 'culture', 'soins', 'age', 'age_france']);
    const lu = lireVieLocale(json);
    expect(lu.valeurs.get('99101')).toEqual({ commerces: 90, restaurants: 2, services: 85, culture: null, soins: null, age: 403 });
    expect(lu.valeurs.get('99105')).toEqual({ commerces: null, restaurants: null, services: null, culture: null, soins: null, age: null });
    expect(lu.ageFrance).toBe(403);
  });

  it('H228 : une ligne de retrait rend « pas de chiffre » la valeur visée et laisse les autres ; un retrait sans preuve, de réglage ou de commune inconnus arrête tout', () => {
    const entete = 'code,reglage,preuve\n';
    const sans = calculer({ equipements: EQUIPEMENTS, ages: AGES, retraits: entete });
    const avec = calculer({
      equipements: EQUIPEMENTS,
      ages: AGES,
      retraits: `${entete}99101,restaurants,"Annuaire : aucun restaurant ouvert (exemple de test)"\n99104,age,"exemple de test"\n`,
    });
    // Sans retrait : les valeurs d'AC-11 et d'AC-14.
    expect(valeurs(sans, '99101')).toEqual({ commerces: 90, restaurants: 2, services: 85, culture: null, soins: null, age: 403 });
    expect(valeurs(sans, '99104')).toEqual({ commerces: 60, restaurants: 2, services: 40, culture: null, soins: null, age: 425 });
    // Avec : seules les deux valeurs visées changent.
    expect(valeurs(avec, '99101')).toEqual({ commerces: 90, restaurants: null, services: 85, culture: null, soins: null, age: 403 });
    expect(valeurs(avec, '99104')).toEqual({ commerces: 60, restaurants: 2, services: 40, culture: null, soins: null, age: null });
    expect(valeurs(avec, '99103')).toEqual(valeurs(sans, '99103'));
    expect(avec.age_france).toBe(sans.age_france);

    const lancer = (lignes: string) => () => calculer({ equipements: EQUIPEMENTS, retraits: entete + lignes });
    expect(lancer('99101,restaurants,\n')).toThrow();
    expect(lancer('99101,bars,"réglage inconnu"\n')).toThrow();
    expect(lancer('99999,restaurants,"commune inconnue"\n')).toThrow();
    expect(() => calculer({ equipements: EQUIPEMENTS, retraits: 'code,service,preuve\n' })).toThrow();
  });
});

// Tâche 0c : culture et soins (R66). Les modes `--extrait-temps` (lignes au format de data-raw/vie-locale-carreaux.csv.gz)
// et `--extrait-apl` (un dossier : les quatre classeurs de la Drees en CSV, tels que leur feuille « APL 2024 » se lit, et
// `mouvements.csv` au format de v_mvt_commune_2025.csv) passent par le même chemin que le vrai calcul.
const TEMPS = fixture.extrait_temps;
const SORTES_AVEC_TEMPS: string[] = TEMPS.sortes_avec_temps;
const estUnCode = (cle: string) => /^\d{5}$/.test(cle);
/** Une ligne par commune de la fixture : les temps « déjà arrondis » de la fixture, pour une part de population de 1. */
const LIGNES_TEMPS: LigneTemps[] = [...new Set([...Object.keys(TEMPS.culture), ...Object.keys(TEMPS.soins)])]
  .filter(estUnCode)
  .map((depcom) => ({ depcom, pop: 1, minutes: { ...TEMPS.culture[depcom], ...TEMPS.soins[depcom] } }));
/** Le patrimoine (sorte sans temps de la fixture) présent dans la commune : une ligne de la base des équipements. */
const PATRIMOINE: LigneEquipement[] = Object.entries(TEMPS.presence.patrimoine as Record<string, boolean>)
  .filter(([, present]) => present)
  .map(([depcom]) => ({ depcom, dep: '17', typequ: CODE_SORTE.patrimoine }));
// Communes de l'extrait d'équipements (V 99105 : population 0), plus R (99107), que la fixture ne chiffre pas : habitée.
const POPULATIONS_CULTURE: Record<string, number> = { ...POPULATIONS, '99107': 1500 };
const CINQ_CULTURE = ['cinema', 'bibliotheque', 'spectacle', 'exposition', 'conservatoire'];

describe('scripts/data/vie_locale.py --extrait-temps (R66, culture)', () => {
  it('AC-12 : culture de X 83 (82,5 ; patrimoine, sorte sans temps, compté par présence), de Y 36 (36,25), de S 78 (77,5 ; conservatoire sans temps pour elle) ; R sans aucun temps et V sans habitant : pas de chiffre', () => {
    // Construit par le test : V (population 0) a des temps de culture, pour voir qu'ils ne sont pas lus.
    const tempsDeV: LigneTemps = { depcom: '99105', pop: 1, minutes: Object.fromEntries(CINQ_CULTURE.map((s) => [s, 5])) };
    const json = calculer({
      populations: POPULATIONS_CULTURE,
      equipements: PATRIMOINE,
      temps: { sortes: SORTES_AVEC_TEMPS, lignes: [...LIGNES_TEMPS, tempsDeV] },
    });

    // X : 30 × 1 + 25 × 1 + 20 × 0,5 + 15 × 0,75 + 5 × 0,25 + 5 × 1 (patrimoine présent) = 82,5 → 83.
    expect(valeurs(json, '99101', ['culture'])).toEqual({ culture: 83 });
    // Y : 30 × 0,25 + 25 × 1 + 20 × 0 + 15 × 0,25 + 5 × 0 + 5 × 0 (patrimoine absent) = 36,25 → 36.
    expect(valeurs(json, '99104', ['culture'])).toEqual({ culture: 36 });
    // S : 30 + 25 + 15 + 7,5 + 0 (conservatoire sans temps pour elle) + 0 = 77,5 → 78.
    expect(valeurs(json, '99106', ['culture'])).toEqual({ culture: 78 });
    // R : une ligne, aucun temps. V : population 0, malgré ses temps et son patrimoine.
    expect(valeurs(json, '99107', ['culture'])).toEqual({ culture: null });
    expect(valeurs(json, '99105', ['culture'])).toEqual({ culture: null });
    // Sans les classeurs de la Drees, pas de note de soins.
    expect(valeurs(json, '99101', ['soins'])).toEqual({ soins: null });
  });

  it("R66 : sans temps pour aucune sorte, pas de chiffre même avec un patrimoine dans la commune ; une sorte qui a une colonne de temps ne compte jamais par présence", () => {
    // Construit par le test. R a un patrimoine (présence) mais aucun temps : pas de chiffre.
    const patrimoineDeR: LigneEquipement = { depcom: '99107', dep: '17', typequ: CODE_SORTE.patrimoine };
    const sansColonne = calculer({
      populations: POPULATIONS_CULTURE,
      equipements: [...PATRIMOINE, patrimoineDeR],
      temps: { sortes: SORTES_AVEC_TEMPS, lignes: LIGNES_TEMPS },
    });
    expect(valeurs(sansColonne, '99107', ['culture'])).toEqual({ culture: null });

    // Le patrimoine a maintenant une colonne de temps : X, qui en a un dans la commune mais à 50 min pour la moitié de
    // ses habitants, n'a plus ses 5 points (82,5 − 5 = 77,5 → 78) ; Y, à 10 min d'un patrimoine voisin, les gagne
    // (36,25 + 5 = 41,25 → 41).
    const lignes = LIGNES_TEMPS.map((l) => ({ ...l, minutes: { ...l.minutes, patrimoine: l.depcom === '99101' ? 50 : l.depcom === '99104' ? 10 : null } }));
    const avecColonne = calculer({
      populations: POPULATIONS_CULTURE,
      equipements: PATRIMOINE,
      temps: { sortes: [...SORTES_AVEC_TEMPS, 'patrimoine'], lignes },
    });
    expect(valeurs(avecColonne, '99101', ['culture'])).toEqual({ culture: 78 });
    expect(valeurs(avecColonne, '99104', ['culture'])).toEqual({ culture: 41 });
  });

  it("R66, R52 : le temps d'une commune est celui que la moitié de ses habitants ne dépasse pas, parts additionnées, arrondi une seule fois ; les arrondissements vont à leur ville", () => {
    // Construit par le test, cinéma seul. X : 40 habitants à 9,4 min, puis un carreau à cheval sur deux IRIS (deux parts
    // de 30 habitants) à 10,5 min → la moitié des 100 habitants est atteinte à 10,5 min → 11 min → 75 % de 30 = 22,5 → 23
    // (9,4 min aurait donné 30 ; une seule part de 30 aussi). Y : 20,49 min → 20 min → 75 % ; S : 20,5 → 21 → 50 % = 15.
    // Paris (75056) par ses arrondissements 75101 (60 habitants à 4 min) et 75102 (40 à 50 min) : 4 min → 30.
    const part = (depcom: string, pop: number, cinema: number, iris?: string, idSrc?: string): LigneTemps => ({ depcom, pop, iris, idSrc, minutes: { cinema } });
    const json = calculer({
      populations: { '99101': 100, '99104': 10, '99106': 10, '75056': 100 },
      arrondissements: {},
      temps: {
        sortes: ['cinema'],
        lignes: [
          part('99101', 40, 9.4), part('99101', 30, 10.5, '991010001', 'A'), part('99101', 30, 10.5, '991010002', 'A'),
          part('99104', 10, 20.49), part('99106', 10, 20.5), part('75101', 60, 4), part('75102', 40, 50),
        ],
      },
    });
    expect(valeurs(json, '99101', ['culture'])).toEqual({ culture: 23 });
    expect(valeurs(json, '99104', ['culture'])).toEqual({ culture: 23 });
    expect(valeurs(json, '99106', ['culture'])).toEqual({ culture: 15 });
    expect(valeurs(json, '75056', ['culture'])).toEqual({ culture: 30 });
  });
});

const GENERALISTES: LigneApl[] = fixture.extrait_apl.generalistes;
const MOUVEMENTS: { ancien: string; nouveau: string }[] = fixture.extrait_apl.mouvements_cog;
// « Avec les mêmes valeurs reprises pour les dentistes, les infirmiers et les kinés » (AC-13). Construit par le test : la
// colonne « tous âges » des généralistes porte l'ordre inverse (10 − APL) : la lire à la place des 65 ans ou moins
// renverserait les rangs.
const QUATRE_APL: Record<Profession, LigneApl[]> = {
  generalistes: GENERALISTES.map((l) => ({ ...l, tousAges: 10 - (l.apl ?? 0) })),
  dentistes: GENERALISTES,
  infirmiers: GENERALISTES,
  kines: GENERALISTES,
};
// Les communes du calcul d'AC-13, avec la population totale de l'extrait (W = ses deux arrondissements) ; U (99109),
// absente du fichier de la Drees, est habitée (300, construit par le test). Ici V (99105) est habitée.
const POPULATIONS_SOINS: Record<string, number> = {
  '99101': 23000, '99102': 260000, '99103': 2100000, '99104': 4200, '99105': 85000, '99106': 30000, '99108': 800, '99109': 300,
};
const TOTAL = 2473000; // population totale cumulée des lignes à valeur (note de la fixture)
// Les temps des communes de ce calcul (R, 99107, n'en est pas : une ligne d'une commune inconnue arrêterait le script).
const LIGNES_SOINS = LIGNES_TEMPS.filter((l) => l.depcom in POPULATIONS_SOINS);
const soinsDe = (extraits: Extraits) =>
  calculer({ populations: POPULATIONS_SOINS, apl: QUATRE_APL, mouvements: MOUVEMENTS, temps: { sortes: SORTES_AVEC_TEMPS, lignes: LIGNES_SOINS }, ...extraits });

describe('scripts/data/vie_locale.py --extrait-apl (R66, soins)', () => {
  it("AC-13 : rangs des généralistes Y 0, T et U (issue de T) 0,17, X et V 0,20, W 4,57 par ses arrondissements, Z 89,49, S sans rang ; soins de X 38, de Y 25, de V 48 ; S sans chiffre ; habitée, absente et sans mouvement : arrêt avec son code ; population 0 : pas de chiffre", () => {
    const r = rangs({ populations: POPULATIONS_SOINS, apl: QUATRE_APL, mouvements: MOUVEMENTS });
    const g = r.generalistes;
    expect(g['99104']).toBe(0);
    // T, et U qui reprend son rang : seule Y (4 200 habitants) a une APL strictement inférieure.
    expect(g['99108']).toBeCloseTo(0.17, 2);
    expect(g['99109']).toBe(g['99108']);
    // X et V, à égalité à 3,0 : ni l'une ni l'autre ne compte pour l'autre (Y et T seulement, 5 000 habitants).
    expect(g['99101']).toBeCloseTo(0.2, 2);
    expect(g['99101']).toBeCloseTo((5000 / TOTAL) * 100, 9);
    expect(g['99105']).toBe(g['99101']);
    // W : APL 5,5, moyenne de ses arrondissements pondérée par la population standardisée (5,52 par la population totale,
    // qui la laisserait au même rang ici) ; sa population totale est la somme des deux.
    expect(g['99103']).toBeCloseTo(4.57, 2);
    expect(g['99102']).toBeCloseTo(89.49, 2);
    expect(g['99102']).toBeCloseTo(((113000 + 2100000) / TOTAL) * 100, 9);
    // S : valeur vide, pas de rang, et sa population hors des rangs (le total reste 2 473 000).
    expect(g['99106']).toBeNull();
    // Mêmes valeurs, mêmes rangs pour les trois autres professions.
    expect(r.dentistes).toEqual(g);
    expect(r.infirmiers).toEqual(g);
    expect(r.kines).toEqual(g);

    const json = soinsDe({});
    // X : APL 50 × 0,002 = 0,1 ; temps 37,6 ; total 37,7 → 38.
    expect(valeurs(json, '99101', ['soins'])).toEqual({ soins: 38 });
    // Y : APL 0 ; temps 24,8 → 25.
    expect(valeurs(json, '99104', ['soins'])).toEqual({ soins: 25 });
    // V : APL 0,1 ; temps 48 ; 48,1 → 48.
    expect(valeurs(json, '99105', ['soins'])).toEqual({ soins: 48 });
    // S : APL vide → pas de chiffre.
    expect(valeurs(json, '99106', ['soins'])).toEqual({ soins: null });

    // Une commune habitée, absente du fichier et sans mouvement du COG, arrête le calcul avec son code.
    expect(() => soinsDe({ populations: { ...POPULATIONS_SOINS, '99110': 50 } })).toThrow(/99110/);
    expect(() => soinsDe({ mouvements: [] })).toThrow(/99109/);
    // Une commune de population 0 n'est pas lue et n'a pas de chiffre, malgré sa ligne et ses temps.
    const sansHabitant = soinsDe({ populations: { ...POPULATIONS_SOINS, '99105': 0 } });
    expect(valeurs(sansHabitant, '99105', ['soins'])).toEqual({ soins: null });
    expect(valeurs(sansHabitant, '99101', ['soins'])).toEqual({ soins: 38 });
  });

  it("D11 : une commune absente du fichier a la note que lui donne le rang de sa commune d'origine ; un mouvement d'un autre type n'est pas un recalage", () => {
    // Construit par le test : U (99109) à 3 min d'une pharmacie → 15 points de temps ; APL au rang de T : 50 × 0,0017 = 0,08.
    const tempsDeU: LigneTemps = { depcom: '99109', pop: 1, minutes: { pharmacie: 3 } };
    const json = soinsDe({ temps: { sortes: SORTES_AVEC_TEMPS, lignes: [...LIGNES_SOINS, tempsDeU] } });
    expect(valeurs(json, '99109', ['soins'])).toEqual({ soins: 15 });
    // T, sans aucun temps de soins : pas de chiffre.
    expect(valeurs(json, '99108', ['soins'])).toEqual({ soins: null });
    expect(() => soinsDe({ mouvements: [{ ...MOUVEMENTS[0], mod: '32' }] })).toThrow(/99109/);
  });

  it("D7 : pas de note de soins si l'une des quatre APL manque ; la commune reste dans les rangs des trois autres professions", () => {
    // Construit par le test : X sans valeur chez les kinés seulement.
    const apl = { ...QUATRE_APL, kines: GENERALISTES.map((l) => (l.code === '99101' ? { ...l, apl: null } : l)) };
    expect(valeurs(soinsDe({ apl }), '99101', ['soins'])).toEqual({ soins: null });
    const r = rangs({ populations: POPULATIONS_SOINS, apl, mouvements: MOUVEMENTS });
    expect(r.kines['99101']).toBeNull();
    expect(r.dentistes['99101']).toBeCloseTo((5000 / TOTAL) * 100, 9);
    // V, à égalité avec X ailleurs, garde le même nombre d'habitants sous elle chez les kinés, sur un total sans X.
    expect(r.kines['99105']).toBeCloseTo((5000 / (TOTAL - 23000)) * 100, 9);
  });

  it("H217 : l'APL d'une ville à arrondissements est leur moyenne pondérée par la population standardisée, pas par la population totale", () => {
    // Construit par le test : Q (99111), 1 000 habitants, APL 5,51. W vaut 5,5 par la population standardisée (5,52 par
    // la population totale) : Q est au-dessus de W, et ses habitants ne comptent pas sous W.
    const q: LigneApl = { code: '99111', apl: 5.51, pop_totale: 1000, pop_standardisee: 1000 };
    const avecQ = (lignes: LigneApl[]) => [...lignes, q];
    const apl = { generalistes: avecQ(QUATRE_APL.generalistes), dentistes: avecQ(GENERALISTES), infirmiers: avecQ(GENERALISTES), kines: avecQ(GENERALISTES) };
    const r = rangs({ populations: { ...POPULATIONS_SOINS, '99111': 1000 }, apl, mouvements: MOUVEMENTS });
    expect(r.generalistes['99103']).toBeCloseTo((113000 / (TOTAL + 1000)) * 100, 9);
    expect(r.generalistes['99111']).toBeCloseTo(((113000 + 2100000) / (TOTAL + 1000)) * 100, 9);
  });

  it("R66 : la ligne d'une commune sans habitant n'est pas lue : elle ne compte dans aucun rang", () => {
    // Construit par le test : V (85 000 habitants chez la Drees) a une population de 0 sur la carte.
    const r = rangs({ populations: { ...POPULATIONS_SOINS, '99105': 0 }, apl: QUATRE_APL, mouvements: MOUVEMENTS });
    expect(r.generalistes['99105']).toBeNull();
    expect(r.generalistes['99102']).toBeCloseTo(((113000 - 85000 + 2100000) / (TOTAL - 85000)) * 100, 9);
  });
});

describe('public/data/vie-locale.json (AC-20, vraies données)', () => {
  it("AC-20 : le fichier servi a une ligne pour chacune des 34 746 communes ; commerces, restaurants, services et âge d'Auch, du Havre, des Sables-d'Olonne, de Mende, de Chamonix-Mont-Blanc, de Saint-Véran et de Bordeaux ; 1 946, 10 613 et 29 922 communes sous 38, 42 et 50 ans ; les 6 villages détruits sans aucun chiffre ; une note de soins pour les 4 communes du Cantal ; Français 42,0 ans", () => {
    const lu = lireVieLocale(lireJson('../../public/data/vie-locale.json') as VieLocaleJson);
    const carte = lireJson('../../public/data/communes.json') as { communes: unknown[][] };
    const codes = carte.communes.map((c) => c[0] as string);
    expect(codes.length).toBe(34746);
    expect(lu.valeurs.size).toBe(34746);
    expect(codes.every((c) => lu.valeurs.has(c))).toBe(true);

    const de = (code: string) => {
      const v = lu.valeurs.get(code);
      if (!v) throw new Error(`commune ${code} absente du fichier`);
      return v;
    };
    const quatre = (code: string) => [de(code).commerces, de(code).restaurants, de(code).services, de(code).age];
    // Commerces, restaurants, services, âge en dixièmes d'année.
    expect(quatre('32013'), 'Auch').toEqual([100, 42, 100, 453]);
    expect(quatre('76351'), 'Le Havre').toEqual([100, 255, 100, 408]);
    expect(quatre('85194'), "Les Sables-d'Olonne").toEqual([100, 129, 100, 533]);
    expect(quatre('48095'), 'Mende').toEqual([100, 22, 100, 422]);
    expect(quatre('74056'), 'Chamonix-Mont-Blanc').toEqual([85, 104, 100, 450]);
    expect(quatre('05157'), 'Saint-Véran').toEqual([30, 9, 20, 511]);
    expect(quatre('33063'), 'Bordeaux').toEqual([100, 953, 100, 378]);

    // Âge moyen strictement sous 38, 42 et 50 ans, sur la valeur servie (dixièmes).
    const ages = codes.map((c) => de(c).age).filter((a): a is number => a !== null);
    expect([380, 420, 500].map((seuil) => ages.filter((a) => a < seuil).length)).toEqual([1946, 10613, 29922]);

    // Les 6 villages détruits de la Meuse : six « pas de chiffre ».
    for (const code of ['55039', '55050', '55139', '55189', '55239', '55307']) {
      expect(de(code), code).toEqual({ commerces: null, restaurants: null, services: null, culture: null, soins: null, age: null });
    }
    // Les 4 communes du Cantal de H220, absentes du fichier de la Drees (D11) : une note de soins, de 0 à 100.
    for (const code of ['15031', '15035', '15047', '15171']) {
      const soins = de(code).soins;
      expect(soins, code).not.toBeNull();
      expect(soins, code).toBeGreaterThanOrEqual(0);
      expect(soins, code).toBeLessThanOrEqual(100);
    }
    expect(lu.ageFrance).toBe(420);
  });
});
