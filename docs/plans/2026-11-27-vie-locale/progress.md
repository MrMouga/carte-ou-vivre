# Progression — vie locale
Début : 2026-11-27 20:51 · Plan : [plan.md](plan.md) · Suite au départ : 462 tests unitaires verts (27 fichiers), contrôle des jetons vert (49 fichiers), 520 tests de bout en bout verts et 53 sautés, 0 rouge (16,6 min ; fin 21:08) · Commit de départ : `89aa192`

## Tâches
Tâche 0a : faite — commits 89aa192..7225f8c — preuve : mesure-tache-0.md, captures/T0a-comparer-extraits.txt (2026-11-27 21:17) — 14 min — agent : 213 k jetons — rapport : taches/T0a.md
  Vérif orchestrateur (21:35) : `sources.py --vie-locale` relancé, code 0, six empreintes égales au plan ; extrait `7b99c61a…4d10c`, 2 342 797 lignes, 0 différence de clé ni de population avec l'extrait des services (preuve ouverte) ; extrait des services inchangé (`5a901bf3…5923`) ; `services.json`, `services.py`, `services-extrait.sql` et la spec non touchés ; `npm run test:unit` 462 / 462 ; typecheck vert ; aucun test existant modifié. Aucune sorte sans temps : les 18 sortes ont un temps chez l'Insee.

## Décisions prises à la place de Vincent
- (0a, constructeur) Les titres des colonnes « 62 ans ou moins » et « 60 ans ou moins » du classeur des généralistes finissent eux aussi par une espace ; le plan ne le disait que pour « 65 ans » : pas compté comme « un titre absent », pas d'arrêt. *Décidé par Claude* (détail : la tâche 0c compare les titres sans leurs espaces de bord). Coût si c'est faux : nul, ces deux colonnes ne sont pas lues.
- (0a, constructeur) `sources.py --vie-locale` contrôle aussi l'empreinte de `v_mvt_commune_2025.csv` (le plan disait « note ») : si ce fichier est retéléchargé et change, la commande s'arrête. Coût : un arrêt de plus, voulu.
- (0a, constructeur) Essai des adresses de téléchargement dans un dossier temporaire : 232 Mo retéléchargés chez l'Insee et la Drees, non demandés par le plan ; mêmes empreintes ; copies laissées dans le scratchpad de la session, rien dans le dépôt.
- (0a) La licence de l'Insee (base des équipements, recensement) n'a pas d'API : elle n'est pas relue par le script ; le texte vient de H218 et H219 (« Mentions légales » lues le 2026-11-27).

## Retours à traiter à la démo

## Preuves

## Coût
