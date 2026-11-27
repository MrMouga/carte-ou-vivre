// Tâche 0c de vie-locale (script de preuve) : le fichier servi public/data/vie-locale.json, relu par la fonction de la
// page (`lireVieLocale` de src/domain/vieLocale.ts) : les six valeurs des 7 communes du plan, des 4 communes du Cantal
// recalées (D11) et d'un village sans habitant, prises par code INSEE, et les comptes de culture et de soins.
// Usage : node docs/plans/2026-11-27-vie-locale/captures/T0c-relire-fichier-servi.mjs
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
// Auch, Le Havre, Les Sables-d'Olonne, Mende, Chamonix-Mont-Blanc, Saint-Véran, Bordeaux ; les 4 communes du Cantal et
// la commune dont elles sont issues (15141) ; un village sans habitant ; Île-de-Sein (aucun carreau chez l'Insee) et
// Île-de-Batz (aucun soin joignable par la route) ; puis les témoins de mesures.md (Paris, Lyon, Marseille, Toulouse,
// Nantes, Rennes, La Rochelle, Tende).
for (const code of ['32013', '76351', '85194', '48095', '74056', '05157', '33063', '15031', '15035', '15047', '15171', '15141', '55039', '29083', '29082',
  '75056', '69123', '13055', '31555', '44109', '35238', '17300', '06163']) {
  console.log(`${code} ${nom.get(code)} : ${JSON.stringify(lu.valeurs.get(code))}`);
}
for (const cle of ['culture', 'soins']) {
  const notes = [...lu.valeurs.values()].map((v) => v[cle]);
  const avec = notes.filter((n) => n !== null);
  const auMoins = (seuil) => avec.filter((n) => n >= seuil).length;
  console.log(`${cle} : ${avec.length} communes avec une note, ${notes.length - avec.length} sans ; à 0 : ${avec.filter((n) => n === 0).length} ; au moins 30 : ${auMoins(30)} ; au moins 60 : ${auMoins(60)} ; au moins 75 : ${auMoins(75)} ; de ${Math.min(...avec)} à ${Math.max(...avec)}`);
}
