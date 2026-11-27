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
type Extraits = {
  /** Population de chaque commune du calcul (les communes « de la carte » du test). */
  populations?: Record<string, number>;
  arrondissements?: Record<string, string>;
  equipements?: LigneEquipement[];
  ages?: LigneAge[];
  /** Contenu de la table des retraits (H228), en-tête comprise. */
  retraits?: string;
};

// Populations et arrondissements de l'extrait d'équipements : X 99101, Y 99104, W 99103 (99301, 99302), S 99106,
// V 99105 (population 0).
const POPULATIONS: Record<string, number> = fixture.extrait_equipements.populations;
const ARRONDISSEMENTS: Record<string, string> = fixture.extrait_equipements.arrondissements;
const EQUIPEMENTS: LigneEquipement[] = fixture.extrait_equipements.lignes;
const AGES: LigneAge[] = fixture.extrait_ages.lignes;

/** Lance le script sur des extraits écrits dans un dossier temporaire ; renvoie le fichier qu'il aurait servi. */
function calculer({ populations = POPULATIONS, arrondissements = ARRONDISSEMENTS, equipements, ages, retraits }: Extraits): VieLocaleJson {
  const dossier = mkdtempSync(join(tmpdir(), 'vie-locale-'));
  const communes = join(dossier, 'communes.json');
  writeFileSync(communes, JSON.stringify({ populations, arrondissements }));
  const options = ['--communes', communes];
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
