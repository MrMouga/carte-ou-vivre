// Tâche 0d de vie-locale (script jetable de mesure) : les listes du tableau de crédibilité, sur les vrais fichiers de
// public/data/, par le code de la page (`evaluer` et son tri, `communeDeLigne`, `joindreAchats`, `lireVieLocale`).
//
// La page ne sait pas encore filtrer sur la vie locale (tâche 1) : les communes sont d'abord écartées d'après les valeurs
// du fichier (R68 : note >= niveau ; une commune sans chiffre passe ; une commune sans habitant ne passe jamais), puis
// classées par `evaluer` (un filtre ne change ni les scores ni l'ordre : rangs refaits sur celles qui restent).
//
// 1. Les six valeurs des 7 communes connues.
// 2. Avec « Diversifiée » (75) sur les commerces et les services, « 10 » sur les restaurants et « Bonne » (75) sur les
//    soins : (a) au prix de départ (/?loyer=1200), les 10 premières ; (b) loyer « Sans limite » (pas de classement) : le
//    nombre de communes qui restent et les 10 moins peuplées.
// 3. Parmi les communes de moins de 500 habitants, les 1 % de valeurs les plus hautes de chaque réglage (âge : les plus
//    jeunes), à égalité les moins peuplées d'abord ; les 3 moins peuplées de chaque lot.
// 4. « Soins ou culture à 100 dans un village » (le risque de la spec) : les communes à 100, par taille.
//
// Usage (depuis la racine) : node docs/plans/2026-11-27-vie-locale/captures/T0d-listes.mjs <sortie.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const RACINE = new URL('../../../../', import.meta.url).pathname;
const lire = (f) => JSON.parse(readFileSync(`${RACINE}public/data/${f}`, 'utf8'));

// Vite ne sert ici qu'à charger les modules TypeScript de src/domain/ (imports sans extension) : pas de page, pas de pré-empaquetage.
const serveur = await createServer({ root: RACINE, configFile: false, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false } });
const { communeDeLigne, evaluer, REGLAGES_DEPART } = await serveur.ssrLoadModule('/src/domain/score.ts');
const { joindreAchats, PRIX_DEPART } = await serveur.ssrLoadModule('/src/domain/prix.ts');
const { lireVieLocale } = await serveur.ssrLoadModule('/src/domain/vieLocale.ts');

const communes = joindreAchats(lire('communes.json').communes.map(communeDeLigne), lire('achat.json'));
const vie = lireVieLocale(lire('vie-locale.json'));
const v = (code) => vie.valeurs.get(code);
const age = (d) => (d == null ? 'pas de chiffre' : (d / 10).toFixed(1).replace('.', ','));
const six = (code) => {
  const x = v(code);
  return `commerces ${x.commerces} · restaurants ${x.restaurants} · services ${x.services} · culture ${x.culture} · soins ${x.soins} · âge ${age(x.age)}`;
};
const ligne = (c) => `${c.nom} (${c.dep}, ${c.code}) · ${c.population} hab. · ${c.typeEnv} · ${six(c.code)}`;
const out = [];
const json = {};

out.push('## 1. Les 7 communes connues (valeurs servies, lues par lireVieLocale)');
const CONNUES = ['32013', '76351', '85194', '48095', '74056', '05157', '33063'];
const parCode = new Map(communes.map((c) => [c.code, c]));
json.connues = CONNUES.map((code) => ({ code, nom: parCode.get(code).nom, population: parCode.get(code).population, ...v(code) }));
for (const code of CONNUES) out.push(ligne(parCode.get(code)));

// R68 : une ligne cochée laisse passer une commune sans chiffre, jamais une commune sans habitant.
const NIVEAUX = { commerces: 75, services: 75, restaurants: 10, soins: 75 };
const passeVie = (c) => {
  if (c.population === 0) return false;
  const x = v(c.code);
  return Object.entries(NIVEAUX).every(([cle, seuil]) => x[cle] == null || x[cle] >= seuil);
};
const restent = communes.filter(passeVie);
const sansChiffre = restent.filter((c) => Object.keys(NIVEAUX).some((cle) => v(c.code)[cle] == null));

out.push('\n## 2. Extrêmes : commerces « Diversifiée » (75), services « Diversifiée » (75), restaurants « 10 », soins « Bonne » (75)');
out.push(`communes qui passent les quatre lignes : ${restent.length} sur ${communes.length} (dont ${sansChiffre.length} passent sans chiffre sur une ligne : ${sansChiffre.map((c) => c.nom).join(', ') || 'aucune'})`);
for (const [cle, seuil] of Object.entries(NIVEAUX)) {
  out.push(`  seule, la ligne ${cle} >= ${seuil} garde ${communes.filter((c) => c.population !== 0 && (v(c.code)[cle] == null || v(c.code)[cle] >= seuil)).length} communes`);
}

out.push('\n### 2a. Au prix de départ (/?loyer=1200, 52 m², louer un appartement) : les 10 premières de la liste');
const depart = evaluer(communes, REGLAGES_DEPART, [], PRIX_DEPART);
const liste = depart.classement.filter((e) => passeVie(e.commune));
out.push(`classement de départ : ${depart.classement.length} communes classées ; avec les quatre lignes : ${liste.length}`);
json.premieres = [];
liste.slice(0, 10).forEach((e, i) => {
  out.push(`${i + 1}. ${e.commune.nom} (${e.commune.dep}, ${e.commune.code}) · score ${Math.round(e.score)} · ${e.valeurPrix} € · ${e.commune.population} hab. · ${e.commune.typeEnv} · ${six(e.commune.code)} · rang sans les quatre lignes : ${e.rang}`);
  json.premieres.push({ code: e.commune.code, nom: e.commune.nom, dep: e.commune.dep, population: e.commune.population, loyer: e.valeurPrix, ...v(e.commune.code) });
});

out.push('\n### 2b. Loyer « Sans limite » : la page n\'a pas de classement');
const sans = evaluer(communes, { ...REGLAGES_DEPART, loyer: null }, [], PRIX_DEPART);
out.push(`evaluer, loyer null : actif ${sans.actif}, classement ${sans.classement.length} ; communes qui restent (les quatre lignes) : ${restent.length}`);
out.push('les 10 moins peuplées de celles qui restent (à égalité, ordre du code) :');
json.moinsPeuplees = [];
[...restent].sort((a, b) => a.population - b.population || a.code.localeCompare(b.code)).slice(0, 10).forEach((c, i) => {
  out.push(`${i + 1}. ${ligne(c)}`);
  json.moinsPeuplees.push({ code: c.code, nom: c.nom, dep: c.dep, population: c.population, ...v(c.code) });
});
out.push('par taille, celles qui restent : ' + [[0, 500], [500, 1000], [1000, 2000], [2000, 5000], [5000, 20000], [20000, 1e9]]
  .map(([a, b]) => `${a}-${b === 1e9 ? '…' : b} hab. : ${restent.filter((c) => c.population >= a && c.population < b).length}`).join(' ; '));

out.push('\n## 3. Communes de moins de 500 habitants : les 1 % de valeurs les plus hautes par réglage (âge : les plus jeunes)');
const petites = communes.filter((c) => c.population != null && c.population > 0 && c.population < 500);
out.push(`communes de 1 à 499 habitants : ${petites.length}`);
json.petites = {};
for (const cle of ['commerces', 'restaurants', 'services', 'culture', 'soins', 'age']) {
  const avec = petites.filter((c) => v(c.code)[cle] != null);
  const sens = cle === 'age' ? 1 : -1;
  const tri = [...avec].sort((a, b) => sens * (v(a.code)[cle] - v(b.code)[cle]) || a.population - b.population || a.code.localeCompare(b.code));
  const k = Math.round(avec.length / 100);
  const lot = tri.slice(0, k);
  const borne = v(lot[lot.length - 1].code)[cle];
  const auDela = avec.filter((c) => (cle === 'age' ? v(c.code)[cle] <= borne : v(c.code)[cle] >= borne)).length;
  const fmt = (x) => (cle === 'age' ? age(x) : x);
  out.push(`\n### ${cle} — ${avec.length} communes avec un chiffre ; 1 % = ${k} communes ; de ${fmt(v(lot[0].code)[cle])} à ${fmt(borne)} (${auDela} communes ${cle === 'age' ? 'à cet âge ou moins' : 'à cette valeur ou plus'})`);
  const repartition = new Map();
  for (const c of lot) repartition.set(v(c.code)[cle], (repartition.get(v(c.code)[cle]) ?? 0) + 1);
  out.push('valeurs du lot : ' + [...repartition].sort((a, b) => sens * (a[0] - b[0])).slice(0, 12).map(([val, n]) => `${fmt(val)} × ${n}`).join(' ; ') + (repartition.size > 12 ? ' ; …' : ''));
  out.push('les 3 premières du lot (valeur la plus haute, à égalité la moins peuplée) :');
  lot.slice(0, 3).forEach((c) => out.push(`  ${ligne(c)}`));
  out.push('les 3 moins peuplées du lot :');
  const moins = [...lot].sort((a, b) => a.population - b.population || sens * (v(a.code)[cle] - v(b.code)[cle]) || a.code.localeCompare(b.code)).slice(0, 3);
  moins.forEach((c) => out.push(`  ${ligne(c)}`));
  json.petites[cle] = { avec: avec.length, k, premiere: v(lot[0].code)[cle], borne, auDela,
    premieres: lot.slice(0, 3).map((c) => ({ code: c.code, nom: c.nom, dep: c.dep, population: c.population, ...v(c.code) })),
    moinsPeuplees: moins.map((c) => ({ code: c.code, nom: c.nom, dep: c.dep, population: c.population, ...v(c.code) })) };
}

out.push('\n## 4. « Soins ou culture à 100 dans un village » (le risque de la spec)');
json.cent = {};
for (const cle of ['culture', 'soins', 'commerces', 'services']) {
  const cent = communes.filter((c) => v(c.code)[cle] === 100);
  const tranche = (a, b) => cent.filter((c) => c.population >= a && c.population < b).length;
  out.push(`\n${cle} à 100 : ${cent.length} communes ; moins de 500 hab. : ${tranche(0, 500)} ; 500 à 1 999 : ${tranche(500, 2000)} ; 2 000 à 9 999 : ${tranche(2000, 10000)} ; 10 000 ou plus : ${tranche(10000, 1e9)}`);
  const max = Math.max(...petites.map((c) => v(c.code)[cle] ?? -1));
  out.push(`plus haute valeur sous 500 habitants : ${max} ; sous 2 000 habitants : ${Math.max(...communes.filter((c) => c.population > 0 && c.population < 2000).map((c) => v(c.code)[cle] ?? -1))}`);
  const moins = [...cent].sort((a, b) => a.population - b.population || a.code.localeCompare(b.code)).slice(0, 5);
  out.push('les 5 moins peuplées à 100 :');
  moins.forEach((c) => out.push(`  ${ligne(c)}`));
  json.cent[cle] = { n: cent.length, moins500: tranche(0, 500), moins: moins.map((c) => ({ code: c.code, nom: c.nom, dep: c.dep, population: c.population, ...v(c.code) })) };
  for (const seuil of [75, 90]) {
    const n = petites.filter((c) => (v(c.code)[cle] ?? -1) >= seuil).length;
    out.push(`moins de 500 habitants à ${seuil} ou plus : ${n} sur ${petites.length}`);
  }
}

console.log(out.join('\n'));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(json, null, 1) + '\n');
await serveur.close();
