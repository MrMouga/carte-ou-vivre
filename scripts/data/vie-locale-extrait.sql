-- Extrait des temps d'accès à la culture et aux soins (tranche vie locale, tâche 0a ; D10, H214, H216, H219).
-- Copie adaptée de services-extrait.sql (qui ne change pas) : mêmes fichiers, mêmes contrôles, 18 autres sortes.
--
-- Source : Insee, « Données sur la localisation et l'accès de la population aux équipements » (data.gouv.fr, jeu
-- 67fe0fe2423db9c4a05d8ced, Licence Ouverte 2.0), 13 fichiers régionaux de métropole (14,45 Go), lus à distance sans
-- être téléchargés. Une ligne du fichier = un carreau de 200 m habité (`idSrc`), la commune qu'il couvre (`depcom`), la
-- population de la commune dans le carreau (`pop`), un type d'équipement (`typeeq_id`) et la durée en voiture vers le plus
-- proche (`duree`, minutes). Un carreau à cheval sur plusieurs IRIS d'une commune (`iris`) a une ligne par IRIS : ce sont
-- des parts à additionner (leçon du 2026-11-24), d'où une ligne par part dans l'extrait.
--
-- Prérequis : python3 -I scripts/data/sources.py --services (contrôle les 13 fichiers publiés et écrit leurs adresses
-- dans data-raw/services-sources.info.json ; une lecture différente de celle retenue l'arrête et ce fichier n'est pas écrit).
-- Lancé depuis la racine du dépôt par le CLI DuckDB 2.0.0 gardé dans un dossier temporaire, jamais installé (D11 de
-- services) :
--   <dossier>/duckdb -no-agent -batch -cmd "SET extension_directory='<dossier>/ext'" -f scripts/data/vie-locale-extrait.sql
--
-- Aucune règle ici (filtrer, regrouper, noter) ; les règles sont dans le script de la tâche 0c.
-- Sortie (data-raw/, non versionné) :
--   vie-locale-carreaux.csv.gz : une ligne par (depcom, iris, idSrc) avec sa population `pop`, une colonne par sorte de
--     H214 (6 de culture, 12 de soins), la durée telle que publiée (non arrondie), vide quand le fichier n'a pas de ligne
--     pour cette sorte ; la population d'une commune dans un carreau est la somme de ses lignes (une par IRIS). Même ordre
--     des lignes que services-carreaux.csv.gz (depcom, idSrc, iris).
-- Contrôles (arrêt sinon) : 13 fichiers notés ; au moins 6 Gio libres avant chaque région ; une seule population par
-- commune, IRIS et carreau ; une seule ligne par commune, IRIS, carreau et sorte ; chaque (commune, IRIS, carreau) dans une
-- seule région. Affiché sans arrêt : les carreaux d'une commune à cheval sur plusieurs IRIS, ceux dont les parts n'ont
-- pas toutes la même population ou la même durée, et le nombre de lignes avec un temps pour chaque sorte : une sorte à
-- zéro ligne est « sans temps » chez l'Insee (H216).
.bail on
LOAD httpfs;
SET memory_limit = '5GB';
SET temp_directory = 'data-raw/vie-locale-extrait.tmp';
SET preserve_insertion_order = false;

CREATE TABLE fichiers AS SELECT unnest(fichiers, recursive := true) FROM read_json('data-raw/services-sources.info.json');
SELECT count(*) AS fichiers_notes, sum(octets) AS octets,
       CASE WHEN count(*) <> 13 THEN error('ARRET : ' || count(*) || ' fichiers notés au lieu de 13') END AS controle
  FROM fichiers;
SELECT lu_le AS sources_lues_le FROM read_json('data-raw/services-sources.info.json');

-- Les 18 sortes de H214 qui ont (ou devraient avoir) un temps. Culture : F303 cinéma, F307 bibliothèque, F315 arts du
-- spectacle, F312 exposition et médiation culturelle, F305 conservatoire, F313 espace remarquable et patrimoine.
-- Soins : D307 pharmacie, D302 laboratoire, D270 ophtalmologue, D276 gynécologue, D266 cardiologue, D267 dermatologue,
-- D272 pédiatre, D274 radiologue, D269 psychiatre, D271 ORL, D268 gastro-entérologue, D273 pneumologue.
CREATE MACRO lire_region(u) AS TABLE
  SELECT depcom, iris, idSrc, pop, typeeq_id, duree
    FROM read_parquet(u)
   WHERE typeeq_id IN ('F303', 'F307', 'F315', 'F312', 'F305', 'F313',
                       'D307', 'D302', 'D270', 'D276', 'D266', 'D267', 'D272', 'D274', 'D269', 'D271', 'D268', 'D273');

-- r = les lignes d'une région (remplacée à chaque région) ; les macros sont vérifiées à leur création.
SET VARIABLE region = '';
CREATE TEMP TABLE r (depcom VARCHAR, iris VARCHAR, idSrc VARCHAR, pop DOUBLE, typeeq_id VARCHAR, duree DOUBLE);
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"

-- Une ligne par commune, IRIS et carreau ; les comptes servent aux contrôles (any_value = la seule valeur, contrôlée à
-- la fin).
CREATE MACRO carreaux_de_r() AS TABLE
  SELECT getvariable('region') AS region, depcom, iris, idSrc, any_value(pop) AS pop,
         count(DISTINCT pop) AS n_pop, count(*) FILTER (WHERE pop IS NULL) AS pop_vides,
         count(*) - count(DISTINCT typeeq_id) AS lignes_en_trop,
         any_value(duree) FILTER (WHERE typeeq_id = 'F303') AS F303,
         any_value(duree) FILTER (WHERE typeeq_id = 'F307') AS F307,
         any_value(duree) FILTER (WHERE typeeq_id = 'F315') AS F315,
         any_value(duree) FILTER (WHERE typeeq_id = 'F312') AS F312,
         any_value(duree) FILTER (WHERE typeeq_id = 'F305') AS F305,
         any_value(duree) FILTER (WHERE typeeq_id = 'F313') AS F313,
         any_value(duree) FILTER (WHERE typeeq_id = 'D307') AS D307,
         any_value(duree) FILTER (WHERE typeeq_id = 'D302') AS D302,
         any_value(duree) FILTER (WHERE typeeq_id = 'D270') AS D270,
         any_value(duree) FILTER (WHERE typeeq_id = 'D276') AS D276,
         any_value(duree) FILTER (WHERE typeeq_id = 'D266') AS D266,
         any_value(duree) FILTER (WHERE typeeq_id = 'D267') AS D267,
         any_value(duree) FILTER (WHERE typeeq_id = 'D272') AS D272,
         any_value(duree) FILTER (WHERE typeeq_id = 'D274') AS D274,
         any_value(duree) FILTER (WHERE typeeq_id = 'D269') AS D269,
         any_value(duree) FILTER (WHERE typeeq_id = 'D271') AS D271,
         any_value(duree) FILTER (WHERE typeeq_id = 'D268') AS D268,
         any_value(duree) FILTER (WHERE typeeq_id = 'D273') AS D273
    FROM r GROUP BY depcom, iris, idSrc;
CREATE TABLE carreaux AS FROM carreaux_de_r() LIMIT 0;

-- Avant chaque région : l'heure, la place libre (df, en Kio, écrite par .shell) et l'arrêt sous 6 Gio. La commande de
-- .shell est une seule chaîne entre guillemets, passée telle quelle au shell (leçon du 2026-11-24 : écrite `sh -c "…"`,
-- elle perd ses options et df compte en blocs de 512 octets).
CREATE MACRO debut_region() AS TABLE
  SELECT getvariable('region') AS region, strftime(get_current_timestamp(), '%H:%M:%S') AS debut,
         round(k / 1048576, 1) AS gio_libres,
         CASE WHEN k < 6 * 1048576 THEN error('ARRET : moins de 6 Gio libres avant la région ' || getvariable('region')) END AS controle
    FROM read_csv('data-raw/vie-locale-extrait.libre', header = false, columns = {'k': 'BIGINT'});
CREATE MACRO fin_region() AS TABLE
  SELECT getvariable('region') AS region, strftime(get_current_timestamp(), '%H:%M:%S') AS fin,
         (SELECT count(*) FROM r) AS lignes_lues, (SELECT count(*) FROM carreaux WHERE region = getvariable('region')) AS carreaux;

.mode box
SELECT strftime(get_current_timestamp(), '%H:%M:%S') AS debut_extraction;

SET VARIABLE region = '11';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '24';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '27';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '28';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '32';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '44';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '52';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '53';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '75';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '76';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '84';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '93';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();

SET VARIABLE region = '94';
SET VARIABLE url = (SELECT url FROM fichiers WHERE region = getvariable('region'));
.shell "df -k data-raw | awk 'NR==2 {print $4}' > data-raw/vie-locale-extrait.libre"
FROM debut_region();
CREATE OR REPLACE TEMP TABLE r AS FROM lire_region(getvariable('url'));
INSERT INTO carreaux FROM carreaux_de_r();
FROM fin_region();
DROP TABLE r;

-- Contrôles.
SELECT count(DISTINCT region) AS regions, count(*) AS lignes, count(DISTINCT depcom) AS communes,
       count(*) FILTER (WHERE n_pop <> 1 OR pop_vides > 0) AS plus_d_une_population,
       count(*) FILTER (WHERE lignes_en_trop > 0) AS plus_d_une_ligne_par_sorte,
       count(*) - count(DISTINCT (depcom, iris, idSrc)) AS dans_deux_regions,
       CASE WHEN count(DISTINCT region) <> 13 THEN error('ARRET : ' || count(DISTINCT region) || ' régions lues au lieu de 13')
            WHEN count(*) FILTER (WHERE n_pop <> 1 OR pop_vides > 0) > 0 THEN error('ARRET : plus d''une population (ou aucune) pour une commune, un IRIS et un carreau')
            WHEN count(*) FILTER (WHERE lignes_en_trop > 0) > 0 THEN error('ARRET : plus d''une ligne pour une commune, un IRIS, un carreau et une sorte')
            WHEN count(*) <> count(DISTINCT (depcom, iris, idSrc)) THEN error('ARRET : une commune, un IRIS et un carreau dans deux régions')
       END AS controle
  FROM carreaux;
-- Information : les parts d'un carreau (une par IRIS de la commune).
SELECT count(*) AS communes_carreaux, count(*) FILTER (WHERE parts > 1) AS a_plusieurs_iris, max(parts) AS parts_au_plus,
       count(*) FILTER (WHERE pops > 1) AS parts_de_populations_differentes,
       count(*) FILTER (WHERE durees > 1) AS parts_de_durees_differentes,
       round(sum(pop_parts)) AS pop_toutes_parts, round(sum(pop_une_part)) AS pop_une_part_par_carreau
  FROM (SELECT depcom, idSrc, count(*) AS parts, count(DISTINCT pop) AS pops, sum(pop) AS pop_parts, any_value(pop) AS pop_une_part,
               count(DISTINCT (F303, F307, F315, F312, F305, F313,
                               D307, D302, D270, D276, D266, D267, D272, D274, D269, D271, D268, D273)) AS durees
          FROM carreaux GROUP BY depcom, idSrc);

COPY (SELECT depcom, iris, idSrc, pop, F303, F307, F315, F312, F305, F313,
             D307, D302, D270, D276, D266, D267, D272, D274, D269, D271, D268, D273
        FROM carreaux ORDER BY depcom, idSrc, iris)
  TO 'data-raw/vie-locale-carreaux.csv.gz' (HEADER, COMPRESSION gzip);

-- Relecture du fichier écrit.
CREATE TABLE relu AS
  FROM read_csv('data-raw/vie-locale-carreaux.csv.gz', header = true, types = {'depcom': 'VARCHAR', 'iris': 'VARCHAR', 'idSrc': 'VARCHAR'});
SELECT count(*) AS lignes_relues, count(DISTINCT depcom) AS communes_relues, round(sum(pop)) AS pop_relue FROM relu;
-- H216, sans arrêt : pour chaque sorte, les lignes et les communes qui ont un temps ; zéro ligne = sorte « sans temps ».
SELECT unnest(['F303 cinéma', 'F307 bibliothèque', 'F315 arts du spectacle', 'F312 exposition', 'F305 conservatoire',
               'F313 patrimoine', 'D307 pharmacie', 'D302 laboratoire', 'D270 ophtalmologue', 'D276 gynécologue',
               'D266 cardiologue', 'D267 dermatologue', 'D272 pédiatre', 'D274 radiologue', 'D269 psychiatre',
               'D271 ORL', 'D268 gastro-entérologue', 'D273 pneumologue']) AS sorte,
       unnest([count(F303), count(F307), count(F315), count(F312), count(F305), count(F313),
               count(D307), count(D302), count(D270), count(D276), count(D266), count(D267), count(D272), count(D274),
               count(D269), count(D271), count(D268), count(D273)]) AS lignes_avec_un_temps,
       unnest([count(DISTINCT depcom) FILTER (WHERE F303 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE F307 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE F315 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE F312 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE F305 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE F313 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D307 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D302 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D270 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D276 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D266 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D267 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D272 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D274 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D269 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D271 IS NOT NULL),
               count(DISTINCT depcom) FILTER (WHERE D268 IS NOT NULL), count(DISTINCT depcom) FILTER (WHERE D273 IS NOT NULL)]) AS communes_avec_un_temps
  FROM relu;
SELECT strftime(get_current_timestamp(), '%H:%M:%S') AS fin_extraction;
