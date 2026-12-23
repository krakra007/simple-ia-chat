// Node.js 22+ · node tests/brainshift.cjs · aucun accès réseau
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[1].split('</script>')[0]
const init="window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:'mock'}}}}),onAuthStateChange(){}}})}\n window.calls=[];window.reason='stop';window.confirm=()=>true;window.alert=()=>{};\n window.fetch=async (url,o)=>{\n if(!url.endsWith('ai-proxy'))return Response.json({data:[]});\n const {body}=JSON.parse(o.body);calls.push(body);\n if(reason==='fail')return Response.json({error:{message:'failure'}},{status:500});\n if(reason==='eof')return new Response('data: {\"choices\":[{\"delta\":{\"content\":\"fragment\"}}]}\\n\\n');\n return Response.json({id:'sim',choices:[{message:{content:'réponse'},finish_reason:reason}],usage:{prompt_tokens:1000,completion_tokens:200,cost:0.01,is_byok:false}})}";
const el=()=>new Proxy({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',children:[],options:[],files:[],querySelectorAll(){return []},querySelector(){return el()},getContext(){return el()}},{get:(o,k)=>k in o?o[k]:()=>{}})
let nodes={},ctx={innerWidth:1000,console,crypto,URLSearchParams,URL,AbortController,Response,TextDecoder,structuredClone,document:Object.assign(el(),{body:el(),documentElement:el(),createElement:el,getElementById:id=>nodes[id]??=el()}),navigator:{},location:{search:'',href:'https://audit.test/'},localStorage:el(),history:el(),matchMedia:el,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},Option:function(){return el()},Image:function(){return el()},ResizeObserver:function(){return el()}}
ctx.window=ctx;ctx.sHasSol=s.includes("$(\x27solBtn\x27).onclick")

let passed=0
ctx.check=(condition,name)=>{if(!condition)throw Error(name);passed++}
const tests=String.raw`newChat();
for (const m of MODELS.openrouter) openRouterCapabilities.set(m.id,{supportedParameters:['max_tokens','temperature','tools','reasoning'],reasoning:{supported_efforts:['minimal','low','high']},liveRates:[2,10]});
const send=async(question='PTEN')=>{$('input').value=question;await ask();return current().messages.at(-1)};
const last=()=>calls.at(-1);
for(const [button,model,limit,goal] of [[null,DEFAULT_CHAT_MODEL,2048,'300 mots'],['expandAnswerBtn',typeof EXPANDED_MODEL==='undefined'?STUDY_MODEL:EXPANDED_MODEL,3584,'1 200 mots'],['agentBtn',STUDY_MODEL,6144,'2 500 mots']]){
  newChat();if(button)$(button).onclick();await send();
  check(last().model===model&&last().max_tokens===limit,'mode '+limit);
  check(last().messages[0].content.includes(goal)&&last().messages[0].content.includes('Unicode'),'consignes '+limit);
}
check(calls.length===3,'aucun appel de titre');
pendingFiles=[{name:'dossier',text:'DONNEES_DU_FIL_A'}];newChat();await send('B');
check(last().messages.at(-1).content==='B','isolation des documents');
check(last().model===DEFAULT_CHAT_MODEL,'nouveau fil');
const n=calls.length;await continueResponse(1);
check(calls.length===n,'arrêt normal');
reason='eof';const part=await send();
check(part.usage.interrupted&&hasCutoff(part),'flux incomplet');
check(part.usage.cost===null&&usageText(part.usage).includes('inconnu'),'coût inconnu');
newChat();$('agentBtn').onclick();reason='length';const cut=await send();
$('agentBtn').onclick();reason='fail';const before=calls.length;
await Promise.all([continueResponse(1),continueResponse(1)]);
check(calls.length===before+1,'double clic');
check(last().model===STUDY_MODEL&&last().max_tokens===6144,'modèle de reprise');
reason='stop';await continueResponse(1);await continueResponse(1);
check(calls.length===before+2,'reprise unique après échec');
const restore=m=>cloudMessage({role:m.role,content:cloudContent(m),created_at:new Date().toISOString(),input_tokens:null,output_tokens:null,estimated_cost:null});
check(restore(cut).usage.teaching.mode==='professor'&&restore(cut).usage.truncated,'profil restauré');
check(restore(current().messages.at(-1)).usage.continuedFrom===cut.id,'lien de reprise');
newChat();reason='fail';const failure=await send('question ignorée');
check(restore(failure).failed,'état échec restauré');
reason='stop';await send('question active');
check(last().messages.length===2,'question en échec exclue');
newChat();for(let i=0;i<6;i++)await send('Q'+i);
cfg.deepResearch=true;await ask(false,STUDY_TASKS.summary,null,null,'summary');
check(!last().tools&&last().model===STUDY_MODEL&&last().messages.length===14,'synthèse sur tout le fil');
compactChat=activeId;await send('suite');
check(last().messages.length===10&&last().messages[3].content==='Q3','contexte réduit');
check(last().tools.length===1,'web explicite');
newChat();cfg.autoTokens=false;cfg.maxTokens=64;refreshPreview();
check($('tokenWarning').textContent.includes('64'),'alerte plafond manuel');
cfg.autoTokens=true;newChat();$('model').onchange({target:{value:HAIKU_MODEL}});
check(cfg.model===HAIKU_MODEL&&modelList().some(m=>m.id===HAIKU_MODEL),'Haiku disponible dans le menu');
openRouterCapabilities.set(HAIKU_MODEL,{supportedParameters:[]});
const count=calls.length;await send();check(calls.length===count,'modèle sans limite bloqué');
activeUser={id:'mock'};cfg.slmComparisonMode=true;await send();
check(calls.length===count+3&&calls.slice(count).every(b=>b.max_tokens===2048),'comparaison partiellement bloquée');
cfg.slmComparisonMode=false;cfg.comparisonMode=true;await send();
check(calls.length===count+6,'comparaison de trois modèles');
if(typeof EXPANDED_MODEL!=='undefined'){
 check(calls.slice(-3).map(b=>b.model).join(',')==='openai/gpt-6.1-terra,meta/muse-spark-1.3,meta/muse-ember-1.1','comparaison scientifique');
 check(calls.slice(-2).every(b=>b.reasoning.effort==='minimal'),'raisonnement des deux Muse');
 newChat();await send();
 check(last().model==='meta/muse-ember-1.1'&&last().reasoning.effort==='minimal','Ember adaptatif');
 await studyAction('expanded');check(last().model==='meta/muse-spark-1.3'&&last().reasoning.effort==='minimal'&&last().max_tokens===3584,'approfondir la réponse');
 await studyAction('verify');check(last().model==='openai/gpt-6.2-sol'&&last().max_tokens===2048&&!last().tools&&last().messages.at(-1).content.includes('Vérifie'),'vérification Sol');
 check(cfg.model===DEFAULT_CHAT_MODEL,'pas de bascule après vérification');
 $('ecoProfessor').onclick();await send();
 check(last().model===DEFAULT_CHAT_MODEL&&last().max_tokens===6144&&last().messages[0].content.includes('2 500 mots'),'professeur éco');
 $('agentBtn').onclick();await send();check(last().model===STUDY_MODEL&&!last().reasoning,'retour Terra');
 newChat();cfg.reasoningEffort='low';await send();check(last().reasoning.effort==='low','réglage manuel');
 cfg.reasoningEffort='auto';$('expandAnswerBtn').onclick();reason='length';await send();$('agentBtn').onclick();reason='stop';await continueResponse(current().messages.length-1);
 check(last().model===EXPANDED_MODEL&&last().reasoning.effort==='minimal','reprise Spark');
}
if(typeof $('solBtn').onclick==='function'&&sHasSol){
 newChat();await send('début du fil');const id=activeId,start=calls.length;
 $('solBtn').onclick();check(calls.length===start&&cfg.model===VERIFY_MODEL,'activation Sol sans appel');
 await send('suite');check(last().model===VERIFY_MODEL&&last().max_tokens===2048&&last().messages[0].content.includes('300 mots'),'Sol adaptatif');
 $('solBtn').onclick();await send('fin');
 check(last().model===DEFAULT_CHAT_MODEL&&last().reasoning.effort==='minimal','retour à Ember');
 check(activeId===id&&last().messages[1].content==='début du fil'&&last().messages[3].content==='suite','contexte préservé');
 $('agentBtn').onclick();$('solBtn').onclick();check(!cfg.agentMode&&cfg.model===VERIFY_MODEL,'Professeur vers Sol');
 newChat();check(cfg.model===DEFAULT_CHAT_MODEL,'nouveau fil Ember après Sol');
}
check(resolveUsageCost({routerCost:.002,isByok:true,providerCost:.004}).cost===.006,'clé personnelle');
check(boundedRates(DEFAULT_CHAT_MODEL)[0]>=2,'tarif de réservation');
`;
s=s.split('const launchNewConversation=')[0]+tests
vm.runInNewContext(init+'; (async function bootSimpleBrain(){'+s+'})()',ctx)
 .then(()=>console.log(passed+' contrôles réussis'))
 .catch(e=>{console.error(e);process.exitCode=1})
