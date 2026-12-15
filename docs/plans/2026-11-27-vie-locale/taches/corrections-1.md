# Corrections 1 — « restaurants traditionnels » dans la phrase des limites (H221) et attente du fichier dans le test de Montcher
Statut : faite · Début 16:32 · Fin 18:17 · Commits : 705266f (correction 1), d0fb3f9 (correction 2), puis ce rapport avec ses preuves (commit à part)

## Ce que l'utilisateur peut faire maintenant
- Sous les six lignes de la vie locale, la fiche de chaque commune dit désormais : « Commerces, restaurants traditionnels (hors restauration rapide) et services : recensés dans la commune par l'Insee (2025), sans savoir s'ils sont ouverts ni près du centre. … ». Quelqu'un qui lit « Restaurants : aucun recensé » à Bompas sait que les restaurants rapides ne sont pas comptés.
- Rien d'autre ne change à l'écran. La correction 2 ne touche qu'un test.

## Corrections
### Correction 1 — phrase des limites (Majeur de review-spec.md, décision de Vincent du 2026-12-15, H221 amendée) — commit 705266f
- `src/domain/vieLocale.ts` l. 204 (`LIMITES_VIE`) : « Commerces, restaurants et services : recensés… » → « Commerces, restaurants traditionnels (hors restauration rapide) et services : recensés… ». Le reste de la phrase ne change pas, ni les quatre espaces insécables (`NBSP`) avant « : », ni celle de « 65 ans ».
- Tests qui la figent : `src/domain/vieLocale.test.ts` · « H221 : la phrase des limites, mot pour mot, avec l'espace insécable avant chaque « : » » (texte exact, aucune espace ordinaire devant « : », quatre « : » précédés d'une insécable, « 65 ans ») ; `tests/e2e/vie-locale.spec.ts` · AC-15 (l. 745) et AC-18 (l. 768), qui comparent le bloc entier à la constante `LIMITES_VIE`, plus « R69 : fiche de Montcher… » (l. 831), qui fait de même, et « fiche longue en bureau… » (l. 892 depuis la correction 2), qui cherche la phrase par son début.
- Autres endroits cherchés (`grep -rn "restaurants et services" src tests scripts docs/design`) : il n'y en a qu'un, la docstring de `scripts/data/vie_locale.py` l. 304 (« R65 : commerces, restaurants et services d'une commune ; population 0 → pas de chiffre pour les trois. »). Elle décrit le calcul, pas la phrase affichée ; je ne l'ai pas touchée (les scripts de données sont hors de la consigne).

### Correction 2 — attente du fichier dans le test de Montcher — commit d0fb3f9
- `tests/e2e/vie-locale.spec.ts`, test « R69 : fiche de Montcher (écartée par son loyer), « Restaurants : 9 800 », espace insécable des milliers » : une ligne ajoutée (l. 835), entre « Ne passe pas tes critères » et la lecture de la fiche :
  `await expect(fiche(page).locator('dl > div', { hasText: /^Restaurants/ })).toBeVisible(); // le fichier de la vie locale est arrivé`
  Les lignes de la vie locale (`dl > div`) n'existent qu'une fois le fichier arrivé. Aucune valeur attendue ne change et rien d'autre ne bouge dans le test.
- Contre-épreuve, hors de la suite (`captures/corrections-1-contre-epreuve.spec.ts` et `.config.ts`) : le même test, avec le fichier de la vie locale servi 3 s après sa demande. **Sans l'attente**, il tombe exactement comme à la simplification : même assertion (`toContain` de la lecture), et la liste reçue s'arrête à « Services en voiture », « Médecin : 1 min »…, sans « Vie locale ». **Avec l'attente**, il passe.

## Critères
| AC | Test (fichier · nom) | Résultat |
|---|---|---|
| AC-15 (phrase des limites de H221) | `tests/e2e/vie-locale.spec.ts` · « AC-15 /?loyer=1200 : fiche de Portmer… » | vert, bureau et téléphone, dans la suite entière |
| AC-18 (le bloc reçu, avec sa phrase) | `tests/e2e/vie-locale.spec.ts` · « AC-18 fichier retardé… » | vert, bureau et téléphone, dans la suite entière |
| H221 (hors AC) | `src/domain/vieLocale.test.ts` · « H221 : la phrase des limites, mot pour mot… » | vert (527 sur 527) |
| R69 (hors AC) | `tests/e2e/vie-locale.spec.ts` · « R69 : fiche de Montcher… » | vert, bureau et téléphone, dans la suite entière ; 10 verts sur 10 au calme |

## Preuves
- `captures/corrections-1-preuve.txt` (script : `captures/corrections-1-preuve.mjs`) — fiche de Bompas (66021), vraies données, version construite 705266f servie par `vite preview` (port 4191, arrêté après). La phrase lue dans la page est identique caractère pour caractère au texte de H221 amendée : U+00A0 avant chacun des quatre « : » et dans « 65 ans » (écrite aussi en échappé, ` `), aucune espace ordinaire devant « : ». La ligne « Restaurants : aucun recensé » est bien là. 0 échec, bureau et téléphone (2026-12-15 16:55-16:56).
- `captures/corrections-1-bompas-1440x900.jpg` — fiche de Bompas en bureau : bloc « Vie locale » et nouvelle phrase à l'écran (16:56).
- `captures/corrections-1-bompas-390x844.jpg` — même fiche au téléphone, 390 × 844, au toucher (16:56).
- `captures/corrections-1-e2e-phrase.txt` — les quatre tests de bout en bout qui lisent la phrase (AC-15, AC-18, Montcher, fiche longue). Verts en bureau (16:46) et au téléphone (16:48, un test à la fois). Les rouges des passages précédents sont tous « carte pas prête en 5 s » à l'ouverture (`lib/carte.ts:185`), avec une charge de 125 puis 47.
- `captures/corrections-1-contre-epreuve.txt` — contre-épreuve de la correction 2 : « avant » rouge à la lecture, « après » vert (17:12).
- `captures/corrections-1-831-essais.txt` — le test de Montcher seul, depuis la correction 2 (16:49-18:15) : 75 passages, 39 verts (22 bureau, 17 téléphone) et 36 rouges. **Les 36 rouges sont tous à l'ouverture de la carte** (`ouvrir`, l. 832, « carte pas prête en 5 s »), avant la ligne ajoutée ; **aucun** n'est à l'attente ni à la lecture (l. 833-847). Ils datent de l'appel vidéo de 16:30-17:50 (voir *Suite de tests*). Au calme, **5 passages d'affilée, chacun seul, chacun avec un serveur neuf : 10 verts sur 10** (bureau et téléphone, 18:14-18:15, charge 6, 6 à 8 s chacun).
- Mes serveurs et navigateurs de preuve sont arrêtés. Aucun processus de Vincent n'a été arrêté (ports 5174, 5175 et 4210 intacts).

## Suite de tests
Sortie entière : `captures/corrections-1-suite.txt` (suite, relevé de charge toutes les 30 s, relances).
- Unitaires (avant la suite) : `Test Files  29 passed (29)` · `Tests  527 passed (527)` (17:12)
- Types : `tsc --noEmit -p .` sans erreur (17:13)
- Build : `✓ built in 8.34s` (avertissement habituel sur la taille d'un morceau) ; `dist/version.txt` = d0fb3f9 (17:13)
- Suite entière `npm test` sur d0fb3f9 (17:26:13 → 17:59:26) :
  - Vitest : `Test Files  29 passed (29)` · `Tests  527 passed (527)`
  - Jetons : `check-tokens : 51 fichier(s), aucune valeur arbitraire`
  - Playwright : `46 failed` · `55 skipped` · `1 did not run` · `525 passed (33.0m)`
  - Charge au départ { 7.01 10.96 17.87 } (sous 12 sur 5 minutes), puis 20 à 33 pendant la suite (appel Teams avec caméra, sauvegarde Backblaze : `ps`).
- Les 46 rouges, classés : 42 « carte pas prête en 5 s » (`lib/carte.ts:185`) et 2 autres attentes de carte prête écrites dans le test (`proches-fiables.spec.ts:383`, `recherche.spec.ts:201`) ; restent 2 minutages, `etats.spec.ts:34` (fond de secours, horloge simulée) et `proches-etats.spec.ts:190` (nombre de zones demandées avant « Retirer »). Tous viennent de tranches que je n'ai pas touchées, 45 sur 46 en bureau. **Aucun rouge dans `vie-locale.spec.ts`** : ses 52 tests joués sont verts, dont Montcher, AC-15 et AC-18 en bureau et au téléphone, et la fiche longue en bureau.
- Relance des 46, seuls, un à la fois (`--project=bureau --workers=1 <fichier:ligne>…`, puis le téléphone) : `45 passed (2.6m)` et `1 passed (4.6s)`, tous verts au premier essai (18:11-18:14).
- `1 did not run` = `chrome.spec.ts` (projet « limites », qui ne part que si tout le reste est vert). Joué seul (`--project=limites --no-deps`) : `1 passed (14.1s)`.
- Un passage `--last-failed --workers=1`, lancé pour relancer les 46, a rejoué toute la suite. Je l'ai arrêté à 169 verts et 0 rouge (sortie gardée dans le même fichier).
- Le test instable connu `telephone-feuille.spec.ts:341` [mobile] est vert dans cette suite.

## Décisions prises à la place de Vincent
- Décision : l'attente de la correction 2 vise la ligne « Restaurants » du bloc (le `dl > div` qui commence par « Restaurants », visible), avec le sélecteur que le test lit déjà (`textesBruts`), plutôt qu'un texte qui porte sa valeur (« Restaurants : 9 800 »). La consigne interdit de toucher aux valeurs attendues, et attendre une valeur la vérifierait deux fois. Coût si c'est faux : nul pour Vincent (test seulement).
- Décision : la contre-épreuve attend la carte 30 s au lieu de 5 s, pour que la charge de la machine ne masque pas ce qu'elle mesure (c'est une copie hors de la suite, qui ne remplace pas le test). Coût si c'est faux : aucun.
- Décision : les cinq essais « de suite » sont ceux du calme (18:14-18:15). Les essais faits pendant l'appel vidéo sont tous gardés dans la même preuve, avec leur cause. Coût si c'est faux : nul, rien n'est caché.

## Fichiers touchés hors de la liste
- Aucun fichier de code ni de test en dehors de la consigne.
- Preuves dans `captures/` : `corrections-1-preuve.txt`, `corrections-1-preuve.mjs`, `corrections-1-bompas-1440x900.jpg`, `corrections-1-bompas-390x844.jpg`, `corrections-1-e2e-phrase.txt`, `corrections-1-831-essais.txt`, `corrections-1-contre-epreuve.spec.ts`, `corrections-1-contre-epreuve.config.ts`, `corrections-1-contre-epreuve.txt`, `corrections-1-suite.txt`.
- Leçons : une ligne « Revu le 2026-12-15 » ajoutée à deux notes de `docs/solutions/` (voir plus bas) ; `docs/solutions/README.md` a été régénéré par le crochet.

## Tests existants modifiés
- `src/domain/vieLocale.test.ts` — test « H221 : la phrase des limites, mot pour mot… » : texte attendu « Commerces, restaurants et services : » → « Commerces, restaurants traditionnels (hors restauration rapide) et services : » ; rien d'autre. Raison : H221 amendée le 2026-12-15, décision de Vincent.
- `tests/e2e/vie-locale.spec.ts` — constante `LIMITES_VIE` (l. 643-644), lue par AC-15, AC-18 et le test de Montcher : même changement, seul le texte attendu bouge. Raison : H221 amendée le 2026-12-15, décision de Vincent.
- `tests/e2e/vie-locale.spec.ts` — test « fiche longue en bureau (1 440 × 700) … » (l. 896, l. 897 depuis la correction 2) : expression `/^Commerces, restaurants et services/` → `/^Commerces, restaurants traditionnels \(hors restauration rapide\) et services/`. Raison : H221 amendée le 2026-12-15, décision de Vincent.
- `tests/e2e/vie-locale.spec.ts` — test « R69 : fiche de Montcher… » (l. 831) : une ligne d'attente ajoutée (l. 835) avant la lecture de la fiche ; aucune valeur attendue changée, rien retiré. Raison : attente du fichier avant la lecture, signalé par la simplification et son vérificateur.

## Leçons écrites
- `docs/solutions/2026-11-27-attendre-une-machine-calme-lire-la-bonne-charge.md` — « Revu le 2026-12-15 » : pendant un appel vidéo, une charge sous 12 au départ ne suffit pas (36 « carte pas prête » sur 75 passages d'un test seul, 46 rouges dans la suite) ; l'appel fini, tout est vert. Si `ps` montre un appel vidéo, attendre sa fin.
- `docs/solutions/2026-10-15-suite-instable-port-4173-et-machine-saturee.md` — « Revu le 2026-12-15 » : relancer les rouges par `fichier:ligne`, projet par projet, et non `--last-failed`, qui a rejoué les 627 tests en Playwright 1.63 ; arrêter un `playwright test` par `kill -INT` (un `kill` simple a laissé son serveur Vite sur le port 4173).
