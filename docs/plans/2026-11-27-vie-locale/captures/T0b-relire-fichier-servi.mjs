// Tâche 0b de vie-locale (script de preuve) : le fichier servi public/data/vie-locale.json, relu par la fonction de la
// page (`lireVieLocale` de src/domain/vieLocale.ts), et les valeurs des 7 communes du plan, prises par code INSEE.
// Usage : node docs/plans/2026-11-27-vie-locale/captures/T0b-relire-fichier-servi.mjs
import { readFileSync } from 'node:fs';
import { lireVieLocale } from '../../../../src/domain/vieLocale.ts';

const lire = (chemin) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
const json = lire('../../../../public/data/vie-locale.json');
const carte = lire('../../../../public/data/communes.json');
const nom = new Map(carte.communes.map((c) => [c[0], c[1]]));
const lu = lireVieLocale(json);

console.log(`clés du fichier : ${Object.keys(json).join(', ')}`);
console.log(`communes lues : ${lu.valeurs.size} ; communes de la carte : ${carte.communes.length} ; toutes présentes : ${carte.communes.every((c) => lu.valeurs.has(c[0]))}`);
console.log(`âge moyen des Français (age_france) : ${lu.ageFrance}`);
// Auch, Le Havre, Les Sables-d'Olonne, Mende, Chamonix-Mont-Blanc, Saint-Véran, Bordeaux, puis un village sans habitant.
for (const code of ['32013', '76351', '85194', '48095', '74056', '05157', '33063', '55039']) {
  console.log(`${code} ${nom.get(code)} : ${JSON.stringify(lu.valeurs.get(code))}`);
}
