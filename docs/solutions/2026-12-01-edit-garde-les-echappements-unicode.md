# Pour remettre de vrais accents à la place de codes Unicode échappés dans un fichier, passer par un texte sans accent : Edit réécrit sinon les mêmes codes
Étiquettes : outil, tests, build · Tranche : vie-locale · Source : tâche 1 de vie-locale (taches/T1.md), `src/domain/mairies.test.ts`

(« Code échappé » : barre oblique inverse, « u », quatre chiffres, comme « u00e9 » pour « é ». Cette note les écrit sans leur barre : voir la dernière ligne.)

**Problème** — Un constructeur coupé avait laissé, dans un fichier de tests qui écrit l'espace insécable par son code (u00a0), deux titres de tests et un commentaire entièrement en codes (« r·u00e9·sum·u00e9 » pour « résumé »). Les tests passaient, mais un titre ne se retrouvait plus par `grep "H213 —"` et le commentaire était illisible.
**Symptômes** — `git diff` montre des codes dans les seules lignes ajoutées ; Edit avec le même texte en vrais accents répond « old_string and new_string are exactly the same ».
**Ce qui n'a pas marché** — (1) Edit, codes → accents : refusé, « identiques » (l'outil compare les deux textes une fois décodés). (2) Edit avec un mot de plus pour qu'ils diffèrent : accepté, mais le texte écrit est de nouveau en codes (l'outil garde le style du passage qu'il remplace).
**Ce qui a marché** — Deux Edit : le passage en codes → un repère sans accent (`PLACEHOLDER_A`), puis le repère → le texte en vrais accents. Le second remplace un passage sans code, donc rien n'est recodé.
**Prévention** — règle de jugement : après un Edit dans un fichier qui contient de tels codes, relire les lignes écrites (`git diff`) ; chercher un test par son identifiant seul (`grep H213`), jamais par un texte accentué. Dans l'autre sens, un code tapé dans le contenu d'un Write arrive décodé dans le fichier (la première version de cette note a perdu ses exemples ainsi) : dans un document, le décrire en mots ; dans du code, préférer `String.fromCharCode(0xa0)`.
