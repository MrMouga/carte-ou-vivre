import { useId, useRef } from 'react';
import { LIBELLE_BORD, resumeVieLocale } from '@/domain/format';
import type { Bord, Reglages } from '@/domain/score';
import { ORDRE_BORDS } from '@/domain/url';
import { LIGNES_VIE, type CleVie, type EtatVieLocale } from '@/domain/vieLocale';
import { Categorie } from './Categorie';
import { TempsIndisponibles } from './FicheServices';
import { Temps } from './Services';

// Catégorie « Vie locale » (spec mairies, R42, D7 ; design F : docs/design/mairies/README.md), entre « Cadre de vie » et
// « Tes proches » (H111). Spec vie-locale, R64, H211 : six lignes (« Commerces », « Restaurants », « Services de
// proximité », « Culture », « Soins », « Âge moyen ») devant la mairie, séparée d'elles par un filet. Chaque ligne est un
// groupe nommé par son titre, à trois Cases collées (H212, celles de « Services ») : une seule cochée à la fois, la case
// cochée se décoche ; « Restaurants » et « Âge moyen » ont un titre visible, « Au moins » et « Sous », qui décrit leur groupe.
// Groupe « Mairie élue en 2026 » (H109) : Cases séparées en 3 colonnes, boutons à bascule
// cumulables (aria-pressed), dans l'ordre de R38 ; au clavier, Tab de case en case. D2 amendée le 2026-10-19 : 5 blocs,
// Gauche · Divers · Centre / Droite · Extrême droite · Sans étiquette (« Sans étiquette » au format d'une case, dans la
// 6e case, 3e colonne de la 2e ligne ; démo 2 du 2026-10-19). Sous la grille, sur toute la largeur, la phrase de D8 :
// explication générale du groupe, qui le décrit (aria-describedby sur le groupe, plus sur « Sans étiquette »).
// Spec vie-locale, R71 : le fichier de la vie locale se charge à part. En erreur, « Vie locale indisponible. » (alerte,
// présente seulement en erreur) et « Réessayer » sous le titre de la catégorie ; le focus va au titre avant la relance (le
// bouton disparaît). Les six lignes sont inactives tant que le fichier n'est pas prêt ; le groupe « Mairie élue en 2026 »
// ne dépend pas de ce fichier : actif dans ses trois états.

type Props = {
  reglages: Reglages;
  onChange: (r: Reglages) => void;
  disabled?: boolean;
  /** Le fichier de la vie locale (R71) : en chargement, en erreur ou prêt. */
  fichier: EtatVieLocale['etat'];
  /** « Réessayer » : relance le seul fichier de la vie locale. */
  onReessayer: () => void;
};

/** Une case : libellé entier, centré, sur deux lignes au plus (contrat « Cases séparées »). */
const CASE =
  'flex min-h-toucher cursor-pointer items-center justify-center rounded-chip border border-border bg-card p-1 text-center text-pastille text-foreground disabled:cursor-default disabled:opacity-50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground';

/**
 * Coche ou décoche `b` ; le résultat suit l'ordre de R38. Aucune cochée : le champ `mairies` est retiré des réglages
 * (« Peu importe », champ facultatif absent, plan « À respecter »).
 */
function basculer(r: Reglages, b: Bord): Reglages {
  const cochees = r.mairies ?? [];
  const mairies = ORDRE_BORDS.filter((x) => (x === b ? !cochees.includes(b) : cochees.includes(x)));
  const { mairies: _, ...reste } = r;
  return mairies.length ? { ...reste, mairies } : reste;
}

/** H212 : le titre visible des deux lignes dont les pastilles sont des nombres, entre le titre de la ligne et ses pastilles. */
const TITRES: Partial<Record<CleVie, string>> = { restaurants: 'Au moins', age: 'Sous' };

/**
 * Coche le niveau `niveau` de la ligne `cle`, ou la décoche (`null`). Plus rien de coché : le champ `vie` est retiré des
 * réglages (« Peu importe », champ facultatif absent, plan « Le réglage »).
 */
function avecVie(r: Reglages, cle: CleVie, niveau: number | null): Reglages {
  const { vie: ancien, ...reste } = r;
  const { [cle]: _, ...autres } = ancien ?? {};
  const vie = niveau == null ? autres : { ...autres, [cle]: niveau };
  return Object.keys(vie).length ? { ...reste, vie } : reste;
}

/**
 * Une ligne (design vie-locale, mesuré en /breakdown : « Satisfaisante » ne tient pas dans la grille 2/5 – 3/5 des lignes de
 * « Services »). Sous 1 024 px, forme A : grille en quarts, le libellé sur une colonne (son titre visible dessous, dans la
 * même cellule), les trois cases sur trois colonnes. En bureau, forme B : le libellé, puis son titre, au-dessus des trois
 * cases sur toute la largeur.
 */
function Ligne({ ligne, valeur, onChange, disabled }: { ligne: (typeof LIGNES_VIE)[number]; valeur: number | null; onChange: (v: number | null) => void; disabled: boolean }) {
  const id = useId();
  const idTitre = useId();
  const titre = TITRES[ligne.cle];
  return (
    <div className="flex flex-col gap-1 max-bureau:grid max-bureau:grid-cols-4 max-bureau:items-center max-bureau:gap-2">
      <div className="flex flex-col bureau:gap-1">
        <span id={id} className="text-pastille text-foreground">
          {ligne.libelle}
        </span>
        {titre && (
          <span id={idTitre} className="text-secondaire text-muted-foreground">
            {titre}
          </span>
        )}
      </div>
      <Temps
        crans={ligne.niveaux}
        libelles={ligne.pastilles}
        valeur={valeur}
        onChange={onChange}
        disabled={disabled}
        nomId={id}
        decritId={titre && idTitre}
        className="max-bureau:col-span-3"
      />
    </div>
  );
}

export function VieLocale({ reglages, onChange, disabled = false, fichier, onReessayer }: Props) {
  const titre = useRef<HTMLButtonElement>(null);
  const idGroupe = useId();
  const idPhrase = useId();
  const cochees = reglages.mairies ?? [];
  return (
    <Categorie titre="Vie locale" resume={resumeVieLocale(reglages)} refBouton={titre}>
      {fichier === 'erreur' && <TempsIndisponibles texte="Vie locale indisponible." onReessayer={onReessayer} focusApres={titre} />}
      {LIGNES_VIE.map((l) => (
        <Ligne
          key={l.cle}
          ligne={l}
          valeur={reglages.vie?.[l.cle] ?? null}
          onChange={(niveau) => onChange(avecVie(reglages, l.cle, niveau))}
          disabled={disabled || fichier !== 'pret'}
        />
      ))}
      <div className="flex flex-col gap-1 border-t border-border pt-2">
        <span id={idGroupe} className="text-secondaire text-muted-foreground">
          Mairie élue en 2026
        </span>
        <div role="group" aria-labelledby={idGroupe} aria-describedby={idPhrase} className="grid grid-cols-3 gap-2">
          {ORDRE_BORDS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={cochees.includes(b)}
              disabled={disabled}
              onClick={() => onChange(basculer(reglages, b))}
              className={CASE}
            >
              {LIBELLE_BORD[b]}
            </button>
          ))}
        </div>
        {/* D8 : espace insécable dans « 3 500 » (H3 de loyer-mer). */}
        <p id={idPhrase} className="text-secondaire text-muted-foreground">
          Moins de 3{' '}500 habitants : le ministère ne classe pas les listes.
        </p>
      </div>
    </Categorie>
  );
}
