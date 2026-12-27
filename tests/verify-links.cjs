const vm=require('node:vm'),assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/../supabase/functions/verify-links/index.js','utf8');
let handler,hits=[];
const env={ALLOWED_USER_ID:'owner',SUPABASE_URL:'https://mock.invalid',SUPABASE_ANON_KEY:'test'};
const server={URL,Response,AbortSignal,TextDecoder,Deno:{serve:f=>handler=f,env:{get:k=>env[k]}},fetch:async(url,options)=>{
 if(url.startsWith(env.SUPABASE_URL))return Response.json({id:options.headers.authorization});
 hits.push(url);
 assert.equal(options.redirect,'manual');
 const path=new URL(url).pathname;
 if(path==='/timeout')throw Error('timeout');
 if(path==='/redirect')return Response.redirect('https://fr.wikipedia.org/ok');
 if(path==='/outside')return Response.redirect('https://example.invalid/');
 if(path==='/loop')return Response.redirect(url);
 if(path==='/empty')return new Response(null,{status:204});
 if(path==='/pdf')return new Response('%PDF-1.6',{headers:{'content-type':'application/pdf'}});
 return new Response('<title>'+({'/soft':'Page introuvable','/bot':'Just a moment'}[path]||'Titre')+'</title>',{status:Number(path.slice(1))||200,headers:{'content-type':'text/html'}});
}};
vm.runInNewContext(src,server);
const request=(urls,authorization='owner')=>handler(new Request('https://mock.invalid',{method:'POST',headers:{authorization},body:JSON.stringify({urls})}));
(async()=>{
 const root='https://fr.wikipedia.org/';
 assert.equal((await request([],'other')).status,403);
 assert.equal((await request(Array(9).fill(root))).status,400);
 for(const [paths,expected] of [
 [['ok','redirect','404','403','410','timeout','outside','loop'],[true,true,false,null,false,null,null,false]],
 [['bot','soft','login','pdf','empty'],[null,false,null,true,null]]
 ]){
  const res=await request(paths.map(p=>root+p));
  assert.deepEqual((await res.json()).valid,expected);
 }
 const rejected=await request(['https://wikipedia.org.invalid/','http://fr.wikipedia.org/','https://fr.wikipedia.org:8443/','https://user@fr.wikipedia.org/','bad']);
 assert.deepEqual((await rejected.json()).valid,[null,false,false,false,false]);
 assert(hits.every(url=>url.startsWith(root)));
 const sites=['www.bioutils.ch','theory.labster.com','www.univ-tours.fr','lycee.ac-reunion.fr'];
 const four=await request(sites.map(h=>'https://'+h+'/exemple'));
 assert.deepEqual((await four.json()).valid,[true,true,true,true]);
 console.log('Vérification des liens réussie');
})().catch(err=>{console.error(err);process.exitCode=1});
