// Only public educational hosts. Recheck the destination on every redirect.
const hosts = new Set(`
bioutils.ch unige.ch labster.com univ-tours.fr ac-reunion.fr wikipedia.org wikimedia.org wikibooks.org wikiversity.org
nih.gov ncbi.nlm.nih.gov europepmc.org ebi.ac.uk uniprot.org rcsb.org pdb101.rcsb.org
nature.com science.org cell.com sciencedirect.com springer.com wiley.com oup.com
plos.org frontiersin.org mdpi.com biorxiv.org medrxiv.org arxiv.org doi.org
nejm.org thelancet.com bmj.com jamanetwork.com aacrjournals.org cancer.gov cancer.org
who.int cdc.gov fda.gov ema.europa.eu e-cancer.fr cancer.fr fondation-arc.org
inserm.fr pasteur.fr cnrs.fr curie.fr has-sante.fr ansm.sante.fr vidal.fr
ens-lyon.fr unisciel.fr sorbonne-universite.fr universite-paris-saclay.fr univ-tlse3.fr
openstax.org khanacademy.org genome.gov learn.genetics.utah.edu mit.edu harvard.edu
stanford.edu cam.ac.uk ox.ac.uk libretexts.org addgene.org neb.com biointeractive.org
universalis.fr britannica.com jove.com embl.org iupac.org acs.org rsc.org
`.trim().split(/\s+/));
function allowed(u) {
  if (u.protocol !== 'https:' || u.port || u.username || u.password || u.href.length > 2048) return false;
  return [...hosts].some(h => u.hostname === h || u.hostname.endsWith('.'+h));
}
// true = reachable, false = missing/invalid, null = inconclusive
async function accessible(raw) {
  try {
    let url;try{url=new URL(raw)}catch{return false}
    const signal = AbortSignal.timeout(5500);
    for(let i=0;i<5;i++){
      if(url.protocol!=='https:'||url.port||url.username||url.password)return false;
      if(!allowed(url))return null;
      const res = await fetch(url.href,{redirect:'manual',signal,headers:{
        'User-Agent':'SimpleBrain-LinkCheck/1.0 (+https://krakra007.github.io/simple-ia-chat/)',
        'Accept':'text/html,application/xhtml+xml,application/pdf,text/plain'
      }});
      try {
        if([301,302,303,307,308].includes(res.status)){
          const location=res.headers.get('location');
          if(!location)return false;
          url=new URL(location,url);
          continue;
        }
        if([404,410].includes(res.status)||/\/(404|not-found)([/.]|$)/i.test(url.pathname))return false;
        if(res.status!==200 || !res.body || /\/(login|signin|captcha)([/.]|$)/i.test(url.pathname))return null;
        const type=res.headers.get('content-type')||'';
        if(!/^(text\/(html|plain)|application\/(xhtml\+xml|pdf))\b/i.test(type))return null;
        const reader=res.body.getReader(),decoder=new TextDecoder();
        let sample='';
        try{
          while(sample.length<16384){
            const {done,value}=await reader.read();
            if(done)break;
            sample+=decoder.decode(value.subarray(0,16384-sample.length),{stream:true});
            if(/<\/title>/i.test(sample)||type.startsWith('application/pdf'))break;
          }
        }finally{reader.releaseLock()}
        if(type.startsWith('application/pdf'))return sample.startsWith('%PDF-');
        const title=sample.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'';
        if(/\b404\b|page not found|page introuvable/i.test(title)||/id=["']noarticletext/i.test(sample))return false;
        return !!sample.trim()&&!/access denied|accès refusé|just a moment|captcha|robot check|sign in|page indisponible|security check/i.test(title)
          && !/cf-chl-|challenge-platform/i.test(sample)?true:null;
      }finally{res.body?.cancel().catch(()=>{})}
    }
  }catch{return null}
  return false;
}
const origin='https://krakra007.github.io';
const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
Deno.serve(async req=>{
  const reply=(data,status=200)=>Response.json(data,{headers:cors,status});
  if(req.headers.get('origin') && req.headers.get('origin')!==origin)return reply({},403);
  if(req.method==='OPTIONS')return new Response(null,{headers:cors});
  if(req.method!=='POST')return reply({},405);
  const auth=req.headers.get('authorization'),owner=Deno.env.get('ALLOWED_USER_ID');
  if(!auth||!owner)return reply({},403);
  try{
    const user=await fetch(Deno.env.get('SUPABASE_URL')+'/auth/v1/user',{headers:{authorization:auth,apikey:Deno.env.get('SUPABASE_ANON_KEY')},signal:AbortSignal.timeout(3000)});
    if(!user.ok||(await user.json()).id!==owner)return reply({},403);
    const {urls}=await req.json();
    if(!Array.isArray(urls)||urls.length>8||urls.some(s=>typeof s!=='string'||s.length>2048))return reply({},400);
    return reply({valid:await Promise.all(urls.map(accessible))});
  }catch{return reply({},503)}
});
