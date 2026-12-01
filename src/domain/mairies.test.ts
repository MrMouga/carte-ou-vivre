import { describe, expect, it } from 'vitest';
import cadreDeVie from '../../docs/specs/2026-10-14-cadre-de-vie/acceptance.json';
import mairies from '../../docs/specs/2026-10-18-mairies/acceptance.json';
import rechercheEtMer from '../../docs/specs/2026-11-25-recherche-et-mer/acceptance.json';
import vraiesNuances from '../../public/data/nuances.json';
import { mairieFiche, raisonTexte, resumeVieLocale } from './format';
import { evaluer, joindreBords, type Bord, type Commune, type MairiesJson, type NuancesJson, type Reglages } from './score';
import { ecrireAdresse, lireAdresse, ORDRE_BORDS } from './url';

// Spec mairies, tâche 1 : le filtre de R38 et l'adresse de R41, sur la fixture « 6 communes » de cadre-de-vie étendue par
// celle de mairies (même codes INSEE). Les deux fichiers servis sont fabriqués depuis la fixture comme dans
// tests/e2e/lib/carte.ts (plan, « Fixtures ») : une nuance inventée par étiquette, de code égal à l'étiquette ;
// `[code, "", liste]` pour une mairie sans étiquette, `[code, null, null]` sans résultat.
type Id = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const items = mairies.fixture.items;
const nuancesJson: NuancesJson = Object.fromEntries(
  items.filter((it) => it.mairie_etiquette != null).map((it) => [it.mairie_etiquette!, { etiquette: it.mairie_etiquette!, bloc: it.mairie_bloc as NuancesJson[string]['bloc'] }]),
);
const mairiesJson: MairiesJson = {
  champs: ['code', 'nuance', 'liste'],
  communes: items.map((it) => (it.sans_resultat ? [it.code_insee, null, null] : [it.code_insee, it.mairie_etiquette ?? '', it.mairie_liste])),
};
const six: Commune[] = joindreBords(
  cadreDeVie.fixture.items.map((it) => ({
    code: it.code_insee,
    nom: it.nom,
    dep: it.dep,
    population: it.population,
    loyerM2: it.loyer_m2,
    estimationPropre: it.estimation_propre,
    merKm: it.mer_km,
    // Recherche-et-mer, règle (f) du recalage : le temps jusqu'à la mer, par code INSEE.
    merMin: rechercheEtMer.fixture.items.find((x) => x.code_insee === it.code_insee)?.mer_min ?? null,
    typeEnv: it.type_env as Commune['typeEnv'],
    montagneKm: it.montagne_km,
  })),
  mairiesJson,
  nuancesJson,
);
const code = Object.fromEntries(items.map((it) => [it.id, it.code_insee])) as Record<Id, string>;
const IDS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const commune = (id: Id) => six.find((c) => c.code === code[id])!;
const ev = (mairiesCochees?: Bord[], r: Partial<Reglages> = {}) => {
  const res = evaluer(six, { loyer: 1200, mer: null, tailles: [], ...(mairiesCochees && { mairies: mairiesCochees }), ...r });
  return { res, by: (id: Id) => res.parCode.get(code[id])!, classement: res.classement.map((e) => [e.commune.nom, e.score]) };
};
const textes = (id: Id, v: ReturnType<typeof ev>) => v.by(id).raisons.map(raisonTexte);

describe('R39, H122 — chaque commune a son bord, son étiquette et sa liste, joints par code INSEE', () => {
  it('fixture « 6 communes » : A droite « Divers droite », B gauche, C divers, D sans étiquette, E extrême droite, F sans résultat', () => {
    expect(IDS.map((id) => [commune(id).bord, commune(id).nuance, commune(id).liste])).toEqual([
      ['droite', 'Divers droite', 'Portmer Avance'],
      ['gauche', 'Union de la gauche', 'Grandeville en commun'],
      ['divers', 'Divers', 'Montcher demain'],
      ['sans-etiquette', null, 'Vivre à Terrebasse'],
      ['extreme-droite', 'Rassemblement national', "Quaibleu d'abord"],
      [null, null, null],
    ]);
  });

  it('jointure par code et non par position : lignes dans le désordre, commune absente du fichier = sans résultat', () => {
    const melange: MairiesJson = { champs: mairiesJson.champs, communes: [...mairiesJson.communes].reverse().filter(([c]) => c !== code.A) };
    const j = joindreBords(six, melange, nuancesJson);
    expect(j.map((c) => c.bord)).toEqual([null, 'gauche', 'divers', 'sans-etiquette', 'extreme-droite', null]);
    expect([j[0].nuance, j[0].liste]).toEqual([null, null]);
  });
});

describe('R38 — le filtre de mairie (fixture « 6 communes », /?loyer=1200)', () => {
  it('AC-4 (calcul) aucune pastille cochée (absent ou vide) : la liste de départ, Rhinval (sans résultat) comprise', () => {
    const depart = [['Terrebasse', 65], ['Rhinval', 52], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]];
    expect(ev().classement).toEqual(depart);
    expect(ev([]).classement).toEqual(depart);
    expect(ev().by('F').raisons).toEqual([]);
  });

  it('AC-2 (calcul) « Droite » : Portmer 46 seule ; Grandeville « Mairie : gauche, … », Terrebasse « Mairie : sans étiquette, … »', () => {
    const v = ev(['droite']);
    expect(v.classement).toEqual([['Portmer', 46]]);
    expect(textes('B', v)).toEqual(['Mairie : gauche, hors des mairies choisies']);
    expect(textes('D', v)).toEqual(['Mairie : sans étiquette, hors des mairies choisies']);
    expect(textes('E', v)).toEqual(['Mairie : extrême droite, hors des mairies choisies']);
    expect(textes('F', v)).toEqual(['Mairie : aucun résultat en 2026, hors des mairies choisies']);
  });

  it('AC-2 (calcul) « Centre » seul : aucune commune ne passe', () => {
    const v = ev(['centre']);
    expect(v.classement).toEqual([]);
    expect(v.res.actif).toBe(true);
    expect(IDS.filter((id) => v.by(id).passe)).toEqual([]);
  });

  it('AC-3 (calcul) « Gauche » : Grandeville 31 ; avec « Sans étiquette » : Terrebasse 65, Grandeville 31 ; Rhinval sans résultat et Portmer droite écartées', () => {
    expect(ev(['gauche']).classement).toEqual([['Grandeville', 31]]);
    const v = ev(['gauche', 'sans-etiquette']);
    expect(v.classement).toEqual([['Terrebasse', 65], ['Grandeville', 31]]);
    expect(textes('F', v)).toEqual(['Mairie : aucun résultat en 2026, hors des mairies choisies']);
    expect(textes('A', v)).toEqual(['Mairie : droite, hors des mairies choisies']);
  });

  it('chaque bloc seul : divers aucune (Montcher dépasse le prix, sans raison de mairie), extrême droite Quaibleu 9', () => {
    const divers = ev(['divers']);
    expect(divers.classement).toEqual([]);
    expect(divers.by('C').raisons.map((r) => r.critere)).toEqual(['loyer']);
    expect(ev(['extreme-droite']).classement).toEqual([['Quaibleu', 9]]);
  });

  it('« Sans étiquette » seule : Terrebasse 65 ; pas Rhinval, sans résultat (D5)', () => {
    const v = ev(['sans-etiquette']);
    expect(v.classement).toEqual([['Terrebasse', 65]]);
    expect(v.by('F').passe).toBe(false);
  });

  it('le filtre ne note pas : les 6 cochées donnent les scores de départ, sauf Rhinval écartée', () => {
    expect(ev([...ORDRE_BORDS]).classement).toEqual([['Terrebasse', 65], ['Portmer', 46], ['Grandeville', 31], ['Quaibleu', 9]]);
  });

  it('AC-6 (calcul) prix sur Sans limite, « Extrême droite » : page sans plafond ; Quaibleu passe sans score ; Portmer « Mairie : droite, … »', () => {
    const v = ev(['extreme-droite'], { loyer: null });
    expect(v.res.actif).toBe(false);
    expect(v.classement).toEqual([]);
    expect([v.by('E').passe, v.by('E').score, v.by('E').sansNote]).toEqual([true, null, false]);
    expect((['A', 'B', 'C', 'D', 'F'] as const).map((id) => v.by(id).passe)).toEqual([false, false, false, false, false]);
    expect(textes('A', v)).toEqual(['Mairie : droite, hors des mairies choisies']);
  });

  it('H113 : raisons dans l’ordre prix, mer, montagne, taille, type, mairie, proches', () => {
    const proche = { nom: 'Nantesville (44)', plafond: 15, temps: new Uint16Array(six.length).fill(180) };
    const res = evaluer(six, { loyer: 1000, mer: 15, montagne: 10, tailles: ['petite-commune'], types: ['campagne-isolee'], mairies: ['droite'] }, [proche]);
    expect(res.parCode.get(code.C)!.raisons.map((r) => r.critere)).toEqual(['loyer', 'mer', 'montagne', 'taille', 'type', 'bord', 'proche']);
  });

  it('AC-7 (calcul) types « Ville et périphérie », « Bourg et village » et mairies « Droite », « Sans étiquette » : Terrebasse 65, Portmer 46 ; Grandeville : type puis mairie', () => {
    const v = ev(['droite', 'sans-etiquette'], { types: ['ville-et-peripherie', 'bourg-et-village'] });
    expect(v.classement).toEqual([['Terrebasse', 65], ['Portmer', 46]]);
    expect(textes('B', v)).toEqual(['Environnement : ville dense, hors des types choisis', 'Mairie : gauche, hors des mairies choisies']);
  });
});

describe('R41 — `mairie` dans l’adresse', () => {
  it('AC-7 /?mairie=sans-etiquette,droite,droite,rouge&env=… → Droite et Sans étiquette ; /?loyer=1200&env=ville-et-peripherie,bourg-et-village&mairie=droite,sans-etiquette', () => {
    const r = lireAdresse('?mairie=sans-etiquette,droite,droite,rouge&env=ville-et-peripherie,bourg-et-village');
    expect(r.mairies).toEqual(['droite', 'sans-etiquette']);
    expect(ecrireAdresse(r)).toBe('/?loyer=1200&env=ville-et-peripherie,bourg-et-village&mairie=droite,sans-etiquette');
  });

  it('une adresse sans `mairie` (ou sans nom connu) ne renvoie pas le champ ; aucune pastille cochée → `mairie` absente', () => {
    expect('mairies' in lireAdresse('?loyer=1200')).toBe(false);
    expect('mairies' in lireAdresse('?loyer=1200&mairie=rouge,')).toBe(false);
    expect(lireAdresse('?loyer=1200')).toEqual({ loyer: 1200, mer: null, tailles: [] });
    expect(ecrireAdresse({ loyer: 1200, mer: null, tailles: [], mairies: [] })).toBe('/?loyer=1200');
  });

  it('noms de H108, dans l’ordre de R38 ; `mairie` après `env`, avant `bien`, `unite`, `surface`', () => {
    expect(ORDRE_BORDS).toEqual(['gauche', 'divers', 'centre', 'droite', 'extreme-droite', 'sans-etiquette']);
    const r = lireAdresse('?achat=5000&bien=maison&unite=total&surface=80&mer-min=60&montagne=30&taille=petite-ville&env=ville-dense&mairie=sans-etiquette,extreme-droite,centre,divers,gauche,droite');
    expect(r.mairies).toEqual(ORDRE_BORDS);
    expect(ecrireAdresse(r, { mode: 'acheter', bien: 'maison', unite: 'total', surface: 80 })).toMatch(
      /^\/\?achat=\d+&mer-min=60&montagne=30&taille=petite-ville&env=ville-dense&mairie=gauche,divers,centre,droite,extreme-droite,sans-etiquette&bien=maison&unite=total&surface=80$/,
    );
  });

  it('H117 amendée (D2, 2026-10-19) : `extreme-gauche` est un nom inconnu, ignoré ; /?mairie=extreme-gauche → /?loyer=1200', () => {
    expect('mairies' in lireAdresse('?mairie=extreme-gauche')).toBe(false);
    expect(ecrireAdresse(lireAdresse('?mairie=extreme-gauche'))).toBe('/?loyer=1200');
    expect(lireAdresse('?loyer=1200&mairie=extreme-gauche,droite').mairies).toEqual(['droite']);
  });
});

describe('R38 — textes des raisons', () => {
  it('le bloc en minuscules ; sans étiquette ; aucun résultat en 2026', () => {
    expect(raisonTexte({ critere: 'bord', bord: 'droite' })).toBe('Mairie : droite, hors des mairies choisies');
    expect(raisonTexte({ critere: 'bord', bord: 'gauche' })).toBe('Mairie : gauche, hors des mairies choisies');
    expect(raisonTexte({ critere: 'bord', bord: 'centre' })).toBe('Mairie : centre, hors des mairies choisies');
    expect(raisonTexte({ critere: 'bord', bord: 'sans-etiquette' })).toBe('Mairie : sans étiquette, hors des mairies choisies');
    expect(raisonTexte({ critere: 'bord', bord: null })).toBe('Mairie : aucun résultat en 2026, hors des mairies choisies');
  });
});

describe('H110 — résumé de « Vie locale » repliée', () => {
  it('« Peu importe » sans pastille cochée (champ absent ou vide) ; sinon « 1 choix », « 2 choix », avec espace insécable', () => {
    expect(resumeVieLocale({ loyer: 1200, mer: null, tailles: [] })).toBe('Peu importe');
    expect(resumeVieLocale({ loyer: 1200, mer: null, tailles: [], mairies: [] })).toBe('Peu importe');
    expect(resumeVieLocale({ loyer: 1200, mer: null, tailles: [], mairies: ['droite'] })).toBe('1\u00a0choix');
    expect(resumeVieLocale({ loyer: 1200, mer: null, tailles: [], mairies: ['gauche', 'sans-etiquette'] })).toBe('2\u00a0choix');
  });
});

// Spec vie-locale, H213 (étend H110) : le résumé compte aussi les lignes de vie locale qui filtrent.
describe('H213 — résumé de « Vie locale » repliée, avec les six lignes de la vie locale', () => {
  const depart = { loyer: 1200, mer: null, tailles: [] };
  it('H213 : « Diversifiée » + Gauche + Sans étiquette = « 3 choix » ; une ligne seule = « 1 choix » ; calcul d’AC-9 : Gauche et trois lignes = « 4 choix »', () => {
    expect(resumeVieLocale({ ...depart, mairies: ['gauche', 'sans-etiquette'], vie: { commerces: 75 } })).toBe('3\u00a0choix');
    expect(resumeVieLocale({ ...depart, vie: { commerces: 75 } })).toBe('1\u00a0choix');
    expect(resumeVieLocale({ ...depart, mairies: ['gauche'], vie: { commerces: 60, restaurants: 10, age: 50 } })).toBe('4\u00a0choix');
    expect(resumeVieLocale({ ...depart, vie: { commerces: 30, restaurants: 1, services: 30, culture: 30, soins: 30, age: 38 } })).toBe('6\u00a0choix');
  });

  it('H213 : « Peu importe » si rien ne filtre (champ `vie` absent ou vide, niveau hors de R70) ; la dernière ligne décochée avec un bloc de mairie coché : « 1 choix »', () => {
    expect(resumeVieLocale({ ...depart, vie: {} })).toBe('Peu importe');
    expect(resumeVieLocale({ ...depart, mairies: [], vie: {} })).toBe('Peu importe');
    expect(resumeVieLocale({ ...depart, vie: { commerces: 50 } })).toBe('Peu importe');
    expect(resumeVieLocale({ ...depart, mairies: ['droite'], vie: {} })).toBe('1\u00a0choix');
  });
});

// Tâche 3 : la ligne « Mairie » de la fiche (R40, H114, D8). Les tests comparent le texte avec des espaces ordinaires
// (`sp`) ; l'espace insécable de « 3 500 » est vérifiée à part (H3 de loyer-mer).
const sp = (t: string) => t.replace(/\u00a0/g, ' ');

describe('R40 — ligne « Mairie » de la fiche', () => {
  it('AC-5 (calcul) les 6 communes de la fixture', () => {
    expect(IDS.map((id) => sp(mairieFiche(commune(id))))).toEqual([
      'Mairie : Droite (Divers droite) · « Portmer Avance »',
      'Mairie : Gauche (Union de la gauche) · « Grandeville en commun »',
      'Mairie : Divers · « Montcher demain »',
      'Mairie : sans étiquette (moins de 3 500 habitants) · « Vivre à Terrebasse »',
      "Mairie : Extrême droite (Rassemblement national) · « Quaibleu d'abord »",
      'Mairie : aucun résultat en 2026',
    ]);
  });

  it('D8 : « 3 500 habitants » avec des espaces insécables ; texte fixe, quelle que soit la population', () => {
    const t = mairieFiche({ bord: 'sans-etiquette', nuance: null, liste: 'Vivre à Terrebasse' });
    expect(t).toContain('moins de 3\u00a0500\u00a0habitants'); // comme « 260 000 habitants » de typeTexte
    expect(sp(mairieFiche({ bord: 'sans-etiquette', nuance: null, liste: 'X' }))).toBe('Mairie : sans étiquette (moins de 3 500 habitants) · « X »');
  });

  it('étiquettes de la circulaire écrites comme le bloc : pas de parenthèse (Divers, Extrême droite) ; LEXG, rangée en Gauche (D2 amendée), garde son étiquette', () => {
    expect(sp(mairieFiche({ bord: 'gauche', nuance: 'Extrême gauche', liste: 'L' }))).toBe('Mairie : Gauche (Extrême gauche) · « L »');
    expect(sp(mairieFiche({ bord: 'extreme-droite', nuance: 'Extrême droite', liste: 'L' }))).toBe('Mairie : Extrême droite · « L »');
    expect(sp(mairieFiche({ bord: 'centre', nuance: 'Union du centre', liste: 'Faire Gagner Bordeaux' }))).toBe('Mairie : Centre (Union du centre) · « Faire Gagner Bordeaux »');
    expect(sp(mairieFiche({ bord: 'extreme-droite', nuance: 'Union de l’extrême droite', liste: 'L' }))).toBe('Mairie : Extrême droite (Union de l’extrême droite) · « L »');
  });

  it('H114 : le nom de la liste tel que publié, en entier, casse comprise', () => {
    const paris = "Paris est à vous! avec Emmanuel Grégoire L'union de la gauche et des écologistes";
    expect(sp(mairieFiche({ bord: 'gauche', nuance: 'Union de la gauche', liste: paris }))).toBe(`Mairie : Gauche (Union de la gauche) · « ${paris} »`);
    expect(sp(mairieFiche({ bord: 'extreme-droite', nuance: 'Union de l’extrême droite', liste: 'LE MEILLEUR EST A VENIR AVEC ERIC CIOTTI' }))).toBe(
      'Mairie : Extrême droite (Union de l’extrême droite) · « LE MEILLEUR EST A VENIR AVEC ERIC CIOTTI »',
    );
  });

  it('D2 amendée (Vincent, 2026-10-19) : avec la vraie table des nuances, une mairie LFI (Roubaix, 59512) a le bord gauche ; fiche « Mairie : Gauche (La France insoumise) · « FIERS DE ROUBAIX » »', () => {
    const roubaix = joindreBords([{ ...six[0], code: '59512', nom: 'Roubaix', dep: '59' }], { champs: ['code', 'nuance', 'liste'], communes: [['59512', 'LFI', 'FIERS DE ROUBAIX']] }, vraiesNuances as NuancesJson)[0];
    expect([roubaix.bord, roubaix.nuance, roubaix.liste]).toEqual(['gauche', 'La France insoumise', 'FIERS DE ROUBAIX']);
    expect(sp(mairieFiche(roubaix))).toBe('Mairie : Gauche (La France insoumise) · « FIERS DE ROUBAIX »');
    expect(evaluer([roubaix], { loyer: null, mer: null, tailles: [], mairies: ['gauche'] }).parCode.get('59512')!.passe).toBe(true);
  });

  it('sans résultat : champ absent ou null, sans nom de liste', () => {
    expect(mairieFiche({})).toBe('Mairie : aucun résultat en 2026');
    expect(mairieFiche({ bord: null, nuance: null, liste: null })).toBe('Mairie : aucun résultat en 2026');
  });
});
