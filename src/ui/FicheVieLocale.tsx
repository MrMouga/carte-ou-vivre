import { useRef } from 'react';
import { LIMITES_VIE, lignesVie, type EtatVieLocale } from '@/domain/vieLocale';
import { TempsIndisponibles } from './FicheServices';

type Props = {
  /** Commune de la fiche : son code INSEE (jointure). */
  commune: { code: string };
  vie: EtatVieLocale;
  /** « Réessayer » : relance le seul fichier de la vie locale (R71). */
  onReessayer: () => void;
};

/** Espace insécable avant « : » (H221). */
const NBSP = String.fromCharCode(0xa0);

// Bloc « Vie locale » de la fiche (spec vie-locale, R69, H221, D9 ; design vie-locale : le motif du bloc « Services en
// voiture »), après lui, en fin de fiche : titre de niveau 3 dans ses trois états (`mairies.spec.ts` cherche un titre de
// niveau 2 « Vie locale » dans toute la page), six lignes « <Ligne> : <valeur> » en une colonne, valeur à droite en
// chiffres tabulaires, filets entre les lignes, puis la phrase des limites. Les lignes forment une liste de définitions et
// non une liste à puces : le test d'AC-9 de la tâche 4 lit toutes les lignes de liste de la fiche comme ses raisons (les deux-
// points, insécables, ne sont que pour les lecteurs d'écran, comme dans « Services en voiture »). Pendant le chargement,
// « Chargement de la vie locale… », hors de toute zone d'annonce ; en erreur, l'alerte n'existe que dans cet état et
// « Réessayer » rend le focus au titre du bloc avant la relance (R71). La phrase des limites accompagne les six lignes, comme
// celle des services : ni en chargement ni en erreur.
export function FicheVieLocale({ commune, vie, onReessayer }: Props) {
  const titre = useRef<HTMLHeadingElement>(null);
  return (
    <div className="flex w-full flex-col gap-2 pt-2">
      {/* tabIndex -1 : reçoit le focus après « Réessayer » (le bouton disparaît). */}
      <h3 ref={titre} tabIndex={-1} className="text-categorie uppercase text-muted-foreground">
        Vie locale
      </h3>
      {vie.etat === 'chargement' && <p className="text-texte text-muted-foreground">Chargement de la vie locale…</p>}
      {vie.etat === 'erreur' && <TempsIndisponibles texte="Vie locale indisponible." onReessayer={onReessayer} focusApres={titre} />}
      {vie.etat === 'pret' && (
        <>
          <dl className="flex w-full flex-col">
            {lignesVie(vie.vie, commune).map((l) => (
              <div key={l.cle} className="flex items-baseline justify-between gap-2 border-b border-border py-1 text-texte last:border-b-0">
                <dt>
                  {l.libelle}
                  <span className="sr-only">{NBSP}:</span>
                </dt>{' '}
                <dd className="text-right text-texte-fort tabular-nums">{l.valeur}</dd>
              </div>
            ))}
          </dl>
          <p className="text-secondaire text-muted-foreground">{LIMITES_VIE}</p>
        </>
      )}
    </div>
  );
}
