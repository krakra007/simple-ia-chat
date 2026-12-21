// Node.js 22+ · node tests/brainshift.cjs · aucun accès réseau
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[1].split('</script>')[0]
const init="window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:'mock'}}}}),onAuthStateChange(){}}})}\n window.calls=[];window.reason='stop';window.confirm=()=>true;window.alert=()=>{};\n window.fetch=async (url,o)=>{\n if(!url.endsWith('ai-proxy'))return Response.json({data:[]});\n const {body}=JSON.parse(o.body);calls.push(body);\n if(reason==='fail')return Response.json({error:{message:'failure'}},{status:500});\n if(reason==='eof')return new Response('data: {\"choices\":[{\"delta\":{\"content\":\"fragment\"}}]}\\n\\n');\n return Response.json({id:'sim',choices:[{message:{content:'réponse'},finish_reason:reason}],usage:{prompt_tokens:1000,completion_tokens:200,cost:0.01,is_byok:false}})}";
const el=()=>new Proxy({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',children:[],options:[],files:[],querySelectorAll(){return []},querySelector(){return el()},getContext(){return el()}},{get:(o,k)=>k in o?o[k]:()=>{}})
let nodes={},ctx={innerWidth:1000,console,crypto,URLSearchParams,URL,AbortController,Response,TextDecoder,structuredClone,document:Object.assign(el(),{body:el(),documentElement:el(),createElement:el,getElementById:id=>nodes[id]??=el()}),navigator:{},location:{search:'',href:'https://audit.test/'},localStorage:el(),history:el(),matchMedia:el,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},Option:function(){return el()},Image:function(){return el()},ResizeObserver:function(){return el()}}
ctx.window=ctx

let passed=0
ctx.check=(condition,name)=>{if(!condition)throw Error(name);passed++}
const tests=String.raw`newChat();
for (const m of MODELS.openrouter) openRouterCapabilities.set(m.id,{supportedParameters:['max_tokens','temperature','tools'],liveRates:[2,10]});
const send=async(question='PTEN')=>{$('input').value=question;await ask();return current().messages.at(-1)};
const last=()=>calls.at(-1);
for(const [button,model,limit,goal] of [[null,DEFAULT_CHAT_MODEL,2048,'300 mots'],['expandAnswerBtn',STUDY_MODEL,3584,'1 200 mots'],['agentBtn',STUDY_MODEL,6144,'2 500 mots']]){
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
cfg.autoTokens=true;cfg.haikuQuick=true;newChat();
openRouterCapabilities.set(HAIKU_MODEL,{supportedParameters:[]});
const count=calls.length;await send();check(calls.length===count,'modèle sans limite bloqué');
activeUser={id:'mock'};cfg.slmComparisonMode=true;await send();
check(calls.length===count+3&&calls.slice(count).every(b=>b.max_tokens===2048),'comparaison partiellement bloquée');
cfg.slmComparisonMode=false;cfg.comparisonMode=true;await send();
check(calls.length===count+6,'comparaison de trois modèles');
check(resolveUsageCost({routerCost:.002,isByok:true,providerCost:.004}).cost===.006,'clé personnelle');
check(boundedRates(DEFAULT_CHAT_MODEL)[0]>=2,'tarif de réservation');
`;
s=s.split('const launchNewConversation=')[0]+tests
vm.runInNewContext(init+'; (async function bootSimpleBrain(){'+s+'})()',ctx)
 .then(()=>console.log(passed+' contrôles réussis'))
 .catch(e=>{console.error(e);process.exitCode=1})
