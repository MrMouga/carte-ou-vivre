import { describe, expect, it } from 'vitest';
import { lireAdresse, lirePrix, ecrireAdresse } from './url';

describe('R7, H7 — réglages dans l’adresse', () => {
  it('AC-11 /?loyer=800&mer-min=60 → 800 €, 1 h, peu importe', () => {
    expect(lireAdresse('?loyer=800&mer-min=60')).toEqual({ loyer: 800, mer: 60, tailles: [] });
  });

  it('AC-12 valeurs invalides → valeurs de départ de ces réglages seulement ; adresse réécrite /?loyer=1200', () => {
    const r = lireAdresse('?loyer=abc&mer=aucun&taille=village');
    expect(r).toEqual({ loyer: 1200, mer: null, tailles: [] });
    expect(ecrireAdresse(r)).toBe('/?loyer=1200');
  });

  it('AC-14 /?taille=petite-ville,ville-moyenne → deux tailles ; adresse /?loyer=1200&taille=petite-ville,ville-moyenne', () => {
    const r = lireAdresse('?taille=petite-ville,ville-moyenne');
    expect(r).toEqual({ loyer: 1200, mer: null, tailles: ['petite-ville', 'ville-moyenne'] });
    expect(ecrireAdresse(r)).toBe('/?loyer=1200&taille=petite-ville,ville-moyenne');
  });

  it('H7 : loyer hors plage ou hors pas = invalide (loyer=1234, loyer=250, 1200.0)', () => {
    for (const q of ['loyer=1234', 'loyer=250', 'loyer=2050', 'loyer=1200.0', 'loyer=']) expect(lireAdresse(`?${q}`).loyer).toBe(1200);
    expect(lireAdresse('?loyer=aucun').loyer).toBeNull();
  });

  it('tailles : noms inconnus ignorés, ordre de D11, doublons retirés', () => {
    expect(lireAdresse('?taille=grande-ville,village,petite-commune,grande-ville').tailles).toEqual(['petite-commune', 'grande-ville']);
    expect(ecrireAdresse({ loyer: null, mer: null, tailles: ['grande-ville', 'petite-commune'] })).toBe('/?loyer=aucun&taille=petite-commune,grande-ville');
  });

  it('R32 : adresse vide → prix de départ, cadre de vie sur Peu importe ; /?loyer=1200', () => {
    expect(lireAdresse('')).toEqual({ loyer: 1200, mer: null, tailles: [] });
    expect(ecrireAdresse(lireAdresse(''))).toBe('/?loyer=1200');
  });
});

// Spec cadre-de-vie, R31, révisée par recherche-et-mer (R60, D9, H193) : la mer en quatre choix de minutes, `mer-min` ;
// toute autre valeur = Peu importe ; `mer-min` absente quand Peu importe ; l'ancien `mer` (en km) est ignoré et disparaît.
describe('R31, R60 — la mer dans l’adresse (specs cadre-de-vie et recherche-et-mer)', () => {
  const merMin = (v: string) => lireAdresse(`?loyer=1200&mer-min=${v}`).mer;
  const mer = (v: string) => lireAdresse(`?loyer=1200&mer=${v}`).mer;

  it('AC-9 (adresse) : /?loyer=1200&mer-min=90 → 1 h 30, adresse inchangée ; /?loyer=1200&mer-min=30 → 30 min, adresse inchangée', () => {
    expect(merMin('90')).toBe(90);
    expect(ecrireAdresse(lireAdresse('?loyer=1200&mer-min=90'))).toBe('/?loyer=1200&mer-min=90');
    expect(merMin('30')).toBe(30);
    expect(ecrireAdresse(lireAdresse('?loyer=1200&mer-min=30'))).toBe('/?loyer=1200&mer-min=30');
  });

  it('les quatre choix se lisent tels quels : 15, 30, 60, 90 ; aucun = Peu importe', () => {
    expect(['15', '30', '60', '90'].map(merMin)).toEqual([15, 30, 60, 90]);
    expect(merMin('aucun')).toBeNull();
    expect(lireAdresse('?loyer=1200').mer).toBeNull();
  });

  it('ancien lien (D9) : toute valeur de `mer` (5, 15, 30, 35, 50, 55, 60, 95, 100, 105, 200) = Peu importe, et `mer` disparaît de l’adresse', () => {
    for (const v of ['5', '15', '30', '35', '50', '55', '60', '95', '100', '105', '200']) {
      expect(mer(v)).toBeNull();
      expect(ecrireAdresse(lireAdresse(`?loyer=1200&mer=${v}`))).toBe('/?loyer=1200');
    }
  });

  it('toute autre valeur de `mer-min` = Peu importe (R60) : 50, 0, 23, abc, 60.0, 100, -15, vide', () => {
    for (const v of ['50', '0', '23', 'abc', '60.0', '100', '-15', '']) expect(merMin(v)).toBeNull();
    for (const v of ['23', '0', 'abc', '205', '-5', '50.0', '']) expect(mer(v)).toBeNull();
  });

  it('Peu importe n’est pas écrite ; un temps l’est, `mer-min`, après le plafond du prix (H193)', () => {
    expect(ecrireAdresse({ loyer: 1200, mer: null, tailles: [] })).toBe('/?loyer=1200');
    expect(ecrireAdresse({ loyer: 1200, mer: 60, tailles: ['petite-ville'] })).toBe('/?loyer=1200&mer-min=60&taille=petite-ville');
    expect(ecrireAdresse(lireAdresse('?loyer=1200&mer=200'))).toBe('/?loyer=1200');
  });

  it('recherche-et-mer AC-10 (adresse) : /?loyer=1200&mer=30&mer-min=15 → 15 min, /?loyer=1200&mer-min=15', () => {
    expect(lireAdresse('?loyer=1200&mer=30&mer-min=15').mer).toBe(15);
    expect(ecrireAdresse(lireAdresse('?loyer=1200&mer=30&mer-min=15'))).toBe('/?loyer=1200&mer-min=15');
  });
});

describe('R26, H66 — le réglage du prix dans l’adresse (spec immobilier)', () => {
  const allerRetour = (search: string) => ecrireAdresse(lireAdresse(search), lirePrix(search));

  it('AC-10 (adresse) : /?achat=300000&mer=aucun&bien=maison&unite=total&surface=100 → /?achat=300000&bien=maison&unite=total&surface=100', () => {
    const search = '?achat=300000&mer=aucun&bien=maison&unite=total&surface=100';
    expect(lirePrix(search)).toEqual({ mode: 'acheter', bien: 'maison', unite: 'total', surface: 100 });
    expect(lireAdresse(search)).toEqual({ loyer: 300000, mer: null, tailles: [] });
    expect(allerRetour(search)).toBe('/?achat=300000&bien=maison&unite=total&surface=100');
  });

  it('AC-11 (adresse) : /?achat=abc&unite=litre&bien=villa&surface=0 → Appartement, Acheter, Au m², 5 000 €/m² ; /?achat=5000', () => {
    const search = '?achat=abc&unite=litre&bien=villa&surface=0';
    expect(lirePrix(search)).toEqual({ mode: 'acheter', bien: 'appartement', unite: 'm2', surface: 52 });
    expect(lireAdresse(search).loyer).toBe(5000);
    expect(allerRetour(search)).toBe('/?achat=5000');
  });

  it('H66 : `loyer` et `achat` ensemble → Louer, `achat` retiré, même si `loyer` est invalide (1 200 €)', () => {
    expect(allerRetour('?achat=5000&loyer=900')).toBe('/?loyer=900');
    expect(lirePrix('?achat=5000&loyer=abc').mode).toBe('louer');
    expect(allerRetour('?achat=5000&loyer=abc')).toBe('/?loyer=1200');
  });

  it('surface selon le bien : 52 m² au départ, 92 m² en Maison ; écrite seulement si elle en diffère, dans toutes les unités', () => {
    expect(lirePrix('?bien=maison').surface).toBe(92);
    expect(allerRetour('?loyer=1200&bien=maison')).toBe('/?loyer=1200&bien=maison');
    expect(allerRetour('?loyer=1200&bien=maison&surface=52')).toBe('/?loyer=1200&bien=maison&surface=52');
    expect(allerRetour('?loyer=1200&surface=92')).toBe('/?loyer=1200&surface=92');
    expect(allerRetour('?achat=5000&surface=70')).toBe('/?achat=5000&surface=70');
    for (const v of ['9', '301', '72.5', '', 'abc']) expect(lirePrix(`?surface=${v}`).surface).toBe(52);
  });

  it('unité : Total au départ en Louer, Au m² en Acheter ; écrite seulement si elle en diffère', () => {
    expect(allerRetour('?loyer=1200&unite=total')).toBe('/?loyer=1200');
    expect(allerRetour('?achat=5000&unite=m2')).toBe('/?achat=5000');
    expect(allerRetour('?loyer=23&unite=m2')).toBe('/?loyer=23&unite=m2');
  });

  it('ordre : plafond du prix, mer, taille, bien, unite, surface', () => {
    expect(allerRetour('?surface=70&unite=m2&bien=maison&taille=petite-ville&mer-min=15&loyer=20')).toBe(
      '/?loyer=20&mer-min=15&taille=petite-ville&bien=maison&unite=m2&surface=70',
    );
  });

  it('H57 : plafond hors plage ou hors cran → plafond de départ du réglage (5 000 €/m² × la surface en Acheter · Total)', () => {
    expect(lireAdresse('?achat=255000&unite=total').loyer).toBe(260000);
    expect(lireAdresse('?achat=255000&unite=total&surface=70').loyer).toBe(350000);
    expect(lireAdresse('?achat=5050').loyer).toBe(5000);
    expect(lireAdresse('?achat=12100').loyer).toBe(5000);
    expect(lireAdresse('?loyer=41&unite=m2').loyer).toBe(23);
    expect(lireAdresse('?achat=500').loyer).toBe(500);
    expect(lireAdresse('?achat=aucun').loyer).toBeNull();
    expect(allerRetour('?achat=aucun')).toBe('/?achat=aucun');
  });

  it('une adresse de la tranche 1 s’ouvre à l’identique (D1)', () => {
    expect(lirePrix('?loyer=800&mer-min=60')).toEqual({ mode: 'louer', bien: 'appartement', unite: 'total', surface: 52 });
    expect(allerRetour('?loyer=800&mer-min=60&taille=petite-ville')).toBe('/?loyer=800&mer-min=60&taille=petite-ville');
  });
});

describe('Spec immobilier, tâche 3 — surface de départ selon le bien (D2, R26)', () => {
  it('surface de départ lue selon le bien : /?bien=maison → 92 m² ; /?bien=maison&surface=52 → 52 m²', () => {
    expect(lirePrix('?bien=maison')).toEqual({ mode: 'louer', bien: 'maison', unite: 'total', surface: 92 });
    expect(lirePrix('?bien=maison&surface=52')).toEqual({ mode: 'louer', bien: 'maison', unite: 'total', surface: 52 });
    expect(lirePrix('?achat=5000&bien=maison').surface).toBe(92);
    expect(lirePrix('?bien=maison&surface=0').surface).toBe(92); // invalide → départ du bien (H58)
  });
});

// Spec cadre-de-vie, R31 : `montagne` vaut 10, 30, 50 ou 100 ; toute autre valeur (dont 0) = Peu importe, non écrite ;
// ordre : plafond du prix, `mer-min` (H193 de recherche-et-mer), `montagne`, `taille`, `bien`, `unite`, `surface`.
describe('R31 — la montagne dans l’adresse (spec cadre-de-vie)', () => {
  const montagne = (v: string) => lireAdresse(`?loyer=1200&montagne=${v}`).montagne ?? null;

  it('AC-3 (adresse) : montagne 10 km depuis / → /?loyer=1200&montagne=10', () => {
    expect(ecrireAdresse({ ...lireAdresse(''), montagne: 10 })).toBe('/?loyer=1200&montagne=10');
  });

  it('les quatre distances se lisent telles quelles : 10, 30, 50, 100', () => {
    expect(['10', '30', '50', '100'].map(montagne)).toEqual([10, 30, 50, 100]);
    expect(ecrireAdresse(lireAdresse('?loyer=1200&mer-min=90&montagne=50'))).toBe('/?loyer=1200&mer-min=90&montagne=50');
  });

  it('montagne=0, montagne=abc et toute autre valeur = Peu importe, et l’adresse ne l’écrit pas', () => {
    for (const v of ['0', 'abc', '5', '25', '60', '200', 'aucun', '-10', '50.0', '']) expect(montagne(v)).toBeNull();
    expect(lireAdresse('?loyer=1200').montagne ?? null).toBeNull();
    expect(ecrireAdresse(lireAdresse('?loyer=1200&montagne=0'))).toBe('/?loyer=1200');
    expect(ecrireAdresse(lireAdresse('?loyer=1200&montagne=abc'))).toBe('/?loyer=1200');
  });

  it('ordre : prix, mer, montagne, taille, bien, unite, surface', () => {
    const q = '?achat=300000&surface=100&unite=total&bien=maison&taille=petite-ville&montagne=30&mer-min=60';
    expect(ecrireAdresse(lireAdresse(q), lirePrix(q))).toBe('/?achat=300000&mer-min=60&montagne=30&taille=petite-ville&bien=maison&unite=total&surface=100');
  });
});

// Spec cadre-de-vie, R31 : `env` liste les types cochés (noms de H71) ; comme `taille`, un nom inconnu est ignoré et la
// liste réécrite dans l'ordre de R27, sans doublon ; absente quand aucun type n'est coché ; après `taille`, avant `bien`.
describe('R31 — le type d’environnement dans l’adresse (spec cadre-de-vie)', () => {
  it('AC-5 (adresse) : « Ville dense » depuis / → /?loyer=1200&env=ville-dense ; puis « Bourg et village » → env=ville-dense,bourg-et-village', () => {
    expect(ecrireAdresse({ ...lireAdresse(''), types: ['ville-dense'] })).toBe('/?loyer=1200&env=ville-dense');
    expect(ecrireAdresse({ ...lireAdresse(''), types: ['bourg-et-village', 'ville-dense'] })).toBe('/?loyer=1200&env=ville-dense,bourg-et-village');
  });

  it('AC-8 (adresse) : /?mer=200&montagne=0&taille=petite-commune&env=bourg-et-village,village → /?loyer=1200&taille=petite-commune&env=bourg-et-village', () => {
    const r = lireAdresse('?mer=200&montagne=0&taille=petite-commune&env=bourg-et-village,village');
    expect(r.mer).toBeNull();
    expect(r.montagne ?? null).toBeNull();
    expect(r.tailles).toEqual(['petite-commune']);
    expect(r.types).toEqual(['bourg-et-village']);
    expect(ecrireAdresse(r)).toBe('/?loyer=1200&taille=petite-commune&env=bourg-et-village');
  });

  it('noms inconnus ignorés, ordre de R27, doublons retirés : env=campagne-isolee,village,ville-dense,campagne-isolee → env=ville-dense,campagne-isolee', () => {
    const r = lireAdresse('?loyer=1200&env=campagne-isolee,village,ville-dense,campagne-isolee');
    expect(r.types).toEqual(['ville-dense', 'campagne-isolee']);
    expect(ecrireAdresse(r)).toBe('/?loyer=1200&env=ville-dense,campagne-isolee');
  });

  it('aucun type (absent, vide ou seulement des noms inconnus) = Peu importe, et l’adresse ne l’écrit pas', () => {
    for (const q of ['?loyer=1200', '?loyer=1200&env=', '?loyer=1200&env=village,urbain']) {
      expect(lireAdresse(q).types ?? []).toEqual([]);
      expect(ecrireAdresse(lireAdresse(q))).toBe('/?loyer=1200');
    }
  });

  it('ordre : prix, mer, montagne, taille, env, bien, unite, surface', () => {
    const q = '?achat=300000&surface=100&env=campagne-isolee&unite=total&bien=maison&taille=petite-ville&montagne=30&mer-min=60';
    expect(ecrireAdresse(lireAdresse(q), lirePrix(q))).toBe(
      '/?achat=300000&mer-min=60&montagne=30&taille=petite-ville&env=campagne-isolee&bien=maison&unite=total&surface=100',
    );
  });
});

// Spec vie-locale, R70 (H223) : `vie` liste les lignes cochées, `<nom>:<niveau>`, dans l'ordre fixe commerces, restaurants,
// services, culture, soins, age ; une entrée au nom ou au niveau inconnu est retirée ; pour un même nom, seule la première
// entrée valide est gardée ; `vie` n'est écrite que s'il reste une entrée ; elle vient entre `mairie` et `metier`.
// Les trois adresses sont celles d'AC-16 (le critère lui-même porte sur la page : tâche 4).
describe('R70 — la vie locale dans l’adresse (spec vie-locale)', () => {
  /** Ouvre une adresse et rend celle que la page réécrit (R70 : « réécrite à l'ouverture avec les réglages effectifs »). */
  const reecrite = (adresse: string) => {
    const search = adresse.slice(1);
    return ecrireAdresse(lireAdresse(search), lirePrix(search));
  };

  it('R70 — première adresse d’AC-16 : /?loyer=1200&vie=age:42,age:50,commerces:50,bars:3 → /?loyer=1200&vie=age:42 (double, niveau inconnu et nom inconnu retirés)', () => {
    const a = '/?loyer=1200&vie=age:42,age:50,commerces:50,bars:3';
    expect(reecrite(a)).toBe('/?loyer=1200&vie=age:42');
    expect(lireAdresse(a.slice(1))).toEqual({ loyer: 1200, mer: null, tailles: [], vie: { age: 42 } });
  });

  it('R70 — deuxième adresse d’AC-16 : /?loyer=1200&metier=V1X80&vie=restaurants:3&mairie=gauche → /?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80 (`vie` entre `mairie` et `metier`)', () => {
    expect(reecrite('/?loyer=1200&metier=V1X80&vie=restaurants:3&mairie=gauche')).toBe('/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80');
  });

  it('R70 — troisième adresse d’AC-16 : /?loyer=1200&vie=soins:10 → /?loyer=1200, sans le champ `vie`', () => {
    expect(reecrite('/?loyer=1200&vie=soins:10')).toBe('/?loyer=1200');
    expect('vie' in lireAdresse('?loyer=1200&vie=soins:10')).toBe(false);
    expect(lireAdresse('?loyer=1200&vie=soins:10')).toEqual({ loyer: 1200, mer: null, tailles: [] });
  });

  it('R70 : ordre fixe commerces, restaurants, services, culture, soins, age, quel que soit l’ordre de l’adresse', () => {
    expect(reecrite('/?loyer=1200&vie=age:50,soins:75,culture:60,services:30,restaurants:10,commerces:75')).toBe(
      '/?loyer=1200&vie=commerces:75,restaurants:10,services:30,culture:60,soins:75,age:50',
    );
    expect(ecrireAdresse({ loyer: 1200, mer: null, tailles: [], vie: { age: 38, commerces: 30 } })).toBe('/?loyer=1200&vie=commerces:30,age:38');
  });

  it('R70 : niveaux valides — 30, 60, 75 pour commerces, services, culture, soins ; 1, 3, 10 pour restaurants ; 38, 42, 50 pour age ; tout autre est retiré', () => {
    for (const nom of ['commerces', 'services', 'culture', 'soins']) {
      for (const n of [30, 60, 75]) expect(reecrite(`/?loyer=1200&vie=${nom}:${n}`)).toBe(`/?loyer=1200&vie=${nom}:${n}`);
      for (const n of ['0', '1', '3', '10', '38', '42', '50', '100', '75.0', '075', '-30', 'abc', '']) expect(reecrite(`/?loyer=1200&vie=${nom}:${n}`)).toBe('/?loyer=1200');
    }
    for (const n of [1, 3, 10]) expect(reecrite(`/?loyer=1200&vie=restaurants:${n}`)).toBe(`/?loyer=1200&vie=restaurants:${n}`);
    for (const n of ['0', '2', '30', '60', '75', '42']) expect(reecrite(`/?loyer=1200&vie=restaurants:${n}`)).toBe('/?loyer=1200');
    for (const n of [38, 42, 50]) expect(reecrite(`/?loyer=1200&vie=age:${n}`)).toBe(`/?loyer=1200&vie=age:${n}`);
    for (const n of ['30', '40', '42.0', '420', '42ans']) expect(reecrite(`/?loyer=1200&vie=age:${n}`)).toBe('/?loyer=1200');
    // La virgule sépare les entrées : « age:42,0 » se lit « age:42 » puis « 0 », entrée sans nom connu, retirée.
    expect(reecrite('/?loyer=1200&vie=age:42,0')).toBe('/?loyer=1200&vie=age:42');
  });

  it('R70 : pour un même nom, la première entrée **valide** est gardée (une entrée invalide devant elle ne la retire pas) ; entrée sans niveau ou à trois morceaux retirée', () => {
    expect(reecrite('/?loyer=1200&vie=commerces:50,commerces:75,commerces:30')).toBe('/?loyer=1200&vie=commerces:75');
    expect(reecrite('/?loyer=1200&vie=commerces,restaurants:3:1,culture:60,')).toBe('/?loyer=1200&vie=culture:60');
    expect(reecrite('/?loyer=1200&vie=')).toBe('/?loyer=1200');
  });

  it('R70 : ordre des paramètres — plafond du prix, mer-min, montagne, taille, env, mairie, vie, metier, services, bien, unite, surface', () => {
    const q = '/?surface=100&unite=total&bien=maison&services=medecin:10&metier=V1X80:10&vie=culture:60&mairie=droite&env=ville-dense&taille=petite-ville&montagne=30&mer-min=60&achat=300000';
    expect(reecrite(q)).toBe(
      '/?achat=300000&mer-min=60&montagne=30&taille=petite-ville&env=ville-dense&mairie=droite&vie=culture:60&metier=V1X80:10&services=medecin:10&bien=maison&unite=total&surface=100',
    );
  });

  it('R70 : une adresse sans `vie` ne renvoie pas le champ (les réglages de départ restent ceux d’avant) ; un réglage vide n’écrit rien', () => {
    expect('vie' in lireAdresse('?loyer=1200')).toBe(false);
    expect('vie' in lireAdresse('?loyer=1200&vie=bars:3,commerces:50')).toBe(false);
    expect(ecrireAdresse({ loyer: 1200, mer: null, tailles: [], vie: {} })).toBe('/?loyer=1200');
  });
});
