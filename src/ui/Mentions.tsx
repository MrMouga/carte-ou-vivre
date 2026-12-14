import { insecable } from '@/domain/format';
import { cn } from '@/lib/cn';

// Mentions obligatoires (CLAUDE.md, Données ; Figma 5:147) ; tranche proches : la recherche d'adresse et les trajets
// viennent aussi de la Géoplateforme (texte retenu en tâche 0, f, de docs/plans/2026-10-13-proches/mesure-tache-0.md).
// Tranche immobilier (H61) : la mention des ventes, dans tous les modes (texte fixé en tâche 0 avec la règle de Vincent).
// Tranche cadre-de-vie (R30, H80) : la grille de densité de l'Insee et la zone de montagne du Cerema, chacune posée avec la
// ligne de la fiche qui l'utilise (textes fixés en tâche 1, CLAUDE.md « Données »).
// Tranche mairies (R43, H118) : la source des résultats et celle des blocs, posées avec la ligne « Mairie » de la fiche.
// Tranche emploi (R49, H143 amendée) : France Travail (projets et bassins, date de la table) et Insee (chômage), posées avec
// les lignes de la fiche ; le trimestre du chômage vient d'emploi.json, jamais écrit ici.
// Tranche services (R56, H164, H172) : l'Insee (temps d'accès) et les gares grandes lignes (SNCF, openrouteservice), posées
// avec le bloc « Services en voiture » de la fiche.
// Tranche recherche-et-mer (R63) : La Poste (codes postaux, date du fichier de la tâche 0a) et openrouteservice (temps jusqu'à
// la mer). En bureau, le bloc est au bas du panneau de réglages, avant le compte collé (piste C de /ui), plus sur la carte.
// Tranche vie-locale (R70, H225) : la base des équipements de l'Insee, l'APL de la Drees et le recensement, après la mention
// des temps d'accès aux services (qui couvre aussi les temps de culture et de soins).
// Logos Shom et IGN : leurs conditions d'usage n'ont pas été trouvées en ligne ; à la place, leur nom encadré
// et un lien vers leur site (repli du plan, tâche 5b), en attendant la réponse de Vincent.
const lien = 'underline-offset-2 hover:text-foreground hover:underline';
const logo = 'rounded-echantillon border border-border px-1 text-foreground hover:bg-background';

/** `trimestre` : celui du chômage, lu dans emploi.json (H143) ; absent pendant le chargement, la mention s'écrit sans lui. */
export function Mentions({ className, trimestre }: { className?: string; trimestre?: string }) {
  return (
    // Rôle explicite : un <footer> posé dans <main> n'est pas un repère de pied de page.
    <footer role="contentinfo" className={cn('rounded-base bg-card px-2 py-1 text-mentions text-muted-foreground', className)}>
      Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin · © Shom-IGN, 2021{' '}
      <a className={logo} href="https://www.shom.fr" target="_blank" rel="noreferrer">
        Shom
      </a>{' '}
      <a className={logo} href="https://www.ign.fr" target="_blank" rel="noreferrer">
        IGN
      </a>{' '}
      · Source : Insee, populations légales · Contours des communes : Etalab, d'après Admin Express © IGN · Fond Plan IGN et estompage :{' '}
      <a className={lien} href="https://geoservices.ign.fr" target="_blank" rel="noreferrer">
        © IGN – Géoplateforme
      </a>{' '}
      · Recherche d'adresse et temps de trajet : © IGN – Géoplateforme (Base Adresse Nationale, BD TOPO®) · Prix d'achat :
      Demandes de valeurs foncières (DGFiP), statistiques Etalab, ventes 2023 à 2025 (2021 à 2025 sous 30 ventes) · Type
      d'environnement : Insee, grille communale de densité 2025 (mise en ligne le 21/07/2025) · Zone de montagne : Cerema,
      communes soumises à la loi Montagne (2019) · Résultats des élections municipales 2026 : ministère de l'Intérieur ;
      blocs politiques : circulaire du 2 février 2026, sauf l'extrême gauche (dont La France insoumise), rangée à gauche ·
      Projets de recrutement et bassins d'emploi : France Travail, enquête Besoins en main-d'œuvre 2026 (table des bassins
      mise à jour le 17/04/2026) · Chômage : Insee, taux de chômage localisés par zone d'emploi
      {trimestre && `, ${insecable(trimestre)}`} · Temps d'accès aux services : Insee, base permanente des équipements,
      distancier Metric-OSRM, © les contributeurs d'OpenStreetMap et du projet OSRM (équipements 2025) · Commerces,
      restaurants, services et lieux culturels : Insee, base permanente des équipements 2025 (fichier du 02/11/2026) · Accès
      aux soins : Drees, indicateur d'accessibilité potentielle localisée 2024 (publié le 22/07/2026) · Âge moyen : Insee,
      recensement de la population 2023 · Gares grandes lignes :
      horaires SNCF (licence ODbL), temps depuis la mairie calculés avec openrouteservice, © OpenStreetMap contributors · Codes
      postaux : La Poste, base officielle des codes postaux (fichier du 17/11/2026) · Temps jusqu'à la mer : calculés avec
      openrouteservice, © OpenStreetMap contributors
    </footer>
  );
}
