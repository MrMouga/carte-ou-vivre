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

// ——— Tâche 1 : le réglage et ses filtres effectifs (R70), le filtre et ses raisons (R68), les textes de la fiche (R69) ———
// Ce fichier a son espace insécable et sa mise en forme à lui, et n'importe rien de format.ts (qui, lui, importe ses
// libellés : pas d'import en rond).

/** État du fichier de la vie locale dans la page (R71) : chargé à part, comme celui des services. */
export type EtatVieLocale = { etat: 'chargement' } | { etat: 'erreur' } | { etat: 'pret'; vie: VieLocale };

const NBSP = String.fromCharCode(0xa0);
const ANS = `${NBSP}ans`;
const NIVEAUX_NOTE = [30, 60, 75] as const;
const PASTILLES_OFFRE = ['Limitée', 'Satisfaisante', 'Diversifiée'] as const;

/**
 * Les six lignes, dans l'ordre du panneau (R64), de l'adresse (R70) et des raisons (H222) : clé du fichier, nom dans
 * l'adresse (H223), libellé (R64), niveaux valides (R70) et libellé de la pastille de chaque niveau (H212 : « Bonne » pour
 * les soins ; « 38 ans » avec une espace insécable).
 */
export const LIGNES_VIE = [
  { cle: 'commerces', adresse: 'commerces', libelle: 'Commerces', niveaux: NIVEAUX_NOTE, pastilles: PASTILLES_OFFRE },
  { cle: 'restaurants', adresse: 'restaurants', libelle: 'Restaurants', niveaux: [1, 3, 10], pastilles: ['1', '3', '10'] },
  { cle: 'services', adresse: 'services', libelle: 'Services de proximité', niveaux: NIVEAUX_NOTE, pastilles: PASTILLES_OFFRE },
  { cle: 'culture', adresse: 'culture', libelle: 'Culture', niveaux: NIVEAUX_NOTE, pastilles: PASTILLES_OFFRE },
  { cle: 'soins', adresse: 'soins', libelle: 'Soins', niveaux: NIVEAUX_NOTE, pastilles: ['Limitée', 'Satisfaisante', 'Bonne'] },
  { cle: 'age', adresse: 'age', libelle: 'Âge moyen', niveaux: [38, 42, 50], pastilles: [`38${ANS}`, `42${ANS}`, `50${ANS}`] },
] as const satisfies readonly { cle: CleVie; adresse: string; libelle: string; niveaux: readonly number[]; pastilles: readonly string[] }[];

const ligneVie = (cle: CleVie) => LIGNES_VIE.find((l) => l.cle === cle)!;

/**
 * Le réglage (plan, « Le réglage ») : le niveau coché de chaque ligne, un des niveaux de R70 ; une clé absente = aucune
 * pastille cochée. Le champ `vie` des réglages est absent quand rien n'est coché.
 */
export type ReglageVie = Partial<Record<CleVie, number>>;

/** Une ligne qui filtre et son niveau coché (pour l'âge : le plafond en années). */
export type FiltreVie = { cle: CleVie; niveau: number };

/**
 * La seule fonction des filtres effectifs (plan, « Le réglage ») : l'évaluation, l'adresse et le résumé replié passent
 * par elle. Dans l'ordre fixe de R70 ; un niveau qui n'est pas un de ceux de la ligne ne filtre pas.
 */
export function filtresVie(v?: ReglageVie): FiltreVie[] {
  if (!v) return [];
  return LIGNES_VIE.flatMap(({ cle, niveaux }) => {
    const niveau = v[cle];
    return niveau != null && (niveaux as readonly number[]).includes(niveau) ? [{ cle, niveau }] : [];
  });
}

/**
 * Raison d'une ligne cochée qui écarte une commune (R68) : sa valeur est du mauvais côté du niveau (`valeur` telle que
 * servie : note, nombre de restaurants, âge en dixièmes d'année), ou la commune n'a pas d'habitant.
 */
export type RaisonVie =
  | { critere: 'vie'; ligne: CleVie; cas: 'valeur'; valeur: number; niveau: number }
  | { critere: 'vie'; ligne: CleVie; cas: 'sans-habitant'; niveau: number };

/**
 * R68 : `null` si la commune passe cette ligne. Une commune de population 0 (lue dans communes.json) ne passe jamais ;
 * sans chiffre (ou absente du fichier), elle passe ; une note ou un nombre de restaurants passe s'il est supérieur ou égal
 * au niveau coché ; l'âge passe s'il est **strictement inférieur** au plafond, comparé en dixièmes sur la valeur servie
 * (41,9 passe « 42 ans », 42,0 ne passe pas). La page n'arrondit rien (H215).
 */
export function raisonVie(vie: VieLocale, c: { code: string; population: number | null }, { cle, niveau }: FiltreVie): RaisonVie | null {
  if (c.population === 0) return { critere: 'vie', ligne: cle, cas: 'sans-habitant', niveau };
  const valeur = vie.valeurs.get(c.code)?.[cle] ?? null;
  if (valeur == null) return null;
  const passe = cle === 'age' ? valeur < niveau * 10 : valeur >= niveau;
  return passe ? null : { critere: 'vie', ligne: cle, cas: 'valeur', valeur, niveau };
}

/** Un entier avec l'espace insécable des milliers : « 9 800 ». */
const entier = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
/** Un âge servi en dixièmes d'année, à une décimale, sans calcul : 434 → « 43,4 », 420 → « 42,0 ». */
const annees = (dixiemes: number) => `${Math.floor(dixiemes / 10)},${dixiemes % 10}`;

/**
 * Texte d'une raison (R68) : « Commerces 60 : sous ton niveau « Diversifiée » (75) », « Restaurants 2 : sous ton minimum
 * de 3 », « Âge moyen 43,4 ans : au-dessus de ton plafond de 42 ans », « <Ligne> : pas de chiffre, commune sans habitant ».
 * Espace insécable avant « : », avant « ans », et à l'intérieur des guillemets.
 */
export function raisonVieTexte(r: RaisonVie): string {
  const { libelle, niveaux, pastilles } = ligneVie(r.ligne);
  if (r.cas === 'sans-habitant') return `${libelle}${NBSP}: pas de chiffre, commune sans habitant`;
  if (r.ligne === 'restaurants') return `${libelle} ${entier(r.valeur)}${NBSP}: sous ton minimum de ${r.niveau}`;
  if (r.ligne === 'age') return `${libelle} ${annees(r.valeur)}${ANS}${NBSP}: au-dessus de ton plafond de ${r.niveau}${ANS}`;
  const pastille = pastilles[(niveaux as readonly number[]).indexOf(r.niveau)];
  return `${libelle} ${r.valeur}${NBSP}: sous ton niveau «${NBSP}${pastille}${NBSP}» (${r.niveau})`;
}

/** Les quatre lignes qui portent une note sur 100. */
export type CleNote = 'commerces' | 'services' | 'culture' | 'soins';

/** H221 : libellés d'une note, de 75 à 100, de 60 à 74, de 30 à 59, de 1 à 29, puis 0. */
const LIBELLES_NOTE: Record<CleNote, readonly [string, string, string, string, string]> = {
  commerces: ['offre diversifiée', 'offre satisfaisante', 'offre limitée', 'offre très limitée', 'aucun commerce recensé'],
  services: ['offre diversifiée', 'offre satisfaisante', 'offre limitée', 'offre très limitée', 'aucun service recensé'],
  culture: ['offre culturelle diversifiée', 'offre culturelle satisfaisante', 'offre culturelle limitée', 'offre culturelle très limitée', 'aucune offre culturelle accessible'],
  soins: ['bonne offre de soins', 'offre de soins satisfaisante', 'offre de soins limitée', 'offre de soins très limitée', 'aucune offre accessible'],
};

/** H221 : le libellé d'une note servie (un entier de 0 à 100). */
export function libelleNote(cle: CleNote, note: number): string {
  return LIBELLES_NOTE[cle][note >= 75 ? 0 : note >= 60 ? 1 : note >= 30 ? 2 : note >= 1 ? 3 : 4];
}

/**
 * Les six lignes de la fiche, dans l'ordre de R69 : libellé et texte de la valeur (la fiche écrit « <libellé> : <valeur> »).
 * « offre diversifiée (90) » ; « 12 », « 9 800 », « aucun recensé » pour 0 restaurant ; « 43,4 ans (France : 42,0) », l'âge
 * moyen des Français lu dans le fichier (H218) ; « pas de chiffre » sans valeur, ou pour une commune absente du fichier.
 */
export function lignesVie(vie: VieLocale, c: { code: string }): { cle: CleVie; libelle: string; valeur: string }[] {
  const valeurs = vie.valeurs.get(c.code);
  return LIGNES_VIE.map(({ cle, libelle }) => {
    const v = valeurs?.[cle] ?? null;
    let valeur: string;
    if (v == null) valeur = 'pas de chiffre';
    else if (cle === 'restaurants') valeur = v === 0 ? 'aucun recensé' : entier(v);
    else if (cle === 'age') valeur = `${annees(v)}${ANS} (France${NBSP}: ${annees(vie.ageFrance)})`;
    else valeur = `${libelleNote(cle, v)} (${v})`;
    return { cle, libelle, valeur };
  });
}

/** H221 : phrase des limites, toujours affichée sous les six lignes ; insécables avant « : » et dans « 65 ans ». */
export const LIMITES_VIE =
  `Commerces, restaurants traditionnels (hors restauration rapide) et services${NBSP}: recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. ` +
  `Culture et soins${NBSP}: temps en voiture, sans embouteillages, que la moitié des habitants ne dépasse pas. ` +
  `Soins${NBSP}: médecins de 65${ANS} ou moins, dentistes, infirmiers et kinés d'après la Drees (2024), comptés par rapport aux autres Français. ` +
  `Âge moyen${NBSP}: recensement 2023.`;
