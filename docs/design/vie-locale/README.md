2026-11-27 · validé
# Design — vie locale

Spec : [docs/specs/2026-11-27-vie-locale/](../../specs/2026-11-27-vie-locale/spec.md) · **Sans passe /ui** (choix de Vincent du 2026-11-27, sur recommandation de Claude) : aucune piste, aucune relecture à l'aveugle, pas de Figma. La tranche reprend des motifs déjà construits ; Vincent juge l'ordre des lignes, les libellés et la hauteur du panneau à la démo de /build, sur le vrai écran. Étend le [système](../system/README.md) sans composant ni jeton nouveau.

**Le code fait foi** : les motifs ci-dessous sont en ligne (`src/ui/Services.tsx`, `src/ui/FicheServices.tsx`, `src/ui/VieLocale.tsx`).

## Écrans et motifs repris
| Élément (details.md) | Motif repris | Où le voir |
|---|---|---|
| Les six lignes **au téléphone** (sous 1 024 px), forme A : libellé à gauche sur un quart de la largeur (« Services de proximité » sur deux lignes), trois Cases collées à droite sur trois quarts ; pour « Restaurants » et « Âge moyen », le titre visible « Au moins » / « Sous » (H212) en `secondaire` sous le libellé, dans sa cellule | lignes « Médecin », « Urgences », « Supermarché » de Services (piste F), **avec une grille en quarts au lieu de 2/5 – 3/5** | [F-cat-depart-390.png](../services/directions/F-cat-depart-390.png) |
| Les six lignes **en bureau** (panneau de 340 px), forme B : le libellé, puis son titre « Au moins » / « Sous », au-dessus de trois Cases collées sur toute la largeur | « Temps de trajet maximal » de « Scolarité » et « Gare » (H169 de services) | même capture |
| Les six lignes devant le groupe « Mairie élue en 2026 », séparé par un filet `border` (H211) | filet entre « Scolarité » et « Gare » | même capture |
| Bloc « Vie locale » de la fiche : titre de niveau 3, six lignes en une colonne, valeurs alignées à droite, filets entre les lignes, phrase des limites en `secondaire` (R69, H221) | bloc « Services en voiture » | [F-fiche-auch-390.png](../services/directions/F-fiche-auch-390.png) |
| Mentions (R70) | bas du panneau en bureau, bas des onglets au téléphone | [F-bureau-mentions-panneau.png](../recherche-et-mer/directions/F-bureau-mentions-panneau.png) |

États sans mise en page propre :
| État | Déclencheur | Texte exact | Où il s'affiche |
|---|---|---|---|
| Repliée | catégorie repliée | « Peu importe », « 1 choix », « 2 choix »… (H213) | sous le titre « Vie locale » |
| Chargement | fichier de la vie locale pas encore là (R71) | pastilles des six lignes inactives ; fiche : « Chargement de la vie locale… » | catégorie, bloc de la fiche |
| Indisponible | échec ou 15 s sans réponse (R71) | « Vie locale indisponible. » et « Réessayer » | sous le titre de la catégorie (comme H174 de services), bloc de la fiche |
| Sans chiffre | valeur absente | « <Ligne> : pas de chiffre » | bloc de la fiche |
| Aucun restaurant | 0 restaurant | « Restaurants : aucun recensé » | bloc de la fiche |
| Fiche, ne passe pas | commune écartée par une ligne | raisons de R68, dans l'ordre de H222 | raisons de la fiche |
| Aucune commune | filtre trop serré | textes inchangés (H119 de mairies) | liste, compte |

## Contraintes pour /breakdown et /build
- Les six lignes sont des groupes nommés (`role=group`), jamais des titres : `services.spec.ts` l. 301 lit un titre de niveau 2 `/^Services/`, `mairies.spec.ts` l. 55 un titre de niveau 2 `/^Vie locale/` dans toute la page ; le titre du bloc de la fiche est de niveau 3.
- **Forme des lignes, mesurée en /breakdown le 2026-11-27** (largeurs dans la police du site, `pastille` 13 px : « Satisfaisante » 70 px, « Diversifiée » 57, « Limitée » 41 ; « Services de proximité » 116, « Commerces » 64, « Restaurants » 64) : la grille 2/5 – 3/5 des lignes de Services ne laisse que 61 px au texte d'une case à 390 px et 51 px en bureau, « Satisfaisante » y déborde. D'où deux formes, une par largeur (*amende la première version de ce fichier, qui voulait une seule forme*) : au téléphone la forme A en quarts (80 px par case à 390 px, 76 à 375), en bureau la forme B (la forme A y demanderait 311 px pour 306 utiles). Hauteur attendue à 390 px : 333 px ajoutés. *Décidé par Claude*, à juger à la démo.
- Hauteur ajoutée au panneau à 390 px : la mesurer (H226 : au-delà de 350 px, retour à Vincent) ; capture à 375 × 548, le curseur du prix reste visible (H48).
- Fiche longue en bureau : capture à 1 440 × 700 de la fiche la plus longue (L'Île-d'Yeu), dernière phrase atteinte par le défilement (leçon du 2026-11-24).
- Cibles de 44 px au toucher ; cases cochées en `primary` ; aucune couleur de donnée, aucune jauge ni barre pour les notes (une note reste un nombre et un libellé).

## Non fait
Pistes, relecture indépendante du design, références : remplacés par la relecture design et la QA navigateur de /build, puis par le jugement de Vincent à la démo.
