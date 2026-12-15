import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLES_VIE, ecrireVieLocale, lireVieLocale, type ValeursVieFixture, type VieLocaleJson } from './vieLocale';
// Tâche 1 (les règles du filtre, les raisons et les textes de la fiche) : imports ajoutés, ceux d'au-dessus inchangés.
import cadreDeVie from '../../docs/specs/2026-10-14-cadre-de-vie/acceptance.json';
import mairiesSpec from '../../docs/specs/2026-10-18-mairies/acceptance.json';
import { lireEmploi, type EmploiJson } from './emploi';
import { raisonTexte } from './format';
import { communeDeLigne, evaluer, type Bord, type Commune, type LigneCommunes, type Reglages } from './score';
import { filtresVie, libelleNote, lignesVie, LIGNES_VIE, LIMITES_VIE, raisonVie, type EtatVieLocale, type ReglageVie, type VieLocale } from './vieLocale';

// Tranche vie-locale, tâche 0b : lecture et écriture de `public/data/vie-locale.json` (plan, « Le fichier de la vie
// locale »). Fixture « 6 communes » de docs/specs/2026-11-27-vie-locale/acceptance.json.
const fixture = JSON.parse(
  readFileSync(new URL('../../docs/specs/2026-11-27-vie-locale/acceptance.json', import.meta.url), 'utf8'),
).fixture;
type Item = { code_insee: string; nom: string; vie_locale: ValeursVieFixture };
const items: Item[] = fixture.items;
const lignes = items.map((it) => ({ code: it.code_insee, valeurs: it.vie_locale }));

describe('src/domain/vieLocale.ts — fichier de la vie locale', () => {
  it("aller-retour sur la fixture « 6 communes » : six valeurs par commune, l'âge écrit en dixièmes entiers (43,4 → 434, 37,9 → 379), 42,0 pour la France → 420", () => {
    const json = ecrireVieLocale(lignes);

    expect(Object.keys(json)).toEqual(['codes', 'commerces', 'restaurants', 'services', 'culture', 'soins', 'age', 'age_france']);
    expect(json.codes).toEqual(['99001', '99002', '99003', '99004', '99005', '99006']);
    expect(json.commerces).toEqual([90, 100, 100, 60, 100, 65]);
    expect(json.restaurants).toEqual([12, 400, 9800, 2, 60, 3]);
    expect(json.services).toEqual([85, 100, 100, 40, 100, 95]);
    expect(json.culture).toEqual([83, 100, 100, 36, 95, 78]);
    expect(json.soins).toEqual([67, 95, 91, 36, 74, null]);
    // Arrondi, jamais tronqué : 37,9 × 10 vaut 378,99999999999994 en virgule flottante.
    expect(json.age).toEqual([434, 379, 405, 478, 420, 396]);
    expect(json.age_france).toBe(420);

    const lu = lireVieLocale(json);
    expect(lu.valeurs.size).toBe(6);
    expect(lu.valeurs.get('99001')).toEqual({ commerces: 90, restaurants: 12, services: 85, culture: 83, soins: 67, age: 434 });
    expect(lu.valeurs.get('99006')).toEqual({ commerces: 65, restaurants: 3, services: 95, culture: 78, soins: null, age: 396 });
    expect(lu.ageFrance).toBe(420);
    // Une commune absente du fichier n'a aucun chiffre (plan) : pas d'entrée.
    expect(lu.valeurs.get('99999')).toBeUndefined();
  });

  it('variante « cas sûrs » (Terrebasse population 0) et commune sans vie locale dans le jeu : six « pas de chiffre »', () => {
    const variante = lignes.map((l) => (l.code === '99004' ? { code: l.code, valeurs: fixture.variante_cas_surs.D.vie_locale as ValeursVieFixture } : l));
    const json = ecrireVieLocale([...variante, { code: '99007' }]);
    const lu = lireVieLocale(json);
    const aucun = Object.fromEntries(CLES_VIE.map((cle) => [cle, null]));
    expect(lu.valeurs.get('99004')).toEqual(aucun);
    expect(lu.valeurs.get('99007')).toEqual(aucun);
    expect(lu.valeurs.get('99001')?.age).toBe(434);
  });

  it("écriture : l'âge moyen des Français se donne en années (41,96 → 420) ; une note non entière est refusée", () => {
    expect(ecrireVieLocale([], 41.96).age_france).toBe(420);
    expect(ecrireVieLocale([], 42.04).age_france).toBe(420);
    const fausse = { commerces: 60.5, restaurants: 2, services: 40, culture: 36, soins: 36, age: 47.8 };
    expect(() => ecrireVieLocale([{ code: '99004', valeurs: fausse }])).toThrow(/99004/);
  });

  it("lecture : une clé absente, un tableau de la mauvaise longueur, un âge à virgule ou un âge de la France absent sont des erreurs", () => {
    const bon = ecrireVieLocale(lignes);
    expect(() => lireVieLocale(bon)).not.toThrow();

    const sansSoins: Partial<VieLocaleJson> = { ...bon };
    delete sansSoins.soins;
    expect(() => lireVieLocale(sansSoins as VieLocaleJson)).toThrow(/soins/);
    expect(() => lireVieLocale({ ...bon, culture: bon.culture.slice(1) })).toThrow(/culture/);
    // Un âge en années (43,4) au lieu de dixièmes (434) : le fichier n'est pas celui qu'on attend.
    expect(() => lireVieLocale({ ...bon, age: [43.4, ...bon.age.slice(1)] })).toThrow(/age/);
    expect(() => lireVieLocale({ ...bon, age_france: null as unknown as number })).toThrow(/age_france/);
    expect(() => lireVieLocale({ ...bon, codes: undefined as unknown as string[] })).toThrow(/codes/);
  });
});

// ——— Tâche 1 : les règles du filtre (R68), l'ordre des raisons (H222) et les textes de la fiche (R69, H221) ———
// Les critères AC-2 à AC-10 portent sur la page (tâches 3 à 5) : ici, leur calcul seulement, par `evaluer`, sur la fixture
// « 6 communes » (loyers et populations de cadre-de-vie, mairies de la fixture de mairies, joints par code INSEE).

/** L'espace insécable (U+00A0), écrite par son code pour qu'on la voie dans ce fichier. */
const NBSP = String.fromCharCode(0xa0);
/** Le texte tel qu'on le lit : les espaces insécables remises en espaces (elles sont vérifiées à part). */
const texte = (s: string) => s.split(NBSP).join(' ');
type Id = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CODE: Record<Id, string> = { A: '99001', B: '99002', C: '99003', D: '99004', E: '99005', F: '99006' };
const bordDe = new Map(mairiesSpec.fixture.items.map((it) => [it.code_insee, it.sans_resultat ? null : ((it.mairie_bloc ?? 'sans-etiquette') as Bord)]));
const six: Commune[] = cadreDeVie.fixture.items.map((it) => ({
  code: it.code_insee,
  nom: it.nom,
  dep: it.dep,
  population: it.population,
  loyerM2: it.loyer_m2,
  estimationPropre: it.estimation_propre,
  merKm: it.mer_km,
  bord: bordDe.get(it.code_insee) ?? null,
}));
const vie: VieLocale = lireVieLocale(ecrireVieLocale(lignes));
// Variante « cas sûrs » (AC-10) : Terrebasse a population 0 dans communes.json, et six « pas de chiffre » dans le fichier.
const casSurs = fixture.variante_cas_surs.D as { population: number; vie_locale: ValeursVieFixture };
const sixCasSurs = six.map((c) => (c.code === CODE.D ? { ...c, population: casSurs.population } : c));
const vieCasSurs = lireVieLocale(ecrireVieLocale(lignes.map((l) => (l.code === CODE.D ? { code: l.code, valeurs: casSurs.vie_locale } : l))));

/** /?loyer=1200 avec le réglage de vie locale donné : la liste (nom, score) et les raisons d'une commune, en texte. */
function ouvrir(reglage: ReglageVie, plus: Partial<Reglages> = {}, communes = six, donnees: VieLocale = vie) {
  const res = evaluer(communes, { loyer: 1200, mer: null, tailles: [], ...plus, vie: reglage }, [], undefined, undefined, undefined, donnees);
  return {
    res,
    liste: res.classement.map((e) => [e.commune.nom, e.score]),
    passe: (id: Id) => res.parCode.get(CODE[id])!.passe,
    raisons: (id: Id) => res.parCode.get(CODE[id])!.raisons.map((r) => texte(raisonTexte(r))),
  };
}
const DEPART = [['Terrebasse', 65], ['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]];
const LOYER_MONTCHER = 'Loyer 1 560 € : au-dessus de ton plafond de 1 200 €';

describe('R68 — le filtre de la vie locale, calculé par `evaluer` sur la fixture « 6 communes » (/?loyer=1200)', () => {
  it('R68 : rien de coché (champ absent ou objet vide) → la liste de départ, Terrebasse 65 en tête, aucune raison de vie locale', () => {
    expect(evaluer(six, { loyer: 1200, mer: null, tailles: [] }, [], undefined, undefined, undefined, vie).classement.map((e) => [e.commune.nom, e.score])).toEqual(DEPART);
    const v = ouvrir({});
    expect(v.liste).toEqual(DEPART);
    expect(v.raisons('C')).toEqual([LOYER_MONTCHER]);
  });

  it('R68 — calcul d’AC-2 : « Diversifiée » pour les commerces → Portmer 46, Grandeville 31, Quaibleu 9, scores inchangés ; Terrebasse « Commerces 60 : sous ton niveau « Diversifiée » (75) »', () => {
    const v = ouvrir({ commerces: 75 });
    expect(v.liste).toEqual([['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(v.raisons('D')).toEqual(['Commerces 60 : sous ton niveau « Diversifiée » (75)']);
    expect(v.raisons('F')).toEqual(['Commerces 65 : sous ton niveau « Diversifiée » (75)']);
    // Montcher (100) n'a que sa raison de prix.
    expect(v.raisons('C')).toEqual([LOYER_MONTCHER]);
  });

  it('R68 — calcul d’AC-3 : « Satisfaisante » garde Terrebasse (60, égale au niveau) en tête des 5 communes ; « Limitée » aussi', () => {
    expect(ouvrir({ commerces: 60 }).liste).toEqual(DEPART);
    expect(ouvrir({ commerces: 60 }).raisons('D')).toEqual([]);
    expect(ouvrir({ commerces: 30 }).liste).toEqual(DEPART);
  });

  it('R68 — calcul d’AC-4 : restaurants « 3 » garde Rhinval (3, égal au minimum) et écarte Terrebasse « Restaurants 2 : sous ton minimum de 3 » ; « 10 » écarte Rhinval « Restaurants 3 : sous ton minimum de 10 »', () => {
    const trois = ouvrir({ restaurants: 3 });
    expect(trois.liste).toEqual([['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(trois.raisons('D')).toEqual(['Restaurants 2 : sous ton minimum de 3']);
    const dix = ouvrir({ restaurants: 10 });
    expect(dix.liste).toEqual([['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(dix.raisons('F')).toEqual(['Restaurants 3 : sous ton minimum de 10']);
    expect(dix.raisons('D')).toEqual(['Restaurants 2 : sous ton minimum de 10']);
    expect(ouvrir({ restaurants: 1 }).liste).toEqual(DEPART);
  });

  it('R68 — calcul d’AC-5 : services « Limitée » garde les 5 communes (Terrebasse, 40) ; « Satisfaisante » l’écarte « Services de proximité 40 : sous ton niveau « Satisfaisante » (60) »', () => {
    expect(ouvrir({ services: 30 }).liste).toEqual(DEPART);
    const v = ouvrir({ services: 60 });
    expect(v.liste).toEqual([['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(v.raisons('D')).toEqual(['Services de proximité 40 : sous ton niveau « Satisfaisante » (60)']);
  });

  it('R68 — calcul d’AC-6 : culture « Satisfaisante » → Rhinval 52, Portmer 46, Grandeville 31, Quaibleu 9 ; Terrebasse « Culture 36 : sous ton niveau « Satisfaisante » (60) »', () => {
    const v = ouvrir({ culture: 60 });
    expect(v.liste).toEqual([['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(v.raisons('D')).toEqual(['Culture 36 : sous ton niveau « Satisfaisante » (60)']);
  });

  it('R68 — calcul d’AC-7 : soins « Satisfaisante » garde Rhinval (sans chiffre) sans raison ; « Bonne » écarte Quaibleu « Soins 74 : sous ton niveau « Bonne » (75) », Portmer (67) et Terrebasse (36)', () => {
    const sat = ouvrir({ soins: 60 });
    expect(sat.liste).toEqual([['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(sat.raisons('F')).toEqual([]);
    const bonne = ouvrir({ soins: 75 });
    expect(bonne.liste).toEqual([['Rhinval', 52], ['Grandeville', 31]]);
    expect(bonne.raisons('E')).toEqual(['Soins 74 : sous ton niveau « Bonne » (75)']);
    expect(bonne.raisons('A')).toEqual(['Soins 67 : sous ton niveau « Bonne » (75)']);
    expect(bonne.raisons('D')).toEqual(['Soins 36 : sous ton niveau « Bonne » (75)']);
    // Sans chiffre : Rhinval passe tout niveau de soins (cas limite de details.md).
    for (const n of [30, 60, 75]) expect(ouvrir({ soins: n }).passe('F')).toBe(true);
  });

  it('R68 — calcul d’AC-8 : âge « 42 ans » → Rhinval 52 (39,6), Grandeville 31 (37,9) ; Quaibleu, 42,0, égal au plafond, écartée « Âge moyen 42,0 ans : au-dessus de ton plafond de 42 ans » ; « 50 ans » : 5 communes', () => {
    const v = ouvrir({ age: 42 });
    expect(v.liste).toEqual([['Rhinval', 52], ['Grandeville', 31]]);
    expect(v.raisons('E')).toEqual(['Âge moyen 42,0 ans : au-dessus de ton plafond de 42 ans']);
    expect(v.raisons('A')).toEqual(['Âge moyen 43,4 ans : au-dessus de ton plafond de 42 ans']);
    expect(v.raisons('D')).toEqual(['Âge moyen 47,8 ans : au-dessus de ton plafond de 42 ans']);
    expect(ouvrir({ age: 50 }).liste).toEqual(DEPART);
    // « 38 ans » : seule Grandeville (37,9) est strictement sous le plafond.
    expect(ouvrir({ age: 38 }).liste).toEqual([['Grandeville', 31]]);
  });

  it('R68 : strictement inférieur pour l’âge, en dixièmes — 41,9 passe « 42 ans », 42,0 ne passe pas ; supérieur ou égal pour une note', () => {
    const c = { code: '99001', population: 23000 };
    const avec = (valeurs: ValeursVieFixture) => lireVieLocale(ecrireVieLocale([{ code: '99001', valeurs }]));
    const base = { commerces: 75, restaurants: 10, services: 30, culture: 60, soins: 75 };
    expect(raisonVie(avec({ ...base, age: 41.9 }), c, { cle: 'age', niveau: 42 })).toBeNull();
    expect(raisonVie(avec({ ...base, age: 42.0 }), c, { cle: 'age', niveau: 42 })).toEqual({ critere: 'vie', ligne: 'age', cas: 'valeur', valeur: 420, niveau: 42 });
    for (const cle of ['commerces', 'restaurants', 'services', 'culture', 'soins'] as const)
      expect(raisonVie(avec({ ...base, age: 41.9 }), c, { cle, niveau: base[cle] })).toBeNull();
    expect(raisonVie(avec({ ...base, commerces: 74, age: 41.9 }), c, { cle: 'commerces', niveau: 75 })).toEqual({ critere: 'vie', ligne: 'commerces', cas: 'valeur', valeur: 74, niveau: 75 });
  });

  it('R68 — calcul d’AC-9 : mairie « Gauche », commerces « Satisfaisante », restaurants « 10 », âge « 50 ans » → Grandeville 31 seule ; Terrebasse : sa raison de mairie puis « Restaurants 2 : sous ton minimum de 10 », rien pour les commerces (60) ni l’âge (47,8)', () => {
    const v = ouvrir({ commerces: 60, restaurants: 10, age: 50 }, { mairies: ['gauche'] });
    expect(v.liste).toEqual([['Grandeville', 31]]);
    expect(v.raisons('D')).toEqual(['Mairie : sans étiquette, hors des mairies choisies', 'Restaurants 2 : sous ton minimum de 10']);
  });

  it('R68 — calcul d’AC-10 (variante « cas sûrs ») : Terrebasse, population 0, ne passe jamais une ligne cochée, « Commerces : pas de chiffre, commune sans habitant » ; 4 communes ; sans ligne cochée elle passe', () => {
    const v = ouvrir({ commerces: 30 }, {}, sixCasSurs, vieCasSurs);
    expect(v.liste).toEqual([['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
    expect(v.raisons('D')).toEqual(['Commerces : pas de chiffre, commune sans habitant']);
    expect(ouvrir({}, {}, sixCasSurs, vieCasSurs).passe('D')).toBe(true);
    // Chaque ligne, à son niveau le plus large : « <Ligne> : pas de chiffre, commune sans habitant », dans l'ordre de R70.
    const toutes = ouvrir({ commerces: 30, restaurants: 1, services: 30, culture: 30, soins: 30, age: 50 }, {}, sixCasSurs, vieCasSurs);
    expect(toutes.raisons('D')).toEqual(
      ['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen'].map((l) => `${l} : pas de chiffre, commune sans habitant`),
    );
    // Sans chiffre mais habitée (une commune absente du fichier) : elle passe.
    const absente = lireVieLocale(ecrireVieLocale(lignes.filter((l) => l.code !== CODE.D)));
    expect(ouvrir({ commerces: 75, age: 38 }, {}, six, absente).raisons('D')).toEqual([]);
  });

  it('R68 : cas limite, une commune sans restaurant avec « 1 » coché → « Restaurants 0 : sous ton minimum de 1 »', () => {
    const zero = lireVieLocale(ecrireVieLocale(lignes.map((l) => (l.code === CODE.D ? { code: l.code, valeurs: { ...l.valeurs, restaurants: 0 } } : l))));
    expect(ouvrir({ restaurants: 1 }, {}, six, zero).raisons('D')).toEqual(['Restaurants 0 : sous ton minimum de 1']);
  });

  it('R68 : page sans plafond (prix sur « Sans limite ») — les communes écartées le sont aussi ; le filtre ne note pas', () => {
    const v = ouvrir({ commerces: 75 }, { loyer: null });
    expect(v.res.actif).toBe(false);
    expect(v.liste).toEqual([]);
    expect((['A', 'B', 'C', 'D', 'E', 'F'] as const).map(v.passe)).toEqual([true, true, true, false, true, false]);
    expect(v.raisons('D')).toEqual(['Commerces 60 : sous ton niveau « Diversifiée » (75)']);
    expect([...v.res.parCode.values()].every((e) => e.score == null && !e.sansNote)).toBe(true);
  });

  it('R68 : sans fichier chargé (7e paramètre absent), aucune ligne ne filtre', () => {
    const res = evaluer(six, { loyer: 1200, mer: null, tailles: [], vie: { commerces: 75, restaurants: 10, age: 38 } });
    expect(res.classement.map((e) => [e.commune.nom, e.score])).toEqual(DEPART);
    expect(res.parCode.get(CODE.D)!.raisons).toEqual([]);
  });

  it('R68 : espaces insécables — avant « : », avant « ans », et à l’intérieur des guillemets', () => {
    expect(raisonTexte({ critere: 'vie', ligne: 'commerces', cas: 'valeur', valeur: 60, niveau: 75 })).toBe(`Commerces 60${NBSP}: sous ton niveau «${NBSP}Diversifiée${NBSP}» (75)`);
    expect(raisonTexte({ critere: 'vie', ligne: 'restaurants', cas: 'valeur', valeur: 2, niveau: 3 })).toBe(`Restaurants 2${NBSP}: sous ton minimum de 3`);
    expect(raisonTexte({ critere: 'vie', ligne: 'age', cas: 'valeur', valeur: 434, niveau: 42 })).toBe(`Âge moyen 43,4${NBSP}ans${NBSP}: au-dessus de ton plafond de 42${NBSP}ans`);
    expect(raisonTexte({ critere: 'vie', ligne: 'services', cas: 'sans-habitant', niveau: 30 })).toBe(`Services de proximité${NBSP}: pas de chiffre, commune sans habitant`);
  });
});

describe('le réglage de la vie locale (plan, « Le réglage ») : la table des six lignes et `filtresVie`', () => {
  it('les six lignes dans l’ordre de R70 : clé, nom dans l’adresse, libellé, niveaux valides et libellé de chaque pastille (R64)', () => {
    expect(LIGNES_VIE.map((l) => [l.cle, l.adresse, l.libelle, l.niveaux, l.pastilles.map(texte)])).toEqual([
      ['commerces', 'commerces', 'Commerces', [30, 60, 75], ['Limitée', 'Satisfaisante', 'Diversifiée']],
      ['restaurants', 'restaurants', 'Restaurants', [1, 3, 10], ['1', '3', '10']],
      ['services', 'services', 'Services de proximité', [30, 60, 75], ['Limitée', 'Satisfaisante', 'Diversifiée']],
      ['culture', 'culture', 'Culture', [30, 60, 75], ['Limitée', 'Satisfaisante', 'Diversifiée']],
      ['soins', 'soins', 'Soins', [30, 60, 75], ['Limitée', 'Satisfaisante', 'Bonne']],
      ['age', 'age', 'Âge moyen', [38, 42, 50], ['38 ans', '42 ans', '50 ans']],
    ]);
    expect(LIGNES_VIE.map((l) => l.cle)).toEqual([...CLES_VIE]);
    expect(LIGNES_VIE[5].pastilles[1]).toBe(`42${NBSP}ans`);
  });

  it('`filtresVie` : les lignes cochées dans l’ordre de R70, quel que soit l’ordre du réglage ; rien sans réglage ; un niveau hors de R70 ne filtre pas', () => {
    expect(filtresVie()).toEqual([]);
    expect(filtresVie({})).toEqual([]);
    expect(filtresVie({ age: 42, soins: 75, commerces: 60 })).toEqual([{ cle: 'commerces', niveau: 60 }, { cle: 'soins', niveau: 75 }, { cle: 'age', niveau: 42 }]);
    expect(filtresVie({ commerces: 50, restaurants: 3, age: 40 })).toEqual([{ cle: 'restaurants', niveau: 3 }]);
  });

  it('`EtatVieLocale` : chargement, erreur, prêt avec ses données (R71, pour la tâche 2)', () => {
    const etats: EtatVieLocale[] = [{ etat: 'chargement' }, { etat: 'erreur' }, { etat: 'pret', vie }];
    expect(etats.map((e) => e.etat)).toEqual(['chargement', 'erreur', 'pret']);
  });
});

describe('H222 — ordre des raisons', () => {
  // Un fichier d'emploi minimal, écrit pour ce test : un métier, chiffré dans un seul bassin dont la ville principale est
  // Grandeville ; les autres communes sont à plus de 30 km (aucune distance donnée).
  const emploiJson: EmploiJson = {
    trimestre_chomage: '2e trimestre 2026',
    bassins: [['B1', CODE.B]],
    zones: [],
    metiers: [{ code: 'V1X80', libelle: 'Infirmiers', noms: [], peu_chiffre: false, bassins: [['B1', 100, '10']] }],
    communes: six.map((c) => [c.code, 'B1', null]),
    distances_km: { [CODE.B]: { B1: 0 } },
  };
  const emploi = lireEmploi(emploiJson, six, six.map(() => [0, 0]));

  it('H222 : trois raisons de vie locale, dans l’ordre des lignes, entre la mairie et un métier (Terrebasse, /?loyer=1200&mairie=gauche&vie=commerces:75,restaurants:3,age:42&metier=V1X80:tous)', () => {
    // Le réglage est écrit à l'envers : l'ordre vient de `filtresVie`, pas de l'objet.
    const r: Reglages = { loyer: 1200, mer: null, tailles: [], mairies: ['gauche'], vie: { age: 42, restaurants: 3, commerces: 75 }, metiers: [{ code: 'V1X80', niveau: 'tous' }] };
    const e = evaluer(six, r, [], undefined, emploi, undefined, vie).parCode.get(CODE.D)!;
    expect(e.raisons.map((x) => (x.critere === 'vie' ? `vie-${x.ligne}` : x.critere))).toEqual(['bord', 'vie-commerces', 'vie-restaurants', 'vie-age', 'metier']);
    expect(e.raisons.map((x) => texte(raisonTexte(x)))).toEqual([
      'Mairie : sans étiquette, hors des mairies choisies',
      'Commerces 60 : sous ton niveau « Diversifiée » (75)',
      'Restaurants 2 : sous ton minimum de 3',
      'Âge moyen 47,8 ans : au-dessus de ton plafond de 42 ans',
      'Infirmiers : aucun bassin où ce métier recrute dans un rayon de 30 km',
    ]);
  });

  it('H222 : les six lignes dans l’ordre commerces, restaurants, services de proximité, culture, soins, âge moyen ; après le prix, avant un proche', () => {
    const loin = { nom: 'Loin', plafond: 15, distances: new Float64Array(six.length).fill(500) };
    const r: Reglages = { loyer: 300, mer: null, tailles: [], vie: { age: 38, soins: 75, culture: 60, services: 60, restaurants: 10, commerces: 75 } };
    const e = evaluer(six, r, [loin], undefined, undefined, undefined, vie).parCode.get(CODE.D)!;
    expect(e.raisons.map((x) => (x.critere === 'vie' ? x.ligne : x.critere))).toEqual(['loyer', 'commerces', 'restaurants', 'services', 'culture', 'soins', 'age', 'proche-km']);
  });
});

describe('H221 — libellés par note', () => {
  it('H221 : commerces aux bords 0, 1, 29, 30, 59, 60, 74, 75, 100', () => {
    expect([0, 1, 29, 30, 59, 60, 74, 75, 100].map((n) => libelleNote('commerces', n))).toEqual([
      'aucun commerce recensé', 'offre très limitée', 'offre très limitée', 'offre limitée', 'offre limitée', 'offre satisfaisante', 'offre satisfaisante', 'offre diversifiée', 'offre diversifiée',
    ]);
  });

  it('H221 : services de proximité aux mêmes bords, « aucun service recensé » à 0', () => {
    expect([0, 1, 29, 30, 59, 60, 74, 75, 100].map((n) => libelleNote('services', n))).toEqual([
      'aucun service recensé', 'offre très limitée', 'offre très limitée', 'offre limitée', 'offre limitée', 'offre satisfaisante', 'offre satisfaisante', 'offre diversifiée', 'offre diversifiée',
    ]);
  });

  it('H221 : culture aux mêmes bords, « aucune offre culturelle accessible » à 0', () => {
    expect([0, 1, 29, 30, 59, 60, 74, 75, 100].map((n) => libelleNote('culture', n))).toEqual([
      'aucune offre culturelle accessible', 'offre culturelle très limitée', 'offre culturelle très limitée', 'offre culturelle limitée', 'offre culturelle limitée',
      'offre culturelle satisfaisante', 'offre culturelle satisfaisante', 'offre culturelle diversifiée', 'offre culturelle diversifiée',
    ]);
  });

  it('H221 : soins aux mêmes bords, « bonne offre de soins » dès 75, « aucune offre accessible » à 0', () => {
    expect([0, 1, 29, 30, 59, 60, 74, 75, 100].map((n) => libelleNote('soins', n))).toEqual([
      'aucune offre accessible', 'offre de soins très limitée', 'offre de soins très limitée', 'offre de soins limitée', 'offre de soins limitée',
      'offre de soins satisfaisante', 'offre de soins satisfaisante', 'bonne offre de soins', 'bonne offre de soins',
    ]);
  });
});

describe('R69 — les six lignes de la fiche et la phrase des limites', () => {
  const lu = (v: VieLocale, code: string) => lignesVie(v, { code }).map((l) => texte(`${l.libelle} : ${l.valeur}`));

  it('R69 — calcul d’AC-15 : Portmer, six lignes dans l’ordre ; Rhinval « Soins : pas de chiffre »', () => {
    expect(lu(vie, CODE.A)).toEqual([
      'Commerces : offre diversifiée (90)',
      'Restaurants : 12',
      'Services de proximité : offre diversifiée (85)',
      'Culture : offre culturelle diversifiée (83)',
      'Soins : offre de soins satisfaisante (67)',
      'Âge moyen : 43,4 ans (France : 42,0)',
    ]);
    expect(lu(vie, CODE.F)).toEqual([
      'Commerces : offre satisfaisante (65)',
      'Restaurants : 3',
      'Services de proximité : offre diversifiée (95)',
      'Culture : offre culturelle diversifiée (78)',
      'Soins : pas de chiffre',
      'Âge moyen : 39,6 ans (France : 42,0)',
    ]);
  });

  it('R69 : 0 restaurant → « Restaurants : aucun recensé » ; 9 800 avec l’espace insécable des milliers ; 42,0 garde sa décimale', () => {
    const zero = lireVieLocale(ecrireVieLocale([{ code: '99004', valeurs: { commerces: 0, restaurants: 0, services: 0, culture: 0, soins: 0, age: 42.0 } }]));
    expect(lu(zero, '99004')).toEqual([
      'Commerces : aucun commerce recensé (0)',
      'Restaurants : aucun recensé',
      'Services de proximité : aucun service recensé (0)',
      'Culture : aucune offre culturelle accessible (0)',
      'Soins : aucune offre accessible (0)',
      'Âge moyen : 42,0 ans (France : 42,0)',
    ]);
    // Montcher : 9 800 restaurants.
    expect(lignesVie(vie, { code: CODE.C })[1].valeur).toBe(`9${NBSP}800`);
    // Quaibleu : 42,0 ans ; insécables avant « ans » et avant « : ».
    expect(lignesVie(vie, { code: CODE.E })[5].valeur).toBe(`42,0${NBSP}ans (France${NBSP}: 42,0)`);
  });

  it('R69 : l’âge moyen des Français est lu dans le fichier servi (H218), jamais écrit en dur', () => {
    const autre = lireVieLocale(ecrireVieLocale(lignes, 41.3));
    expect(texte(lignesVie(autre, { code: CODE.A })[5].valeur)).toBe('43,4 ans (France : 41,3)');
  });

  it('R69 — calcul d’AC-10 : six « pas de chiffre » pour Terrebasse dans la variante « cas sûrs », et pour une commune absente du fichier', () => {
    const six_pas = ['Commerces', 'Restaurants', 'Services de proximité', 'Culture', 'Soins', 'Âge moyen'].map((l) => `${l} : pas de chiffre`);
    expect(lu(vieCasSurs, CODE.D)).toEqual(six_pas);
    expect(lu(vie, '99999')).toEqual(six_pas);
  });

  it('H221 : la phrase des limites, mot pour mot, avec l’espace insécable avant chaque « : »', () => {
    expect(texte(LIMITES_VIE)).toBe(
      "Commerces, restaurants traditionnels (hors restauration rapide) et services : recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. " +
        'Culture et soins : temps en voiture, sans embouteillages, que la moitié des habitants ne dépasse pas. ' +
        "Soins : médecins de 65 ans ou moins, dentistes, infirmiers et kinés d'après la Drees (2024), comptés par rapport aux autres Français. " +
        'Âge moyen : recensement 2023.',
    );
    expect(LIMITES_VIE.includes(' :')).toBe(false);
    expect(LIMITES_VIE.split(`${NBSP}:`)).toHaveLength(5); // quatre « : », chacun précédé d'une espace insécable
    expect(LIMITES_VIE).toContain(`65${NBSP}ans`);
  });
});

// Le filtre sur les vrais fichiers servis (public/data/communes.json et vie-locale.json), par `evaluer`, prix sur « Sans
// limite » : les valeurs attendues sont celles d'AC-20 (comptes d'âge, communes connues) et de la vérification de bout en
// bout de details.md (étapes de la tâche 6), jamais relevées sur la sortie du code.
describe('R68 (vraies données) — le filtre sur les fichiers servis', () => {
  const lireJson = <T,>(nom: string) => JSON.parse(readFileSync(new URL(`../../public/data/${nom}`, import.meta.url), 'utf8')) as T;
  const communes = lireJson<{ communes: LigneCommunes[] }>('communes.json').communes.map(communeDeLigne);
  const vraie = lireVieLocale(lireJson<VieLocaleJson>('vie-locale.json'));
  const filtrer = (reglage: ReglageVie) => evaluer(communes, { loyer: null, mer: null, tailles: [], vie: reglage }, [], undefined, undefined, undefined, vraie).parCode;
  const [AUCH, LE_HAVRE, SABLES, MENDE, CHAMONIX, SAINT_VERAN, BORDEAUX] = ['32013', '76351', '85194', '48095', '74056', '05157', '33063'];
  const raisons = (res: ReturnType<typeof filtrer>, code: string) => res.get(code)!.raisons.map((r) => texte(raisonTexte(r)));

  it('R68 : communes d’âge moyen strictement sous 38, 42 et 50 ans, parmi celles qui ont un âge : 1 946, 10 613, 29 922 (comptes d’AC-20)', () => {
    const avecAge = communes.filter((c) => vraie.valeurs.get(c.code)?.age != null);
    const sous = (plafond: number) => {
      const res = filtrer({ age: plafond });
      return avecAge.filter((c) => res.get(c.code)!.passe).length;
    };
    expect([sous(38), sous(42), sous(50)]).toEqual([1946, 10613, 29922]);
  });

  it('R68 : « Diversifiée » garde Auch et Mende et écarte Saint-Véran « Commerces 30 : sous ton niveau « Diversifiée » (75) » ; « Limitée » la garde (30, égal au niveau)', () => {
    const res = filtrer({ commerces: 75 });
    expect([AUCH, MENDE].map((c) => res.get(c)!.passe)).toEqual([true, true]);
    expect(raisons(res, SAINT_VERAN)).toEqual(['Commerces 30 : sous ton niveau « Diversifiée » (75)']);
    expect(filtrer({ commerces: 30 }).get(SAINT_VERAN)!.passe).toBe(true);
  });

  it('R68 : « 10 » restaurants garde Chamonix-Mont-Blanc (104) et écarte Saint-Véran (9) ; « 42 ans » garde Bordeaux (37,8) et Le Havre (40,8) et écarte Auch (45,3), Mende (42,2) et Les Sables-d’Olonne (53,3)', () => {
    const dix = filtrer({ restaurants: 10 });
    expect(dix.get(CHAMONIX)!.passe).toBe(true);
    expect(raisons(dix, SAINT_VERAN)).toEqual(['Restaurants 9 : sous ton minimum de 10']);
    const age = filtrer({ age: 42 });
    expect([BORDEAUX, LE_HAVRE].map((c) => age.get(c)!.passe)).toEqual([true, true]);
    expect(raisons(age, AUCH)).toEqual(['Âge moyen 45,3 ans : au-dessus de ton plafond de 42 ans']);
    expect(raisons(age, MENDE)).toEqual(['Âge moyen 42,2 ans : au-dessus de ton plafond de 42 ans']);
    expect(raisons(age, SABLES)).toEqual(['Âge moyen 53,3 ans : au-dessus de ton plafond de 42 ans']);
  });

  it('R68, R69 : les 6 villages détruits de la Meuse (population 0) ne passent aucune ligne cochée, « commune sans habitant », et leur fiche dit six « pas de chiffre » ; fiche d’Auch', () => {
    const res = filtrer({ commerces: 30, age: 50 });
    for (const code of ['55039', '55050', '55139', '55189', '55239', '55307']) {
      expect(raisons(res, code)).toEqual(['Commerces : pas de chiffre, commune sans habitant', 'Âge moyen : pas de chiffre, commune sans habitant']);
      expect(lignesVie(vraie, { code }).map((l) => l.valeur)).toEqual(Array(6).fill('pas de chiffre'));
    }
    // Auch (AC-20) : commerces 100, restaurants 42, services 100, âge 45,3 ; la France à 42,0 (lue dans le fichier).
    const auch = lignesVie(vraie, { code: AUCH }).map((l) => texte(`${l.libelle} : ${l.valeur}`));
    expect([auch[0], auch[1], auch[2], auch[5]]).toEqual([
      'Commerces : offre diversifiée (100)',
      'Restaurants : 42',
      'Services de proximité : offre diversifiée (100)',
      'Âge moyen : 45,3 ans (France : 42,0)',
    ]);
  });
});
