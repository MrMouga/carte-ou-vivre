// Spec vie-locale : lecture et écriture de `public/data/vie-locale.json` (plan, « Le fichier de la vie locale »).
// Le fichier est un objet aux clés, dans cet ordre : `codes` (les codes INSEE, dans l'ordre de communes.json) ; `commerces`,
// `restaurants`, `services`, `culture`, `soins` (un tableau par réglage, un entier ou `null` par commune, dans l'ordre de
// `codes`) ; `age` (l'âge moyen en dixièmes d'année, entier : 453 pour 45,3 ans) ; `age_france` (l'âge moyen des Français,
// en dixièmes : 420). `null` = pas de chiffre. Les valeurs sont déjà calculées et arrondies par scripts/data/vie_locale.py
// (R65 à R67, H215) : la page les lit, les affiche et les compare telles quelles, sans rien recalculer ni arrondir ;
// l'âge se compare en dixièmes.

/** Les six réglages, dans l'ordre de l'adresse (R70) : ce sont aussi les clés du fichier. */
export const CLES_VIE = ['commerces', 'restaurants', 'services', 'culture', 'soins', 'age'] as const;
export type CleVie = (typeof CLES_VIE)[number];

export type VieLocaleJson = { codes: string[]; age_france: number } & Record<CleVie, (number | null)[]>;

/** Les six valeurs servies d'une commune : notes sur 100, nombre de restaurants, âge en dixièmes d'année ; null : pas de chiffre. */
export type ValeursVie = Record<CleVie, number | null>;

export type VieLocale = {
  /** Code INSEE → ses six valeurs. Une commune absente n'a aucun chiffre. */
  valeurs: Map<string, ValeursVie>;
  /** Âge moyen des Français, en dixièmes d'année (H218). */
  ageFrance: number;
};

const estEntier = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/**
 * Lit `vie-locale.json`, joint par code INSEE. Une clé absente, un tableau de la mauvaise longueur ou une valeur qui n'est
 * ni un entier positif ni `null` est une erreur. Les codes ne sont pas comparés à ceux de communes.json.
 */
export function lireVieLocale(json: VieLocaleJson): VieLocale {
  if (!Array.isArray(json.codes)) throw new Error('vie-locale.json : « codes » absent');
  if (!estEntier(json.age_france)) throw new Error('vie-locale.json : « age_france » n\'est pas un entier de dixièmes');
  const n = json.codes.length;
  const colonnes = CLES_VIE.map((cle) => {
    const colonne = json[cle];
    if (!Array.isArray(colonne) || colonne.length !== n) throw new Error(`vie-locale.json : « ${cle} » n'a pas ${n} valeurs`);
    return colonne;
  });
  const valeurs = new Map<string, ValeursVie>();
  json.codes.forEach((code, i) => {
    const ligne = {} as ValeursVie;
    CLES_VIE.forEach((cle, k) => {
      const v = colonnes[k][i];
      if (v !== null && !estEntier(v)) throw new Error(`vie-locale.json : « ${cle} » vaut ${v} (commune ${code}), ni entier ni null`);
      ligne[cle] = v;
    });
    valeurs.set(code, ligne);
  });
  return { valeurs, ageFrance: json.age_france };
}

/**
 * Les six valeurs d'une commune telles qu'une fixture les écrit (acceptance.json, `vie_locale`) : notes et nombre de
 * restaurants entiers, **âge en années** à une décimale (43,4) ; null : pas de chiffre.
 */
export type ValeursVieFixture = Record<CleVie, number | null>;

/** Années → dixièmes entiers, arrondis (jamais tronqués : 37,9 × 10 vaut 378,99999999999994 en virgule flottante). */
const enDixiemes = (annees: number) => Math.round(annees * 10);

/**
 * Écrit `vie-locale.json` pour les fixtures des tests, dans l'ordre des lignes : une ligne sans `valeurs` n'a aucun
 * chiffre ; les âges (celui de chaque commune, celui des Français) sont donnés en années et écrits en dixièmes.
 */
export function ecrireVieLocale(lignes: { code: string; valeurs?: ValeursVieFixture }[], ageFrance = 42): VieLocaleJson {
  const valeur = (cle: CleVie, { code, valeurs }: { code: string; valeurs?: ValeursVieFixture }) => {
    const v = valeurs?.[cle] ?? null;
    if (v === null) return null;
    if (cle === 'age') return enDixiemes(v);
    if (!estEntier(v)) throw new Error(`vie-locale.json : « ${cle} » vaut ${v} (commune ${code}), pas un entier`);
    return v;
  };
  const colonnes = Object.fromEntries(CLES_VIE.map((cle) => [cle, lignes.map((l) => valeur(cle, l))])) as Record<CleVie, (number | null)[]>;
  return { codes: lignes.map((l) => l.code), ...colonnes, age_france: enDixiemes(ageFrance) };
}
