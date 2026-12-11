const origin = "https://krakra007.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (status: number, data: unknown) => Response.json(data, { status, headers });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST requis." });
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return reply(401, { error: "Connecte-toi à SimpleBrain." });
  const env = (key: string) => Deno.env.get(key);
  const owner = env("RAG_OWNER_ID");
  const ragKey = env("RAG_SECRET_KEY");
  const embeddingKey = env("OPENAI_API_KEY");
  const authKey = env("SUPABASE_ANON_KEY");
  const authUrl = env("SUPABASE_URL");
  if (!owner || !ragKey || !embeddingKey || !authKey || !authUrl)
    return reply(503, { error: "Configuration serveur du RAG incomplète." });
  try {
    const auth = await fetch(authUrl + "/auth/v1/user", { headers: { authorization, apikey: authKey } });
    if (!auth.ok) return reply(401, { error: "Session à renouveler." });
    if ((await auth.json()).id !== owner) return reply(403, { error: "Bibliothèque privée." });
    const body = await req.json().catch(() => null);
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    if (!question || question.length > 4000) return reply(400, { error: "Question attendue (1 à 4 000 caractères)." });
    const semanticQuestion = typeof body?.semanticQuestion === "string" ? body.semanticQuestion.trim() : question;
    const book = typeof body?.book === "string" ? body.book.trim() : "";
    if (!semanticQuestion || semanticQuestion.length > 4000 || book.length > 400) return reply(400, { error: "Recherche trop longue." });
    const embedding = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { Authorization: "Bearer " + embeddingKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "text-embedding-3-small", dimensions: 768, input: semanticQuestion }),
    });
    if (!embedding.ok) return reply(502, { error: "Vectorisation indisponible.", upstream_status: embedding.status });
    const vector = (await embedding.json()).data?.[0]?.embedding;
    if (!Array.isArray(vector) || vector.length !== 768) return reply(502, { error: "Vecteur incomplet." });
    const result = await fetch("https://ndxmprujcanaqpdxsyyp.supabase.co/rest/v1/rpc/recherche_biologie_v2", {
      method: "POST",
      headers: { apikey: ragKey, "Content-Type": "application/json" },
      body: JSON.stringify({ question_vector: JSON.stringify(vector), mots_cles: question, livre: book || null }),
    });
    if (!result.ok) return reply(502, { error: "Recherche documentaire indisponible.", upstream_status: result.status });
    const passages = await result.json();
    if (!Array.isArray(passages)) return reply(502, { error: "Résultat documentaire inattendu." });
    return reply(200, { passages, retrievalVersion: 2 });
  } catch {
    return reply(502, { error: "Connexion au service de recherche interrompue." });
  }
});
