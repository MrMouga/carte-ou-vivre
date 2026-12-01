import { SURFACE_M2, loyerPour, PROCHE, tempsMer, type Bord, type Commune, type Raison, type Reglages, type Taille, type TempsMer, type TypeEnv } from './score';
import { estGare, estScolarite, filtresServices, libelleService, texteValeur } from './services';
import { filtresVie, raisonVieTexte } from './vieLocale';
import { couverture, marque } from '../proches/etat';
import { RAYON_KM, type LigneMetier } from './emploi';
import { achatDe, estimationSecteur, estimationTousBiens, PRIX_DEPART, prixM2, valeurAffichee, type PrixCommune, type ReglagePrix } from './prix';

// Formats d'affichage (H3, R4) : espace insécable avant les milliers et avant les unités.
const NBSP = ' ';

function entier(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

export const euros = (n: number) => `${entier(n)}${NBSP}€`;
export const eurosM2 = (n: number) => `${(Math.round(n * 10) / 10).toFixed(1).replace('.', ',')}${NBSP}€/m²`;
/** Prix d'achat au m² et plafonds au m² : à l'euro (H59, H57). */
export const eurosM2Entier = (n: number) => `${entier(n)}${NBSP}€/m²`;
export const km = (n: number) => `${entier(n)}${NBSP}km`;
/**
 * Distance en km, « moins d'1 km » sous 1 km (R4 de loyer-mer) : celle d'un proche à vol d'oiseau (`distanceProche`) ; la
 * mer ne s'affiche plus en km (D5 révisée de recherche-et-mer).
 */
export const merTexte = (n: number) => (n < 1 ? `moins d'1${NBSP}km` : km(n));
/** Population au millier dès 10 000 habitants, à la centaine en dessous (H3). */
export const population = (n: number) => entier(n >= 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100);

export const plafondLoyer = (v: number | null) => (v == null ? 'Sans limite' : euros(v));
/** Plafond du prix dans l'unité du réglage : « 1 200 € », « 23 €/m² », « 5 000 €/m² », « Sans limite » (H57). */
export const plafondPrix = (v: number | null, p: ReglagePrix) => (v == null ? 'Sans limite' : p.unite === 'total' ? euros(v) : eurosM2Entier(v));

/** Temps ou plafond d'un proche (H22), en minutes : « 15 min », « 1 h », « 2 h 15 » ; 0 = « plus de 3 h » (R10). */
export function duree(min: number): string {
  if (min === 0) return `plus de 3${NBSP}h`;
  if (min < 60) return `${min}${NBSP}min`;
  const m = min % 60;
  return `${Math.floor(min / 60)}${NBSP}h${m ? `${NBSP}${String(m).padStart(2, '0')}` : ''}`;
}

/**
 * Temps jusqu'à la mer (H191 de recherche-et-mer), en minutes entières : 0 → « moins d'1 min », « 5 min », « 1 h »,
 * « 1 h 05 », « 2 h 40 », « 7 h » ; aussi les pastilles (R60 : « 15 min », « 30 min », « 1 h », « 1 h 30 »).
 */
export const dureeMer = (min: number) => (min === 0 ? `moins d'1${NBSP}min` : duree(min));

/** Liste et raisons (R62, H192) : le temps de la mer, précédé de « ≈ » s'il est compté d'après les km (« ≈ 7 h »). */
export const tempsMerTexte = (t: TempsMer) => `${t.dapresKm ? `≈${NBSP}` : ''}${dureeMer(t.minutes)}`;

/**
 * Temps d'une commune pour un proche (R34, H96 de proches-fiables) : `fin` est la fin de la plus petite zone obtenue qui
 * contient sa mairie (0 = dans aucune), `zones` les zones obtenues (absentes : proche prêt relu de la mémoire, les 12).
 * « jusqu'à 2 h 30 » quand la zone juste dessous manque, « plus de 2 h 45 » hors de la couverture, sinon comme `duree`.
 */
export function tempsProche(fin: number, zones?: readonly number[]): string {
  if (!zones) return duree(fin);
  const m = marque(fin, zones);
  if (m === 'au-dela') return `plus de ${duree(couverture(zones))}`;
  return m === 'jusqua' ? `jusqu'à ${duree(fin)}` : duree(fin);
}

/**
 * Phrases d'état de la ligne d'un proche partiel (details.md de proches-fiables), dans l'ordre : « Temps approximatifs… »
 * si une zone manque sous la couverture, puis « Au-delà de 2 h 45… » si la couverture est sous 3 h.
 */
export function phrasesPartiel(zones: readonly number[]): string[] {
  const c = couverture(zones);
  const phrases: string[] = [];
  if (zones.length < c / PROCHE.pas) phrases.push("Temps approximatifs : l'IGN n'a pas tout donné.");
  if (c < PROCHE.max) phrases.push(`Au-delà de ${duree(c)} : l'IGN n'a pas répondu.`);
  return phrases;
}

/** Distance à vol d'oiseau d'un proche en km (R35, H96 de proches-fiables) : « 88 km », « moins d'1 km » sous 1 km. */
export const distanceProche = merTexte;

/** Phrase d'état de la ligne d'un proche à vol d'oiseau (details.md de proches-fiables). */
export const PHRASE_KM = "À vol d'oiseau : l'IGN ne répond pas.";

export const nomAffiche = (c: { nom: string; dep: string }) => `${c.nom} (${c.dep})`;

/** Compte de la liste et de la zone annoncée (R5, D17). */
export function compte(n: number): string {
  if (n === 0) return 'Aucune commune ne passe tes critères';
  return n === 1 ? '1 commune passe tes critères' : `${entier(n)} communes passent tes critères`;
}

type PourListe = { nom: string; dep: string } & Pick<Commune, 'merKm' | 'merMin'> & PrixCommune;

/**
 * Message de la liste quand aucune commune ne passe (état **aucune commune**) ; en Acheter, « le prix » remplace « le
 * loyer » (details.md d'immobilier) ; en Louer, les textes de loyer-mer et de proches.
 */
export function messageAucune(p: ReglagePrix, avecProche: boolean): string {
  const prix = p.mode === 'acheter' ? 'le prix' : 'le loyer';
  return `Aucune commune ne passe tes critères. Relâche ${prix}, ${avecProche ? 'la mer, la taille ou un proche' : 'la mer ou la taille'}.`;
}

/** Message de la liste sans plafond (prix et mer sur « Sans limite », aucun proche prêt). */
export const messageSansPlafond = (p: ReglagePrix) =>
  `Fixe ${p.mode === 'acheter' ? "un prix d'achat" : 'un loyer'} ou une distance à la mer pour classer les communes.`;

/** Colonne du prix de la liste (R24) : « 198 000 € », « 12,5 €/m² », « 3 800 €/m² », « prix inconnu ». */
export function prixListe(c: PrixCommune, p: ReglagePrix): string {
  const v = valeurAffichee(c, p);
  if (v == null) return 'prix inconnu';
  return p.unite === 'total' ? euros(v) : p.mode === 'louer' ? eurosM2(v) : eurosM2Entier(v);
}

/**
 * Sous-texte d'une ligne : « 650 € · 5 min » ; la mer toujours en minutes, « ≈ 7 h » d'après les km (R62 de
 * recherche-et-mer) ; « Distance à la mer inconnue » sans km ni temps (R61).
 */
export const chiffresListe = (c: PourListe, p: ReglagePrix = PRIX_DEPART) => {
  const t = tempsMer(c);
  return [prixListe(c, p), t == null ? 'Distance à la mer inconnue' : tempsMerTexte(t)].join(' · ');
};

/** Ligne de liste (R5) : « 1 · Portmer (17) · 69 · 650 € · 5 min ». */
export const ligneListe = (rang: number, c: PourListe, score: number, p: ReglagePrix = PRIX_DEPART) =>
  `${rang} · ${nomAffiche(c)} · ${score} · ${chiffresListe(c, p)}`;

// Pastilles de taille (R27 de cadre-de-vie, D2) : en chiffres, seuils de D11 de loyer-mer, espaces insécables dans les
// nombres pour qu'un libellé sur deux lignes ne coupe jamais un nombre (H3).
export const LIBELLE_TAILLE: Record<Taille, string> = {
  'petite-commune': `Moins de 10${NBSP}000${NBSP}hab.`,
  'petite-ville': `10${NBSP}000 – 50${NBSP}000${NBSP}hab.`,
  'ville-moyenne': `50${NBSP}000 – 200${NBSP}000${NBSP}hab.`,
  'grande-ville': `Plus de 200${NBSP}000${NBSP}hab.`,
};

/** Niveaux du type d'environnement (D10 de cadre-de-vie), noms de H71. */
export const LIBELLE_TYPE: Record<TypeEnv, string> = {
  'ville-dense': 'Ville dense',
  'ville-et-peripherie': 'Ville et périphérie',
  'bourg-et-village': 'Bourg et village',
  'campagne-isolee': 'Campagne isolée',
};

/** Pastilles de mairie (R38 de mairies), noms de H108. */
export const LIBELLE_BORD: Record<Bord, string> = {
  gauche: 'Gauche',
  divers: 'Divers',
  centre: 'Centre',
  droite: 'Droite',
  'extreme-droite': 'Extrême droite',
  'sans-etiquette': 'Sans étiquette',
};

/** Fiche (R30 de cadre-de-vie, à la place de la ligne de taille) : « Ville dense · 260 000 habitants ». */
export const typeTexte = (type: TypeEnv | null | undefined, pop: number | null) =>
  `${type ? LIBELLE_TYPE[type] : "Type d'environnement inconnu"} · ${pop == null ? 'population inconnue' : `${population(pop)}${NBSP}habitants`}`;

/**
 * Résumé de la catégorie « Cadre de vie » repliée (H75) : « Peu importe », ou les choix dans l'ordre des groupes,
 * « 1 taille · 2 types · Mer 1 h · Montagne 30 km » (la mer en minutes, R60 de recherche-et-mer).
 */
export function resumeCadre(r: Reglages): string {
  const parts: string[] = [];
  const types = r.types?.length ?? 0;
  if (r.tailles.length) parts.push(`${r.tailles.length}${NBSP}taille${r.tailles.length > 1 ? 's' : ''}`);
  if (types) parts.push(`${types}${NBSP}type${types > 1 ? 's' : ''}`);
  if (r.mer != null) parts.push(`Mer ${dureeMer(r.mer)}`);
  if (r.montagne != null) parts.push(`Montagne ${km(r.montagne)}`);
  return parts.length ? parts.join(' · ') : 'Peu importe';
}

/**
 * Résumé de la catégorie « Vie locale » repliée (H110 de mairies, étendue par H213 de vie-locale) : « Peu importe » si
 * rien ne filtre ; sinon le nombre de lignes de vie locale qui filtrent (`filtresVie`) plus le nombre de blocs de mairie
 * cochés : « 1 choix », « 2 choix »…
 */
export const resumeVieLocale = (r: Reglages) => {
  const n = filtresVie(r.vie).length + (r.mairies?.length ?? 0);
  return n ? `${n}${NBSP}choix` : 'Peu importe';
};

/** Résumé de la catégorie « Emploi » repliée (H132 d'emploi) : « Peu importe », « 1 métier », « 2 métiers ». */
export const resumeEmploi = (r: Reglages) => {
  const n = r.metiers?.length ?? 0;
  return n ? `${n}${NBSP}métier${n > 1 ? 's' : ''}` : 'Peu importe';
};

/**
 * Résumé de la catégorie « Services » repliée (H154) : « Peu importe », sinon « 1 choix », « 2 choix »… Compté sur les
 * filtres effectifs (`filtresServices`) : une ligne qui filtre compte pour un, quel que soit son nombre de niveaux ; une
 * scolarité incomplète ou un type de gare sans temps ne comptent pas.
 */
export const resumeServices = (r: Reglages) => {
  const lignes = new Set(filtresServices(r.services).map((f) => (estScolarite(f.cle) ? 'scolarite' : estGare(f.cle) ? 'gare' : f.cle)));
  return lignes.size ? `${lignes.size}${NBSP}choix` : 'Peu importe';
};

export const loyerTexte = (m2: number | null) =>
  m2 == null ? 'Loyer inconnu' : `${euros(loyerPour(m2))} par mois pour ${SURFACE_M2}${NBSP}m² (${eurosM2(m2)})`;

/** Ligne du prix de la fiche (R24, D7) : le prix du mode et de l'unité choisis seulement. */
export function prixFiche(c: PrixCommune, p: ReglagePrix): string {
  const v = valeurAffichee(c, p);
  if (v == null) {
    if (p.mode === 'louer') return 'Loyer inconnu';
    return achatDe(c, p.bien).source === 'inconnu-alsace-moselle'
      ? "Prix d'achat inconnu : les ventes ne sont pas publiées en Alsace-Moselle"
      : "Prix d'achat inconnu : trop peu de ventes dans le secteur";
  }
  const m2 = prixM2(c, p)!;
  if (p.mode === 'louer') return p.unite === 'total' ? `${euros(v)} par mois pour ${p.surface}${NBSP}m² (${eurosM2(m2)})` : `${eurosM2(v)} par mois`;
  return p.unite === 'total' ? `${euros(v)} pour ${p.surface}${NBSP}m² (${eurosM2Entier(m2)})` : `${eurosM2Entier(v)} à l'achat`;
}

/** Mention sous la ligne du prix quand il est pris au secteur (R24, D12 de loyer-mer) ou sur tous les biens (D12, H84), sinon null. */
export function estimationTexte(c: PrixCommune, p: ReglagePrix): string | null {
  if (estimationTousBiens(c, p)) return `Estimation tous biens (trop peu de ventes ${p.bien === 'appartement' ? "d'appartements" : 'de maisons'})`;
  if (!estimationSecteur(c, p)) return null;
  return p.mode === 'louer' ? 'Estimation du secteur (communes voisines)' : 'Estimation du secteur (moins de 5 ventes dans la commune)';
}

/** Résumé de la catégorie repliée : « Louer · Appartement · 52 m² · 1 200 € » ; sans la surface en Au m². */
export const resumePrix = (p: ReglagePrix, plafond: number | null) =>
  [
    p.mode === 'louer' ? 'Louer' : 'Acheter',
    p.bien === 'appartement' ? 'Appartement' : 'Maison',
    ...(p.unite === 'total' ? [`${p.surface}${NBSP}m²`] : []),
    plafondPrix(plafond, p),
  ].join(' · ');

/**
 * Fiche (R63 de recherche-et-mer) : « 50 min de la mer en voiture », « moins d'1 min de la mer en voiture » ; sans temps,
 * « Temps en voiture jusqu'à la mer inconnu : compté 7 h d'après les km » (D7) ; sans km ni temps, la ligne d'avant.
 */
export function merFiche(c: Pick<Commune, 'merKm' | 'merMin'>): string {
  const t = tempsMer(c);
  if (t == null) return 'Distance à la mer inconnue';
  if (t.dapresKm) return `Temps en voiture jusqu'à la mer inconnu : compté ${dureeMer(t.minutes)} d'après les km`;
  return `${dureeMer(t.minutes)} de la mer en voiture`;
}

/** Fiche, sous la mer (R30 de cadre-de-vie) : 0 = classée (R29), « moins d'1 km » sous 1 km. */
export const montagneFiche = (k: number | null | undefined) =>
  k == null
    ? 'Distance à la montagne inconnue'
    : k === 0
      ? 'Commune de montagne'
      : k < 1
        ? `moins d'1${NBSP}km de la montagne`
        : `${km(k)} de la montagne à vol d'oiseau`;

/**
 * Fiche, sous la montagne (R40 de mairies) : « Mairie : Droite (Divers droite) · « Portmer Avance » » ; pas de parenthèse
 * quand l'étiquette s'écrit comme le bloc (« Mairie : Divers · … ») ; « sans étiquette (moins de 3 500 habitants) », texte
 * fixe (D8) ; « aucun résultat en 2026 ». Le nom de la liste tel que publié (H114), entre guillemets français tenus au nom
 * par des espaces insécables (la ligne passe à la ligne sans laisser un guillemet seul).
 */
export function mairieFiche(c: Pick<Commune, 'bord' | 'nuance' | 'liste'>): string {
  if (c.bord == null) return 'Mairie : aucun résultat en 2026';
  const bloc =
    c.bord === 'sans-etiquette'
      ? `sans étiquette (moins de 3${NBSP}500${NBSP}habitants)`
      : c.nuance == null || c.nuance === LIBELLE_BORD[c.bord]
        ? LIBELLE_BORD[c.bord]
        : `${LIBELLE_BORD[c.bord]} (${c.nuance})`;
  return c.liste == null ? `Mairie : ${bloc}` : `Mairie : ${bloc} · «${NBSP}${c.liste}${NBSP}»`;
}

/**
 * Fiche, sous « Mairie » (R47 d'emploi) : la ligne d'un métier choisi, libellé à part (design F : en `texte-fort`), lue
 * « <libellé> : <reste> ». « Grandeville, à 28 km, parmi les 25 % de bassins qui recrutent le plus · 626 recrutements
 * prévus en 2026 » ; « bassin de Montcher, 1 027 recrutements prévus en 2026 » ; « bassin de …, pas de chiffre publié
 * pour ce métier ». La distance comme la montagne : « à moins d'1 km », « à n km » (arrondi), « sur place ».
 */
export function metierFiche(l: LigneMetier): { libelle: string; reste: string } {
  const projets = (n: number) => `${entier(n)}${NBSP}recrutements prévus en${NBSP}2026`;
  if (l.forme === 'bassin')
    return { libelle: l.libelle, reste: `bassin ${deNom(l.ville)}, ${l.projets == null ? 'pas de chiffre publié pour ce métier' : projets(l.projets)}` };
  const ou = l.surPlace ? 'sur place' : l.km < 1 ? `à moins d'1${NBSP}km` : `à${NBSP}${km(l.km)}`;
  const niveau = l.niveau === 'tous' ? 'bassin où ce métier recrute' : `parmi les ${l.niveau}${NBSP}% de bassins qui recrutent le plus`;
  return { libelle: l.libelle, reste: `${l.ville}, ${ou}, ${niveau} · ${projets(l.projets)}` };
}

/**
 * Fiche, dernière ligne de l'emploi, toujours présente (R47, H138) : « Chômage : 7,1 % dans la zone d'emploi de Pau
 * (2e trimestre 2026) », une décimale ; le trimestre lu dans emploi.json, tenu d'un bloc ; « Chômage : inconnu ».
 */
export const chomageFiche = (c: Pick<Commune, 'zoneEmploi' | 'chomage'>, trimestre: string) =>
  c.chomage == null || c.zoneEmploi == null
    ? 'Chômage : inconnu'
    : `Chômage : ${c.chomage.toFixed(1).replace('.', ',')}${NBSP}% dans la zone d'emploi ${deNom(c.zoneEmploi)} (${insecable(trimestre)})`;

/**
 * « de » devant un nom de ville ou de zone (H149 d'emploi) : « d'Auch », « d'Évry », « d'Yvetot » (voyelle, accentuée ou
 * non, « Y » compris) ; « du Havre » (« Le … ») ; « des Sables-d'Olonne » (« Les … ») ; « de La Rochelle », « de Hyères »
 * (pas d'élision devant « H » : h muet et h aspiré ne se distinguent pas sans liste).
 */
export function deNom(nom: string): string {
  if (nom.startsWith('Le ')) return `du ${nom.slice(3)}`;
  if (nom.startsWith('Les ')) return `des ${nom.slice(4)}`;
  return /^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(nom) ? `d'${nom}` : `de ${nom}`;
}

/** Un groupe de mots tenu sur une ligne (« 2e trimestre 2026 »). */
export const insecable = (t: string) => t.replace(/ /g, NBSP);

/** « 1re », « 2e »… */
export const ordinal = (n: number) => `${n}${n === 1 ? 're' : 'e'}`;

export const rangTexte = (rang: number, n: number) =>
  `${ordinal(rang)} sur ${entier(n)} ${n === 1 ? 'commune qui passe' : 'communes qui passent'}`;

export function raisonTexte(r: Raison): string {
  switch (r.critere) {
    case 'loyer':
      return `Loyer ${euros(r.valeur)} : au-dessus de ton plafond de ${euros(r.plafond)}`;
    case 'loyer-m2':
      return `Loyer ${eurosM2(r.valeur)} : au-dessus de ton plafond de ${eurosM2Entier(r.plafond)}`;
    case 'achat':
      return `Achat ${euros(r.valeur)} : au-dessus de ton plafond de ${euros(r.plafond)}`;
    case 'achat-m2':
      return `Achat ${eurosM2Entier(r.valeur)} : au-dessus de ton plafond de ${eurosM2Entier(r.plafond)}`;
    case 'mer':
      // R62 de recherche-et-mer : « Mer 2 h 40 : … de 1 h » ; sans temps, « Mer ≈ 7 h : … » (H192).
      return `Mer ${tempsMerTexte({ minutes: r.valeur, dapresKm: r.dapresKm === true })} : au-dessus de ton plafond de ${dureeMer(r.plafond)}`;
    case 'montagne':
      return `Montagne ${km(r.valeur)} : au-dessus de ton plafond de ${km(r.plafond)}`;
    case 'taille':
      return `Taille : ${population(r.population)}${NBSP}habitants, hors des tailles choisies`;
    case 'type':
      return `Environnement : ${LIBELLE_TYPE[r.type].toLowerCase()}, hors des types choisis`;
    case 'bord':
      return `Mairie : ${r.bord == null ? 'aucun résultat en 2026' : LIBELLE_BORD[r.bord].toLowerCase()}, hors des mairies choisies`;
    case 'vie':
      // R68 de vie-locale : « Commerces 60 : sous ton niveau « Diversifiée » (75) » ; texte et mise en forme dans vieLocale.ts.
      return raisonVieTexte(r);
    case 'metier': {
      // R46 d'emploi ; « le plus proche » ajouté par la fiche (`avecPlusProche`), absent si aucun bassin n'a de ville.
      const ou = r.niveau === 'tous' ? 'aucun bassin où ce métier recrute' : `aucun bassin parmi les ${r.niveau}${NBSP}% qui recrutent le plus`;
      const proche = r.plusProche ? ` (le plus proche : ${r.plusProche.nom}, ${km(r.plusProche.km)})` : '';
      // H148 : le « : » ne tombe jamais seul en début de ligne, comme sur la ligne du métier.
      return `${r.libelle}${NBSP}: ${ou} dans un rayon de ${km(RAYON_KM)}${proche}`;
    }
    case 'loyer-inconnu':
      return 'Loyer inconnu';
    case 'mer-inconnue':
      return 'Distance à la mer inconnue';
    case 'montagne-inconnue':
      return 'Distance à la montagne inconnue';
    case 'taille-inconnue':
      return 'Taille inconnue';
    case 'type-inconnu':
      return "Type d'environnement inconnu";
    case 'proche':
      return `${r.nom} ${tempsProche(r.valeur, r.zones)} : au-dessus de ton plafond de ${duree(r.plafond)}`;
    case 'proche-km':
      return `${r.nom} ${km(r.valeur)} : au-dessus de ton plafond de ${km(r.plafond)}`;
    case 'service': {
      // R53 de services ; H159 : espace insécable avant « : ».
      const nom = libelleService(r.service);
      if (r.cas !== 'temps')
        return `${nom}${NBSP}: ${r.cas === 'sans-habitant' ? 'pas de chiffre, commune sans habitant' : texteValeur({ cas: r.cas })}`;
      return `${nom} ${texteValeur({ cas: 'temps', minutes: r.valeur })}${NBSP}: au-dessus de ton plafond de ${r.plafond}${NBSP}min`;
    }
  }
}
