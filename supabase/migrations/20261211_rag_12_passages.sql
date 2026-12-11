BEGIN;

CREATE OR REPLACE FUNCTION public.recherche_biologie_v2(
  question_vector extensions.vector(768),
  mots_cles text,
  livre text DEFAULT NULL
) RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = pg_catalog, public, extensions
AS $$
WITH cible AS MATERIALIZED (
  SELECT b.id, b.embedding FROM public.biologie_fragments b
  WHERE nullif(trim(livre), '') IS NOT NULL
    AND strpos(lower(b.fichier), lower(trim(livre))) > 0
),
globaux AS MATERIALIZED (
  SELECT b.id, b.embedding <=> question_vector AS distance
  FROM public.biologie_fragments b
  WHERE nullif(trim(livre), '') IS NULL AND question_vector IS NOT NULL
  ORDER BY b.embedding <=> question_vector LIMIT 100
),
locaux AS MATERIALIZED (
  SELECT id, embedding <=> question_vector AS distance FROM cible
  WHERE question_vector IS NOT NULL
  ORDER BY distance, id LIMIT 100
),
sem AS (
  SELECT id, row_number() OVER (ORDER BY distance,id) AS rang
  FROM (SELECT * FROM globaux UNION ALL SELECT * FROM locaux) x
),
lex_top AS MATERIALIZED (
  SELECT b.id, ts_rank_cd(to_tsvector('simple', b.texte),
    websearch_to_tsquery('simple', mots_cles)) AS poids
  FROM public.biologie_fragments b
  WHERE to_tsvector('simple', b.texte) @@ websearch_to_tsquery('simple', mots_cles)
    AND (nullif(trim(livre), '') IS NULL OR strpos(lower(b.fichier), lower(trim(livre))) > 0)
  ORDER BY poids DESC,b.id LIMIT 150
),
lex AS (
  SELECT id,row_number() OVER (ORDER BY poids DESC,id) AS rang FROM lex_top
),
notes AS (
  SELECT coalesce(s.id,l.id) AS id, l.id IS NOT NULL AS lexical,
    coalesce(1.0/(60+s.rang),0)+coalesce(1.0/(60+l.rang),0) AS score
  FROM sem s FULL JOIN lex l ON s.id=l.id
),
candidats AS (
  SELECT b.id,b.fichier,b.numero,b.unite,b.texte,n.score,n.lexical
  FROM notes n JOIN public.biologie_fragments b ON b.id=n.id
  WHERE length(trim(b.texte))>=80
),
uniques AS (
  SELECT DISTINCT ON (md5(texte)) * FROM candidats
  ORDER BY md5(texte),score DESC,id
),
pages AS (
  SELECT DISTINCT ON (fichier,unite,numero) * FROM uniques
  ORDER BY fichier,unite,numero,score DESC,id
),
classes AS (
  SELECT *,row_number() OVER (PARTITION BY fichier ORDER BY score DESC,id) AS rang_livre,
    max(score) OVER () AS meilleur
  FROM pages
)
SELECT jsonb_build_object('id',id,'fichier',fichier,'numero',numero,'unite',unite,'texte',texte,'score',score)
FROM classes
ORDER BY
  CASE WHEN nullif(trim(livre),'') IS NOT NULL THEN 0
       WHEN lexical AND score>=meilleur*0.40 AND rang_livre<=2 THEN 0
       ELSE 1 END,
  score DESC,id
LIMIT 12
$$;

REVOKE ALL ON FUNCTION public.recherche_biologie_v2(extensions.vector,text,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recherche_biologie_v2(extensions.vector,text,text) TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;

-- Test lexical en lecture seule : affiche les pages du livre demandé.
SELECT p->>'fichier' AS livre, p->>'numero' AS page_pdf,
       left(p->>'texte', 240) AS apercu
FROM public.recherche_biologie_v2(NULL,'senescence OR sénescence','Cancer Signaling') AS r(p);
