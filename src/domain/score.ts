// Règles de la spec loyer-mer : passage (R1, D11), note et score (R2, D4), palier de couleur (R3, D5), classement (R5, H4).
// Spec proches : chaque proche prêt est un critère de plus (R10, R11) ; proches-fiables : un proche partiel ou à vol
// d'oiseau aussi (D5), ce dernier en km (R35).
// Spec immobilier : le critère du prix suit le réglage du prix, passé en paramètre (R21, R22) ; un prix inconnu passe le
// filtre sans donner de note (R25, D21 de loyer-mer).
// Spec cadre-de-vie : la montagne filtre et note comme la mer (R29) ; le type d'environnement filtre sans noter, comme la
// taille (R27) ; raisons dans l'ordre de H83.
// Spec mairies : le bord de la mairie élue en 2026 filtre sans noter, comme le type (R38) ; raisons dans l'ordre de H113.
// Le mot « mairie » désigne le point de chaque commune (D18 de loyer-mer) : la mairie élue s'appelle ici `bord`, `nuance`, `liste`.
// Spec emploi : un métier à niveau coché filtre sans noter, comme le type (R46) ; raisons dans l'ordre de H139.
// Spec recherche-et-mer : la mer filtre et note en minutes de voiture (R60 à R62, D6) ; une commune sans temps est comptée
// d'après ses km (D7).
// Spec vie-locale : une ligne de vie locale cochée filtre sans noter, comme le type (R68) ; raisons dans l'ordre de H222.
// Tout se compare sur les valeurs affichées : prix selon le réglage (R22), mer à la minute (« moins d'1 min » : comparée
// comme 1 min), montagne au km (sous 1 km : comparée comme 1 km ; une commune de montagne, 0, garde 0).
import { PRIX_DEPART, valeurAffichee, type Achat, type ReglagePrix } from './prix';
import type { Emploi } from './emploi';
import { filtresServices, raisonService, type RaisonService, type ReglageServices, type Services } from './services';
import { filtresVie, raisonVie, type RaisonVie, type ReglageVie, type VieLocale } from './vieLocale';

export const SURFACE_M2 = 52;

export type Commune = {
  code: string;
  nom: string;
  dep: string;
  population: number | null;
  loyerM2: number | null;
  estimationPropre: boolean;
  merKm: number | null;
  // Spec recherche-et-mer (R61, H191, H196) : temps en voiture jusqu'à la mer, minutes entières déjà arrondies une fois
  // (0 = « moins d'1 min ») ; absent ou null = sans temps, compté d'après les km (D7, `tempsMer`).
  merMin?: number | null;
  // Spec immobilier (tâche 0) : un champ absent (jeu de test sans ces valeurs) vaut inconnu.
  loyerM2Maison?: number | null;
  estimationPropreMaison?: boolean | null;
  achatAppartement?: Achat;
  achatMaison?: Achat;
  // Spec cadre-de-vie (D10, R29) : type d'environnement et distance à la montagne en km (0 = commune de montagne).
  // Absent ou null = inconnu.
  typeEnv?: TypeEnv | null;
  montagneKm?: number | null;
  // Spec mairies (R39, D8) : bord de la mairie élue en 2026 (un bloc, ou « sans-etiquette »), étiquette en clair de sa
  // nuance (texte de la circulaire, null sans étiquette) et nom de sa liste. Absent ou null = sans résultat (D5).
  bord?: Bord | null;
  nuance?: string | null;
  liste?: string | null;
  // Spec emploi (H142, H138) : code du bassin d'emploi, nom Insee de la zone d'emploi et son taux de chômage. Absent ou
  // null = inconnu.
  bassin?: string | null;
  zoneEmploi?: string | null;
  chomage?: number | null;
};

/** R45 : niveaux d'un bassin pour un métier, du plus étroit au plus large (noms de l'adresse, H128). */
export type Niveau = '10' | '25' | 'tous';
const RANG_NIVEAU: Record<Niveau, number> = { '10': 0, '25': 1, tous: 2 };
/** R45 : un bassin d'un niveau est aussi dans les niveaux plus larges. */
export const dansNiveau = (niveauBassin: Niveau, coche: Niveau) => RANG_NIVEAU[niveauBassin] <= RANG_NIVEAU[coche];
/** Comparaison des niveaux, le plus étroit d'abord (H136). */
export const ecartNiveaux = (a: Niveau, b: Niveau) => RANG_NIVEAU[a] - RANG_NIVEAU[b];
/** Un métier choisi (R48) : son code et son niveau coché, `null` = aucun. */
export type MetierChoisi = { code: string; niveau: Niveau | null };

/**
 * H108 : les blocs de la circulaire du 2 février 2026 et « sans étiquette » (D2, D8), noms de l'adresse ; sans « extrême
 * gauche » depuis D2 amendée le 2026-10-19 (LFI et LEXG rangées en gauche, H117).
 */
export type Bord = 'gauche' | 'divers' | 'centre' | 'droite' | 'extreme-droite' | 'sans-etiquette';

/**
 * `public/data/mairies.json` (tâche 0) : une ligne `[code, nuance, liste]` par commune ; nuance vide = sans étiquette,
 * nuance et liste à null = sans résultat.
 */
export type MairiesJson = { champs: string[]; communes: [string, string | null, string | null][] };
/** `public/data/nuances.json` : code de nuance → étiquette en clair et bloc. */
export type NuancesJson = Record<string, { etiquette: string; bloc: Exclude<Bord, 'sans-etiquette'> }>;

/** H122 : joint les mairies aux communes par code INSEE (jamais par position) ; une commune absente du fichier est sans résultat. */
export function joindreBords(communes: Commune[], mairies: MairiesJson, nuances: NuancesJson): Commune[] {
  const parCode = new Map(mairies.communes.map((l) => [l[0], l]));
  return communes.map((c) => {
    const [, codeNuance, liste] = parCode.get(c.code) ?? [c.code, null, null];
    if (codeNuance == null) return { ...c, bord: null, nuance: null, liste: null };
    if (codeNuance === '') return { ...c, bord: 'sans-etiquette', nuance: null, liste };
    const n = nuances[codeNuance];
    if (!n) throw new Error(`nuance inconnue : ${codeNuance}`);
    return { ...c, bord: n.bloc, nuance: n.etiquette, liste };
  });
}

/** H71 : les quatre types d'environnement (niveaux de D10). */
export type TypeEnv = 'ville-dense' | 'ville-et-peripherie' | 'bourg-et-village' | 'campagne-isolee';

/**
 * Une ligne de `public/data/communes.json`, colonnes dans l'ordre de `champs` : celles de loyer-mer, puis celles
 * d'immobilier (loyer des maisons), puis celles de cadre-de-vie (`type_env`, `montagne_km`), puis celle de
 * recherche-et-mer (`mer_min`, R61), absentes d'un jeu plus ancien.
 */
export type LigneCommunes = [
  string, string, string, number | null, number | null, boolean, number | null, number | null, boolean | null,
  (TypeEnv | null)?, (number | null)?, (number | null)?,
];

export function communeDeLigne([code, nom, dep, population, loyerM2, estimationPropre, merKm, loyerM2Maison, estimationPropreMaison, typeEnv, montagneKm, merMin]: LigneCommunes): Commune {
  return { code, nom, dep, population, loyerM2, estimationPropre, merKm, merMin: merMin ?? null, loyerM2Maison, estimationPropreMaison, typeEnv: typeEnv ?? null, montagneKm: montagneKm ?? null };
}

export type Taille = 'petite-commune' | 'petite-ville' | 'ville-moyenne' | 'grande-ville';

/**
 * Plafonds. `loyer` : plafond du prix, dans le mode et l'unité du réglage du prix (en € ou en €/m², loyer ou achat : nom
 * gardé de loyer-mer), `null` = « Sans limite ». `mer` : un des choix de `CHOIX_MER` en minutes, `null` = « Peu importe »
 * (R60 de recherche-et-mer). `montagne` : un des choix de `CHOIX_MONTAGNE` en km, absente ou `null` = « Peu importe » (R29 ;
 * facultative, pour que les réglages écrits avant la montagne restent valables). `tailles` vide = « Peu importe ».
 * `types` : types d'environnement cochés (R27) ; absent ou vide = « Peu importe » (facultatif, comme `montagne`).
 * `mairies` : bords de mairie cochés (R38 de mairies) ; absent ou vide = « Peu importe » (facultatif, comme `types`).
 * `metiers` : métiers choisis dans l'ordre du choix, deux au plus (R48 d'emploi) ; absent = aucun (facultatif, comme `mairies`).
 * `services` : état de la catégorie « Services » (R53, R55) ; absent quand rien n'est coché et que le type de gare est
 * « Toutes » (facultatif, comme `metiers`).
 * `vie` : niveau coché de chaque ligne de vie locale (R68, R70 de vie-locale) ; absent quand rien n'est coché (facultatif,
 * comme `services`).
 */
export type Reglages = {
  loyer: number | null;
  mer: number | null;
  montagne?: number | null;
  tailles: Taille[];
  types?: TypeEnv[];
  mairies?: Bord[];
  metiers?: MetierChoisi[];
  services?: ReglageServices;
  vie?: ReglageVie;
};

/** Réglages avec `metiers` ; aucun métier : le champ facultatif est retiré (plan d'emploi, « Le réglage »). */
export function avecMetiers(r: Reglages, metiers: MetierChoisi[]): Reglages {
  const { metiers: _, ...reste } = r;
  return metiers.length ? { ...reste, metiers } : reste;
}

/** R60 de recherche-et-mer (D6) : les temps de la mer, en minutes ; aucun coché = « Peu importe » (D12 de cadre-de-vie). */
export const CHOIX_MER = [15, 30, 60, 90] as const;
/** R29, H69 de cadre-de-vie : les distances de la montagne, en km (la montagne reste en km, recherche-et-mer). */
export const CHOIX_MONTAGNE = [10, 30, 50, 100] as const;

/** R32 de cadre-de-vie : le prix de départ d'immobilier (D1), tout le cadre de vie sur Peu importe. */
export const REGLAGES_DEPART: Reglages = { loyer: 1200, mer: null, tailles: [] };

/** Plafond d'un proche, en minutes : de 15 min à 3 h par pas de 15 min (R11, D15), 2 h à l'ajout (H19). */
export const PROCHE = { pas: 15, max: 180, ajout: 120 } as const;

/**
 * Proche **prêt** (R11), ou **partiel** (proches-fiables D5, R34 : il compte comme un prêt) : son plafond en minutes et ses
 * temps, un par commune dans l'ordre de `communes`. Un temps est la fin de la tranche de 15 min (15 à 180) ; 0 = plus de
 * 3 h ou sans route (R10) ; pour un partiel, la fin de la plus petite zone obtenue (« jusqu'à 2 h 30 » compte pour 2 h 30),
 * 0 = hors de sa couverture (ne tient aucun plafond). `zones` : zones obtenues, pour écrire la raison (`tempsProche`).
 */
export type ProchePret =
  | { nom: string; plafond: number; temps: Uint16Array; zones?: readonly number[] }
  /**
   * Proche **km** (proches-fiables D5, R35 : il compte aussi) : son plafond en km (15 à 180) et ses distances à vol
   * d'oiseau, en km non arrondis, une par commune dans l'ordre de `communes` ; comparées au km affiché.
   */
  | { nom: string; plafond: number; distances: Float64Array };

export type Raison =
  /** Prix au-dessus du plafond, selon le mode et l'unité (R24). */
  | { critere: 'loyer' | 'loyer-m2' | 'achat' | 'achat-m2'; valeur: number; plafond: number }
  /**
   * R62 de recherche-et-mer : `valeur` et `plafond` en minutes, `valeur` celle comparée ; `dapresKm` (présent seulement
   * quand il est vrai) : sans temps, comptée d'après les km (D7), écrite « ≈ » (H192).
   */
  | { critere: 'mer'; valeur: number; plafond: number; dapresKm?: true }
  | { critere: 'montagne'; valeur: number; plafond: number }
  | { critere: 'taille'; taille: Taille; population: number }
  | { critere: 'type'; type: TypeEnv }
  /** R38 de mairies : bord de la mairie hors des pastilles cochées ; null = sans résultat. */
  | { critere: 'bord'; bord: Bord | null }
  /** R68 de vie-locale : une ligne de vie locale cochée qui écarte la commune (valeur du mauvais côté du niveau, ou population 0). */
  | RaisonVie
  /**
   * R46 d'emploi : aucun bassin du niveau coché à 30 km ou moins. L'évaluation ne porte que le métier et le niveau ;
   * `plusProche` (ville principale la plus proche du niveau, km affichés) est ajouté par `avecPlusProche` d'emploi.ts, à
   * l'ouverture de la fiche.
   */
  | { critere: 'metier'; code: string; libelle: string; niveau: Niveau; plusProche?: { nom: string; km: number } }
  /** `valeur` : fin de tranche en minutes, 0 = plus de 3 h (ou, pour un partiel, plus que sa couverture) ; `zones` : celles du proche. */
  | { critere: 'proche'; nom: string; valeur: number; plafond: number; zones?: readonly number[] }
  /** Proche à vol d'oiseau (R35) : `valeur` et `plafond` en km, `valeur` telle qu'affichée (au km). */
  | { critere: 'proche-km'; nom: string; valeur: number; plafond: number }
  /** R53 de services : un service filtré qui écarte la commune (temps au-dessus du plafond, ou un cas de D7). */
  | RaisonService
  /** Plus produite depuis R25 (un prix inconnu passe) ; gardée pour son texte. */
  | { critere: 'loyer-inconnu' }
  | { critere: 'mer-inconnue' }
  | { critere: 'montagne-inconnue' }
  | { critere: 'taille-inconnue' }
  | { critere: 'type-inconnu' };

export type Evaluation = {
  commune: Commune;
  passe: boolean;
  /** Score affiché (entier) si la commune passe avec au moins une note, sinon null. */
  score: number | null;
  /** R25 : passe, au moins un plafond actif, mais aucun critère ne la note (prix inconnu) : ni score, ni rang, hors du compte. */
  sansNote: boolean;
  /** Valeur affichée du prix (R22) selon le réglage, null si inconnu. */
  valeurPrix: number | null;
  palier: 1 | 2 | 3 | 4 | 5 | null;
  rang: number | null;
  raisons: Raison[];
};

export type Resultat = {
  /** Au moins un plafond actif (sinon : page « sans plafond »). */
  actif: boolean;
  parCode: Map<string, Evaluation>;
  /** Communes qui passent avec un score, triées (R5, H4) ; vide sans plafond. */
  classement: Evaluation[];
};

/** Loyer affiché pour 52 m², à l'euro (fiche de loyer-mer ; ailleurs, `valeurAffichee` de prix.ts). */
export const loyerPour = (m2: number) => Math.round(m2 * SURFACE_M2);
/**
 * Distance utilisée pour comparer et noter, au km affiché : « moins d'1 km » vaut 1 km. Pour la montagne, un proche à vol
 * d'oiseau (R35 de proches-fiables) et la mer d'une commune sans temps (D7 de recherche-et-mer, `tempsMer`).
 */
export const kmCompare = (km: number) => Math.max(1, Math.round(km));
/** R29 : de même pour la montagne ; une commune de montagne (0) garde 0, donc la note 100. */
const montagneComparee = (c: Commune) => (c.montagneKm == null ? null : c.montagneKm === 0 ? 0 : kmCompare(c.montagneKm));

/**
 * Temps d'une commune jusqu'à la mer (R61 de recherche-et-mer) : `minutes` telles qu'affichées (0 = « moins d'1 min ») ;
 * `dapresKm` : sans temps, compté d'après les km (D7, écrit « ≈ », H192).
 */
export type TempsMer = { minutes: number; dapresKm: boolean };

/**
 * R61, D7 : la valeur servie, telle quelle (la page ne recalcule rien, H191) ; sans temps, les km affichés comptés comme
 * minutes (1 km = 1 min, « moins d'1 km » = 1 min) ; sans km ni temps, null (mer inconnue).
 */
export function tempsMer(c: Pick<Commune, 'merKm' | 'merMin'>): TempsMer | null {
  if (c.merMin != null) return { minutes: c.merMin, dapresKm: false };
  return c.merKm == null ? null : { minutes: kmCompare(c.merKm), dapresKm: true };
}

/** R61, R62 : minutes comparées et notées, celles affichées ; « moins d'1 min » vaut 1 min ; null = mer inconnue. */
export function merMinComparee(c: Pick<Commune, 'merKm' | 'merMin'>): number | null {
  const t = tempsMer(c);
  return t == null ? null : Math.max(1, t.minutes);
}

/**
 * H74 : moyenne exacte des notes, moitié vers le haut. Une note en virgule flottante peut tomber juste sous la moitié
 * (100 × (1 − 744 / 800) = 6,999999999999995) : la moyenne est d'abord ramenée au milliardième, bien au-dessus de cette
 * erreur et bien en dessous de l'écart entre deux moyennes réelles.
 */
const moyenne = (notes: number[]) => Math.round(Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 1e9) / 1e9);

/** D11 : population exactement sur un seuil → la taille du dessus (10 000 = petite ville). */
export function tailleDe(population: number | null): Taille | null {
  if (population == null) return null;
  if (population < 10000) return 'petite-commune';
  if (population < 50000) return 'petite-ville';
  if (population < 200000) return 'ville-moyenne';
  return 'grande-ville';
}

export function palier(score: number): 1 | 2 | 3 | 4 | 5 {
  return Math.min(5, Math.floor(score / 20) + 1) as 1 | 2 | 3 | 4 | 5;
}

const CRITERE_PRIX = { louer: { total: 'loyer', m2: 'loyer-m2' }, acheter: { total: 'achat', m2: 'achat-m2' } } as const;

/**
 * `emploi` : données de l'emploi (emploi.ts), avec les villes principales à 30 km ou moins de chaque commune, dans l'ordre
 * de `communes` ; sans elles, les métiers ne filtrent pas.
 * `services` : temps des services (services.ts) ; sans eux, les services ne filtrent pas.
 * `vie` : valeurs de la vie locale (vieLocale.ts) ; sans elles, aucune ligne de vie locale ne filtre.
 */
export function evaluer(communes: Commune[], r: Reglages, proches: ProchePret[] = [], prix: ReglagePrix = PRIX_DEPART, emploi?: Emploi, services?: Services, vie?: VieLocale): Resultat {
  // R53 de services : chaque service filtré, sans note ; rien tant que les temps ne sont pas chargés.
  const filtresSrv = services ? filtresServices(r.services) : [];
  // R68 de vie-locale : chaque ligne cochée, sans note ; rien tant que le fichier n'est pas chargé.
  const filtresDeVie = vie ? filtresVie(r.vie) : [];
  // Critères qui notent : prix, mer, montagne, proches prêts (état « sans plafond » si aucun, details.md de cadre-de-vie).
  const actif = r.loyer != null || r.mer != null || r.montagne != null || proches.length > 0;
  // R46 : pour chaque métier à niveau coché, les bassins de ce niveau (par index de bassin) ; un métier sans niveau, ou
  // inconnu, ne filtre pas.
  const filtresMetier = (r.metiers ?? []).flatMap(({ code, niveau }) => {
    const metier = emploi?.metiers.get(code);
    if (!emploi || !metier || niveau == null) return [];
    const garde = Uint8Array.from(emploi.bassins, (b) => {
      const x = metier.bassins.get(b);
      return x && dansNiveau(x.niveau, niveau) ? 1 : 0;
    });
    return [{ raison: { critere: 'metier', code, libelle: metier.libelle, niveau } as const, garde }];
  });
  const parCode = new Map<string, Evaluation>();
  const passent: Evaluation[] = [];
  communes.forEach((c, i) => {
    const raisons: Raison[] = [];
    const notes: number[] = [];
    const valeurPrix = valeurAffichee(c, prix);
    if (r.loyer != null && valeurPrix != null) {
      if (valeurPrix > r.loyer) raisons.push({ critere: CRITERE_PRIX[prix.mode][prix.unite], valeur: valeurPrix, plafond: r.loyer });
      else notes.push(100 * (1 - valeurPrix / r.loyer));
    }
    if (r.mer != null) {
      // R61, R62 : en minutes ; sans temps, d'après les km (D7), la raison porte le « ≈ ».
      const v = merMinComparee(c);
      if (v == null) raisons.push({ critere: 'mer-inconnue' });
      else if (v > r.mer) raisons.push({ critere: 'mer', valeur: v, plafond: r.mer, ...(tempsMer(c)!.dapresKm && { dapresKm: true as const }) });
      else notes.push(100 * (1 - v / r.mer));
    }
    if (r.montagne != null) {
      const v = montagneComparee(c);
      if (v == null) raisons.push({ critere: 'montagne-inconnue' });
      else if (v > r.montagne) raisons.push({ critere: 'montagne', valeur: v, plafond: r.montagne });
      else notes.push(100 * (1 - v / r.montagne));
    }
    if (r.tailles.length) {
      const t = tailleDe(c.population);
      if (t == null) raisons.push({ critere: 'taille-inconnue' });
      else if (!r.tailles.includes(t)) raisons.push({ critere: 'taille', taille: t, population: c.population! });
    }
    if (r.types?.length) {
      const t = c.typeEnv;
      if (t == null) raisons.push({ critere: 'type-inconnu' });
      else if (!r.types.includes(t)) raisons.push({ critere: 'type', type: t });
    }
    // R38 : passe si son bord est coché ; une commune sans résultat ne passe jamais un filtre actif (D5).
    if (r.mairies?.length) {
      const b = c.bord ?? null;
      if (b == null || !r.mairies.includes(b)) raisons.push({ critere: 'bord', bord: b });
    }
    // H222 de vie-locale : les lignes de vie locale après la mairie et avant les métiers, dans l'ordre fixe de R70.
    for (const f of filtresDeVie) {
      const x = raisonVie(vie!, c, f);
      if (x) raisons.push(x);
    }
    // R46 : passe si la ville principale d'au moins un bassin du niveau est à 30 km ou moins ; une raison par métier.
    for (const { raison, garde } of filtresMetier) {
      const { debut, bassin } = emploi!.aTrente;
      let passe = false;
      for (let t = debut[i]; t < debut[i + 1] && !passe; t++) passe = garde[bassin[t]] === 1;
      if (!passe) raisons.push({ ...raison });
    }
    for (const p of proches) {
      if ('distances' in p) {
        // R35 : comparée et notée sur la distance affichée, au km (« moins d'1 km » comme 1 km).
        const v = kmCompare(p.distances[i]);
        if (v > p.plafond) raisons.push({ critere: 'proche-km', nom: p.nom, valeur: v, plafond: p.plafond });
        else notes.push(100 * (1 - v / p.plafond));
        continue;
      }
      const v = p.temps[i];
      if (v === 0 || v > p.plafond) raisons.push({ critere: 'proche', nom: p.nom, valeur: v, plafond: p.plafond, ...(p.zones && { zones: p.zones }) });
      else notes.push(100 * (1 - v / p.plafond));
    }
    // H160 : les services après les proches, dans l'ordre fixe des filtres (R55).
    for (const f of filtresSrv) {
      const x = raisonService(services!, c, f);
      if (x) raisons.push(x);
    }
    const passe = raisons.length === 0;
    const sansNote = passe && actif && notes.length === 0;
    const score = passe && notes.length > 0 ? moyenne(notes) : null;
    const e: Evaluation = { commune: c, passe, score, sansNote, valeurPrix, palier: score == null ? null : palier(score), rang: null, raisons };
    parCode.set(c.code, e);
    if (score != null) passent.push(e);
  });
  // Décision de Vincent (2026-10-14, remplace H4 étendue) : les communes sans prix viennent après toutes celles qui en ont
  // un, dans le même ordre entre elles ; leur score et leur couleur ne changent pas.
  passent.sort(
    (a, b) =>
      Number(a.valeurPrix == null) - Number(b.valeurPrix == null) ||
      b.score! - a.score! ||
      (a.valeurPrix ?? 0) - (b.valeurPrix ?? 0) || // H4 : prix affiché croissant
      a.commune.nom.localeCompare(b.commune.nom, 'fr'),
  );
  passent.forEach((e, i) => (e.rang = i + 1));
  return { actif, parCode, classement: passent };
}
