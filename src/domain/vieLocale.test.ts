import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLES_VIE, ecrireVieLocale, lireVieLocale, type ValeursVieFixture, type VieLocaleJson } from './vieLocale';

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
