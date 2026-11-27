# Progression — vie locale
Début : 2026-11-27 20:51 · Plan : [plan.md](plan.md) · Suite au départ : 462 tests unitaires verts (27 fichiers), contrôle des jetons vert (49 fichiers), 520 tests de bout en bout verts et 53 sautés, 0 rouge (16,6 min ; fin 21:08) · Commit de départ : `89aa192`

## Tâches
Tâche 0a : faite — commits 89aa192..7225f8c — preuve : mesure-tache-0.md, captures/T0a-comparer-extraits.txt (2026-11-27 21:17) — 14 min — agent : 213 k jetons — rapport : taches/T0a.md
  Vérif orchestrateur (21:35) : `sources.py --vie-locale` relancé, code 0, six empreintes égales au plan ; extrait `7b99c61a…4d10c`, 2 342 797 lignes, 0 différence de clé ni de population avec l'extrait des services (preuve ouverte) ; extrait des services inchangé (`5a901bf3…5923`) ; `services.json`, `services.py`, `services-extrait.sql` et la spec non touchés ; `npm run test:unit` 462 / 462 ; typecheck vert ; aucun test existant modifié. Aucune sorte sans temps : les 18 sortes ont un temps chez l'Insee.
Tâche 0b : faite — commits 946e526..946e526 — preuve : captures/T0b-sortie-vie-locale.txt, captures/T0b-verif-contre-epreuve.txt (2026-11-27 21:39) — 22 min avec la vérification — agents : 409 k jetons (constructeur et vérificateur) — rapports : taches/T0b.md, taches/T0b-verification.md
  Vérificateur neuf (21:39) : confirme, 0 échec ; son propre script, écrit sans lire celui du constructeur, retrouve les 34 746 communes × 4 valeurs sans aucun écart ; deux fautes volontaires dans le script font bien tomber AC-11 et AC-14.
  Vérif orchestrateur (22:05) : `npm run test:unit` 475 / 475 (29 fichiers) ; typecheck vert ; tests « AC-11 … » et « AC-14 … » présents dans `scripts/data/vie_locale.test.ts` ; fichier servi relu (Auch 100 / 42 / 100 / 453, Saint-Véran 30 / 9 / 20 / 511, 10 613 communes sous 42 ans, `age_france` 420) ; aucun test existant modifié ; fichiers des services et spec non touchés par le commit. AC-11 et AC-14 passent.

## Décisions prises à la place de Vincent
- (0b, orchestrateur) Le tableau « communes avec au moins un » **par sorte** de mesures.md comptait les 45 arrondissements un par un (33 à 42 de trop par sorte) : aucun critère ni contrôle ne le cite ; pas d'arrêt ; mesures.md corrigé par une note. *Décidé par Claude.* Coût si c'est faux : nul sur le produit.
- (0b, constructeur) `lireVieLocale` refuse un fichier sans `age_france` entier, et toute valeur qui n'est ni un entier positif ni `null`. Coût si c'est faux : une fixture écrite à la main sans `age_france` met la page en erreur.
- (0b, constructeur) L'âge moyen des Français est calculé avant les retraits (H228). Coût : nul aujourd'hui (table vide), au pire un dixième d'année.
- (0b, constructeur) Les comptes contrôlés par le script portent sur les valeurs servies après retraits : un retrait décidé à la démo arrêtera le script tant que le nombre attendu n'est pas mis à jour. Coût : une ligne à changer à chaque retrait.
- (0b, constructeur) Cinq contrôles avec arrêt de plus que le plan (2 921 770 équipements, aucun équipement hors carte, une seule mesure au recensement, somme des âges égale à la ligne tous âges, toute commune habitée présente au recensement) ; une option de test de plus (`--communes`) ; un test sur le vrai fichier ajouté dès maintenant, sans le nommer AC-20.
- (0a, constructeur) Les titres des colonnes « 62 ans ou moins » et « 60 ans ou moins » du classeur des généralistes finissent eux aussi par une espace ; le plan ne le disait que pour « 65 ans » : pas compté comme « un titre absent », pas d'arrêt. *Décidé par Claude* (détail : la tâche 0c compare les titres sans leurs espaces de bord). Coût si c'est faux : nul, ces deux colonnes ne sont pas lues.
- (0a, constructeur) `sources.py --vie-locale` contrôle aussi l'empreinte de `v_mvt_commune_2025.csv` (le plan disait « note ») : si ce fichier est retéléchargé et change, la commande s'arrête. Coût : un arrêt de plus, voulu.
- (0a, constructeur) Essai des adresses de téléchargement dans un dossier temporaire : 232 Mo retéléchargés chez l'Insee et la Drees, non demandés par le plan ; mêmes empreintes ; copies laissées dans le scratchpad de la session, rien dans le dépôt.
- (0a) La licence de l'Insee (base des équipements, recensement) n'a pas d'API : elle n'est pas relue par le script ; le texte vient de H218 et H219 (« Mentions légales » lues le 2026-11-27).

## Retours à traiter à la démo

## Preuves

## Coût
