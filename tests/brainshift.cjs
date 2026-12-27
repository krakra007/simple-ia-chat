// Node.js 22+ · node tests/brainshift.cjs · aucun accès réseau
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[1].split('</script>')[0]
const init="window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{access_token:'mock',user:{id:'mock'}}}}),onAuthStateChange(){}}})}\n window.calls=[];window.reason='stop';window.confirm=()=>true;window.alert=()=>{};\n window.fetch=async (url,o)=>{\n if(url.endsWith('/verify-links'))return Response.json({valid:JSON.parse(o.body).urls.map(u=>u.includes('/uncertain')?null:u.startsWith('https://fr.wikipedia.org/'))});\n if(!url.endsWith('ai-proxy'))return Response.json({data:[]});\n const {body}=JSON.parse(o.body);calls.push(body);\n if(reason==='emptyHelium')return Response.json({choices:[{message:{content:''},finish_reason:'length'}],usage:{completion_tokens:2048,completion_tokens_details:{reasoning_tokens:2048}}});\n if(reason==='fail')return Response.json({error:{message:'failure'}},{status:500});\n if(reason==='eof')return new Response('data: {\"choices\":[{\"delta\":{\"content\":\"fragment\"}}]}\\n\\n');\n return Response.json({id:'sim',choices:[{message:{content:'réponse'},finish_reason:reason}],usage:{prompt_tokens:1000,completion_tokens:200,cost:0.01,is_byok:false}})}";
const el=()=>new Proxy({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',children:[],options:[],files:[],querySelectorAll(){return []},querySelector(){return el()},getContext(){return el()}},{get:(o,k)=>k in o?o[k]:()=>{}})
let nodes={},ctx={innerWidth:1000,console,crypto,URLSearchParams,URL,AbortController,Response,TextDecoder,structuredClone,document:Object.assign(el(),{body:el(),documentElement:el(),createElement:el,getElementById:id=>nodes[id]??=el()}),navigator:{},location:{search:'',href:'https://audit.test/'},localStorage:el(),history:el(),matchMedia:el,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},Option:function(){return el()},Image:function(){return el()},ResizeObserver:function(){return el()}}
ctx.window=ctx

const ids=[...fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[0].matchAll(/\bid="([a-zA-Z][\w-]*)"/g)].map(m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Identifiant HTML dupliqué');
const appHtml=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
if(/books(?:Dialog|Open|Input|Form|Close|Request|Status)|bookResults|rag-search|alberts|lodish|weinberg/i.test(appHtml))throw Error('Ancien outil de recherche ou consigne liée à un manuel');
const tools=appHtml.match(/<dialog id="toolsMenu"[^>]*>([\s\S]*?)<\/dialog>/)[1];
for(const id of ['notesBtn','promptLibraryBtn','globalDocumentBtn','chapterBtn']){
 if(!tools.includes('id="'+id+'"')||!s.includes("$('"+id+"').onclick"))throw Error('Outil sans liaison '+id);
}
ctx.ids=ids;ctx.sourceCode=s;ctx.appHtml=appHtml
let passed=0
ctx.check=(condition,name)=>{if(!condition)throw Error(name);passed++}
const tests=String.raw`newChat();
for (const m of MODELS.openrouter) openRouterCapabilities.set(m.id,{supportedParameters:['max_tokens','temperature','tools','reasoning'],reasoning:{supported_efforts:['minimal','low','medium','high']},liveRates:[2,10]});
{
 const start=calls.length;
 updateParameterSupport();
 for(const [length,option] of lengthOptions){
   const help=$('tokenHelp').textContent.replace(/[  ]/g,'');
   check(help.includes(length+'mots→'+option.tokens),'plafond annoncé '+length);
 }
 $('autoTokens').onchange({target:{checked:false}});
 check($('tokenHelp').textContent.includes('manuel')&&!$('maxTokens').readOnly,'plafond manuel');
 $('autoTokens').onchange({target:{checked:true}});
 check($('maxTokens').readOnly&&Number($('maxTokens').value)===2048,'plafond auto');
 $('inputPrice').oninput({target:{value:'4'}});
 $('outputPrice').oninput({target:{value:'6'}});
 check(chatRates(cfg.model,100).join(',')==='4,6'&&pricedUsage({input:100,output:100}).cost===0.001,'estimation manuelle');
 check(pricedUsage({input:100,output:100,routerCost:0.005}).cost===0.005,'montant fournisseur prioritaire');
 const old=cfg.model;cfg.model='mock/unknown';applyModelPrice();
 check(cfg.inputPrice===''&&cfg.outputPrice===''&&pricedUsage({input:1,output:2}).cost===null,'aucun tarif hérité');
 cfg.model=old;applyModelPrice();
 check(SCIENTIFIC_DRAWING_PAGES.length===2&&appHtml.includes('Trois appels payants sont prévus'),'description infographie');
 check(appHtml.includes('Effacer l’historique local')&&!appHtml.includes('Supprimer définitivement toutes les conversations'),'effacement local');
 check(calls.length===start,'réglages sans génération');
}
const send=async(question='PTEN')=>{$('input').value=question;await ask();return current().messages.at(-1)};
const last=()=>calls.at(-1);
// Simule les actions historiques pour vérifier la compatibilité des anciens fils.
const studyAction=mode=>ask(false,STUDY_TASKS[mode],null,null,mode);
for(const id of ['ecoProfessor','showContext','verifyLast','deepenLast','studySummary'])check(!ids.includes(id),'raccourci retiré '+id);
for(const id of ['agentBtn','expandAnswerBtn','toolsOpen','reuseImage','compactContext'])check(ids.includes(id),'commande conservée '+id);
for(const [button,model,limit,goal] of [[null,'meta/muse-ember-1.1',2048,'300 mots'],['expandAnswerBtn','openai/gpt-6.1-terra',3584,'1 200 mots'],['agentBtn','openai/gpt-6.3-astra',6144,'2 500 mots']]){
  const question="es topoisomérases récgissent elles avec d'autres moléucles";
  newChat();if(button)$(button).onclick();await send(question);
  check(last().messages.at(-1).content===question,'question inchangée '+limit);
  check(last().messages[0].content.split('Distingue ce qui est général de ce qui dépend du sous-type ou des conditions, et ce qui est indispensable de ce qui est facultatif.').length===2,'précision unique '+limit);
  const system=last().messages[0].content;
  check(system.split(SCIENTIFIC_FRENCH).length===2&&system.includes('Évite les calques de l’anglais'),'français scientifique '+limit);
  check(system.includes(ABBREVIATION_GUIDE),'développement anglais des sigles '+limit);
  if(!button)check(system.includes('passage ou le mécanisme étudié')&&system.includes('Ne dépasse jamais 300 mots'),'lecture générale et longueur');
  check(last().model===model&&last().max_tokens===limit,'mode '+limit);
  check(last().messages[0].content.includes(goal)&&last().messages[0].content.includes('Unicode'),'consignes '+limit);
}
check(calls.length===3,'aucun appel de titre');
{
 const original=proxyFetch,confirmBefore=window.confirm;
 const url='https://fr.wikipedia.org/wiki/Test_(exemple)';
 try{
  newChat();const start=calls.length;window.confirm=()=>false;
  await send('Donne-moi un lien');check(calls.length===start&&$('input').value==='Donne-moi un lien','refus sans dépense');
  window.confirm=()=>true;
  proxyFetch=async(action,body,signal)=>{
    if(!body.tools)return original(action,body,signal);
    calls.push(body);
    return Response.json({choices:[{finish_reason:'stop',message:{content:'Explication [Faux](https://inventee.invalid)',annotations:[{url_citation:{url,title:'Exemple'}},{url_citation:{url}}]}}],usage:{cost:0.01}});
  };
  for(const [button,model] of quickChoices){
    newChat();$(button).onclick();
    const m=await send('Explique ce phénomène et donne-moi un lien Wikipédia.');
    check(last().model===model&&last().tools?.[0]?.type==='openrouter:web_search'&&last().tools[0].parameters.max_uses===1,'recherche ponctuelle '+button);
    check(last().messages[0].content.includes('Wikipédia')&&!cfg.deepResearch,'consigne ponctuelle '+button);
    check(!m.content.includes('inventee')&&markdown(m.content).includes('href="https://fr.wikipedia.org/wiki/Test_%28exemple%29"')&&m.content.split('wikipedia.org').length===2,'lien reçu et unique '+button);
    await send('Explique le lien entre les deux phénomènes');check(!last().tools,'retour hors ligne '+button);
  }
  check(!wantsWebSources('Explique sans sources')&&wantsWebSources('Peux-tu me donner un lien ?')&&wantsWebSources('Sources ?'),'détection de la demande');
  const providers=new Set();
  const sources=['www.bioutils.ch','theory.labster.com','www.univ-tours.fr','lycee.ac-reunion.fr'].map(h=>({url:'https://'+h+'/uncertain',title:h}));
  const mixed=checkedReply('Quatre sites',{},'stop',true,[],[...sources,{url:'https://www.univ-tours.fr/dead',title:'404'}],false,providers);
  await verifyReplyLinks(mixed,new AbortController().signal,providers);
  check((markdown(mixed.answer).match(/<a href=/g)||[]).length===4&&!mixed.answer.includes('/dead'),'quatre liens conservés sauf erreur avérée');
  check((mixed.answer.match(/accès non vérifié/g)||[]).length===4,'statut explicite par lien');
  const guessed=await verifyReplyLinks({answer:'[inventé](https://www.univ-tours.fr/uncertain)'},new AbortController().signal);
  check(!guessed.answer.includes('https:'),'aucun lien non confirmé issu du modèle seul');
  const filtered=await verifyReplyLinks({answer:'Texte\n\n### Sources\n1. [KO](https://bad.invalid/dead)\n2. [OK](https://fr.wikipedia.org/wiki/Test)'},new AbortController().signal);
  check(!filtered.answer.includes('bad.invalid')&&filtered.answer.includes('1. [OK]')&&filtered.answer.includes('écartés'),'filtrage et renumérotation');
  const none=await verifyReplyLinks({answer:'Réponse [ici](https://bad.invalid/) https://bad.invalid/absent'},new AbortController().signal);
  check(!none.answer.includes('https:')&&none.answer.includes('Aucun lien vérifiable'),'aucune URL invalide');
  check(answerWithCitations('Essai',[{url:'javascript:bad'}]).includes('aucune référence'),'absence de lien valide');
 }finally{proxyFetch=original;window.confirm=confirmBefore;newChat()}
}

for(const mode of ['adaptive','expanded','professor','summary']){
 const english=chatMessagesWithOptions([],false,{mode,english:true})[0].content;
 check(!english.includes(SCIENTIFIC_FRENCH)&&english.includes('Write the reply in English.'),'anglais conservé '+mode);
}
check(!chatMessagesWithOptions([],true,{mode:'adaptive'}).length,'traitement interne du document inchangé');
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
check(last().model===PROFESSOR_MODEL&&last().max_tokens===6144,'modèle de reprise');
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
check(!last().tools&&last().model===SUMMARY_MODEL&&last().messages.length===14,'synthèse sur tout le fil');
check(last().messages[0].content.includes(SCIENTIFIC_FRENCH),'synthèse en français scientifique');
compactChat=activeId;await send('suite');
check(last().messages.length===10&&last().messages[3].content==='Q3','contexte réduit');
check(last().tools.length===1,'web explicite');
newChat();cfg.autoTokens=false;cfg.maxTokens=64;updateTokenWarning();
check($('tokenWarning').textContent.includes('64'),'alerte plafond manuel');
cfg.autoTokens=true;newChat();$('model').onchange({target:{value:HAIKU_MODEL}});
check(cfg.model===HAIKU_MODEL&&modelList().some(m=>m.id===HAIKU_MODEL),'Haiku disponible dans le menu');
openRouterCapabilities.set(HAIKU_MODEL,{supportedParameters:[]});
const count=calls.length;await send();check(calls.length===count,'modèle sans limite bloqué');
activeUser={id:'mock'};
for(const id of ['labOpen','comparisonBtn','slmComparisonBtn','comparisonLineup'])check(!ids.includes(id),'contrôle retiré '+id);
check(!appHtml.includes('Laboratoire IA')&&appHtml.includes('Réglages avancés'),'menus simplifiés');
newChat();cfg.comparisonMode=cfg.slmComparisonMode=true;await send();
check(calls.length===count+1&&last().model===ECO_MODEL,'un seul appel malgré les anciens réglages');
newChat();check(!('comparisonMode' in cfg)&&!('slmComparisonMode' in cfg),'anciens réglages supprimés');
const archive=comparisonHistory([{role:'user',content:'Question'},...['A','B'].map(modelLabel=>({role:'assistant',content:'Réponse',modelLabel,comparisonGroup:'ancien'}))]);
check(archive.length===2&&archive[1].content.includes('[A]')&&archive[1].content.includes('[B]'),'historique des comparaisons conservé');
{
 await send();
 check(last().model===ECO_MODEL&&last().reasoning.effort==='minimal','Ember adaptatif');
 await studyAction('expanded');check(last().model==='openai/gpt-6.1-terra'&&!last().reasoning&&last().max_tokens===3584,'approfondir la réponse');
 await studyAction('verify');check(last().model==='openai/gpt-6.2-sol'&&last().max_tokens===2048&&!last().tools&&last().messages.at(-1).content.includes('Vérifie'),'vérification Sol');
 check(cfg.model===DEFAULT_CHAT_MODEL,'pas de bascule après vérification');
 setAgentMode(true,true);await send();
 check(last().model===ECO_MODEL&&last().reasoning.effort==='minimal'&&last().max_tokens===6144&&last().messages[0].content.includes('2 500 mots'),'professeur éco');
 $('agentBtn').onclick();await send();check(last().model===PROFESSOR_MODEL&&!last().reasoning,'retour Astra');
 newChat();cfg.reasoningEffort='low';await send();check(last().reasoning.effort==='low','réglage manuel');
 cfg.reasoningEffort='auto';$('expandAnswerBtn').onclick();reason='length';await send();$('agentBtn').onclick();reason='stop';await continueResponse(current().messages.length-1);
 check(last().model===EXPANDED_MODEL&&!last().reasoning,'reprise Terra');
}
{
 newChat();await send('début du fil');const id=activeId,start=calls.length;
 $('ecoBtn').onclick();check(calls.length===start&&cfg.model===ECO_MODEL,'activation économique sans appel');
 await send('suite');check(last().model==='meta/muse-ember-1.1'&&last().reasoning.effort==='minimal'&&last().max_tokens===2048,'Ember adaptatif');
 $('solBtn').onclick();await send('fin');
 check(last().model===SOL_MODEL&&!last().reasoning,'retour à Sol');
 check(activeId===id&&last().messages[1].content==='début du fil'&&last().messages[3].content==='suite','contexte préservé');
 $('agentBtn').onclick();$('ecoBtn').onclick();check(!cfg.agentMode&&cfg.model===ECO_MODEL,'Professeur vers Ember');
 for(const [button,model,review] of [['solBtn',SOL_MODEL,SOL_MODEL],['heliumBtn','google/gemini-helium',SOL_MODEL],['astraBtn',PROFESSOR_MODEL,PROFESSOR_MODEL],['ecoBtn',ECO_MODEL,SOL_MODEL]]){
   const count=calls.length;
   $(button).onclick();$(button).onclick();
   check(calls.length===count&&cfg.model===model&&activeId===id,'sélection sans envoi '+button);
   await send('ADN génomique et plasmidique');
   check(last().model===model&&last().max_tokens===(model===HELIUM_MODEL?4096:2048)&&last().messages[1].content==='début du fil','contexte '+button);
   await studyAction('verify');
   check(calls.length===count+2&&last().model===review&&cfg.model===model,'relecture '+button);
   $('expandAnswerBtn').onclick();$('expandAnswerBtn').onclick();
   check(cfg.model===model,'retour après approfondissement '+button);
 }
 $('astraBtn').onclick();newChat();check(cfg.model===ECO_MODEL,'Ember par défaut après Astra');
}
{
 const helium='google/gemini-helium';
 check(ids.filter(id=>['ecoBtn','solBtn','heliumBtn','astraBtn','sonnetBtn'].includes(id)).join(',')==='ecoBtn,heliumBtn,solBtn,astraBtn','ordre des quatre raccourcis');
 check(modelList().some(m=>m.id===SONNET_MODEL),'Sonnet au catalogue');
 $('model').onchange({target:{value:SONNET_MODEL}});
 $('expandAnswerBtn').onclick();$('expandAnswerBtn').onclick();
 check(cfg.model===SONNET_MODEL&&supportsQuickOptions(cfg.model),'Sonnet conservé après approfondissement');

 check(modelList().some(m=>m.id===helium)&&PRICE[helium].join(',')==='1.5,7.5','Helium au catalogue');
 $('model').onchange({target:{value:helium}});await send('essai Helium');
 check(last().model===helium,'choix manuel Helium');
 check(last().reasoning.effort==='medium'&&last().max_tokens===4096,'Helium en automatique');
 const cap=openRouterCapabilities.get(helium);
 openRouterCapabilities.set(helium,{supportedParameters:['max_tokens','reasoning']});
 await send('deuxième tour');check(last().reasoning.effort==='medium','Helium sans métadonnées de niveaux');
 openRouterCapabilities.set(helium,{...cap,supportedParameters:['max_tokens','reasoning_effort'],maxCompletionTokens:3500});
 await send();check(last().reasoning_effort==='medium'&&last().max_tokens===3500,'plafond fournisseur et variante effort');
 openRouterCapabilities.set(helium,cap);
 cfg.autoTokens=false;cfg.maxTokens=2048;cfg.reasoningEffort='high';
 const before=calls.length;reason='emptyHelium';const failed=await send();reason='stop';
 check(last().max_tokens===2048&&last().reasoning.effort==='high','préférences manuelles conservées');
 check(failed.failed&&failed.content.includes('2048')&&failed.content.includes('plafond automatique')&&calls.length===before+1,'raisonnement seul sans relance');
 cfg.autoTokens=true;cfg.reasoningEffort='auto';
 check(chatTokenLimit({mode:'adaptive',wordLimit:300},SOL_MODEL)===2048,'limite du modèle effectif');

 restoreConversationModel({lastModel:helium});check(cfg.model===helium&&quickModel()===helium,'reprise Helium');
 restoreConversationModel({lastModel:ECO_MODEL});check(cfg.model===ECO_MODEL&&quickModel()===ECO_MODEL,'ancien fil Ember');
 restoreConversationModel({lastModel:SPARK_MODEL});check(cfg.model===DEFAULT_CHAT_MODEL&&quickModel()===ECO_MODEL,'sortie ancien approfondi');
 cfg.solQuick=true;newChat();check(cfg.model===DEFAULT_CHAT_MODEL&&quickModel()===ECO_MODEL&&!cfg.solQuick,'nouveau fil après migration');
}
{
 newChat();
 check(!ids.includes('words300'),'300 mots sans bouton');
 const options=[[300,2048],[500,2560],[700,3072],[1000,3584]];
 for(const [button,model] of [['ecoBtn',ECO_MODEL],['heliumBtn',HELIUM_MODEL],['solBtn',SOL_MODEL],['astraBtn',PROFESSOR_MODEL]]){
   const selected=cfg.wordLimit;
   $(button).onclick();
   check(cfg.wordLimit===selected,'longueur conservée '+button);
   for(const [n,tokens] of options){
     const before=calls.length;
     if(n!==300)$('words'+n).onclick();
     else if(cfg.wordLimit!==300)$('words'+cfg.wordLimit).onclick();
     check(calls.length===before&&cfg.model===model,'choix gratuit '+n);
     await send('ADN génomique et plasmidique');
     const system=last().messages[0].content;
     check(last().model===model&&last().max_tokens===tokens+(model===HELIUM_MODEL?2048:0)&&system.includes('Ne dépasse jamais '+n+' mots')&&(n===300||!system.includes('300 mots')),'modèle et longueur '+button+n);
   }
 }
 for(const n of [1000,700,500]){
   const before=calls.length;
   if(cfg.wordLimit!==n)$('words'+n).onclick();
   $('words'+n).onclick();
   check(cfg.wordLimit===300&&cfg.model===PROFESSOR_MODEL&&calls.length===before&&chatTokenLimit()===2048,'désélection '+n);
 }
 $('words1000').onclick();
 $('agentBtn').onclick();$('words500').onclick();await send();
 check(last().max_tokens===6144&&last().messages[0].content.includes('2 500 mots'),'professeur indépendant');
 $('agentBtn').onclick();check(cfg.wordLimit===1000,'longueur après professeur');
 cfg.autoTokens=false;cfg.maxTokens=950;check(chatTokenLimit()===950,'plafond manuel prioritaire');cfg.autoTokens=true;
 newChat();check(cfg.wordLimit===300&&cfg.model===ECO_MODEL,'retour à Ember 300');
}
check(resolveUsageCost({routerCost:.002,isByok:true,providerCost:.004}).cost===.006,'clé personnelle');
check(boundedRates(DEFAULT_CHAT_MODEL)[0]>=2,'tarif de réservation');
{
 const sample=Array.from({length:6},(_,i)=>(i+1)+'. **Étape** '+(i+1)).join('\n\n');
 const h=markdown(scientificText(sample));
 check((h.match(/<ol>/g)||[]).length===1&&(h.match(/<li>/g)||[]).length===6,'six étapes espacées');
 check(markdown(prepareWordContent(sample))===h,'aperçu Word');
 const txt=clipboardText({role:'assistant',content:sample});
 check(txt===sample&&markdown(txt)===h,'copie simple et enrichie');
 for(const sep of ['\n','\n\n']){
   check(markdown('1. A'+sep+'1. B')==='<ol><li>A</li><li>B</li></ol>','marqueurs répétés');
 }
 check(markdown('4) A\n5) B')==='<ol start="4"><li>A</li><li>B</li></ol>','départ et parenthèses');
 check(markdown('1. A\n3. B').includes('<li value="3">B'),'saut explicite');
 check(markdown('1. A\n   suite\n2. B').includes('A<br>suite</li><li>B'),'suite');
 check(markdown('1. A\n   - B\n2. C').includes('<ul><li>B</li></ul></li><li>C'),'liste mixte');
 check(markdown('1. A\n   1. a\n   2. b\n2. B').includes('<ol><li>a</li><li>b</li></ol></li><li>B'),'sous-liste');
 check(markdown('1. A\n\n## Titre\n\n1. B').includes('</ol><h2>Titre</h2><ol>'),'reprise');
 for(const fence of ['~~~','\x60\x60\x60']){
  check(markdown('1. A\n\n'+fence+'\n1. B\n1. C\n'+fence).includes('<code>1. B\n1. C</code>'),'bloc de code');
 }
 const oldCreate=document.createElement;
 const item=(value=null)=>({tagName:'LI',childNodes:[{nodeType:3,textContent:'A'}],hasAttribute:()=>value!==null,getAttribute:()=>value});
 const ol=(start,children)=>({tagName:'OL',getAttribute:()=>start,children});
 try{
   document.createElement=()=>({children:[ol(null,[item(),item()]),ol('4',[item(),item('7')])]});
   const doc=buildWordDocument('1. A');
   check(doc.numbering.length===3&&doc.numbering.every((n,i)=>n.includes('w:startOverride w:val="'+[1,4,7][i]+'"')),'départs Word');
   check([...doc.document.matchAll(/w:numId w:val="(\d+)"/g)].map(m=>m[1]).join()==='2,2,3,4','listes indépendantes Word');
 }finally{document.createElement=oldCreate}
}
{
 const previous=calls.length;
 const prompt='Pourquoi à ph alcaliln l’ARN est hydrolisé ?';
 check(matchesRnaMechanism(prompt),'question ARN avec faute');
 check(matchesRnaMechanism('RNA alkaline hydrolysis'),'anglais');
 check(!matchesRnaMechanism('hydrolyse de l’ATP')&&!matchesRnaMechanism('Transcription de l’ARN'),'autres sujets');
 $('rxArt').firstElementChild={setAttribute(){},viewBox:{baseVal:{width:1060,height:584}}};
 $('input').value=prompt;
 $('reactionBtn').onclick();
 check($('rxLocal').hidden&&!$('rxForm').hidden,'aucune planche ARN automatique');
 $('rxForm').onsubmit({preventDefault(){}});
 check(!$('rnaSteps').hidden&&$('rxLocal').hidden===false,'accès depuis la saisie');
 for(let i=0;i<4;i++){
   $('rnaSteps').onclick({target:{closest:()=>({dataset:{rnaStep:String(i)}})}});
   const svg=$('rxArt').innerHTML;
   check(svg.startsWith('<svg')&&svg.includes(rnaSteps[i][1])&&svg.includes(rnaSteps[i][9]),'planche '+i);
   check(decodeURIComponent($('rxSave').href.split(',')[1])===svg&&$('rxSave').download==='arn-alcalin-'+(i+1)+'.svg','export '+i);
 }
 check(rnaPlate(1).includes('P–O5′')&&rnaPlate(1).includes('⁻O–CH₂–R₂')&&rnaPlate(1).includes('5′-OH'),'groupe partant');
 check(rnaPlate(2).includes('phosphate en 2′')&&rnaPlate(2).includes('phosphate en 3′'),'produits');
 check(rnaPlate(3).includes('>H</text>')&&rnaPlate(3).includes('Pas de 2′-OH'),'ADN');
 $('rxFree').onclick();
 check($('rnaSteps').hidden&&$('rnaReference').hidden&&!$('rxForm').hidden,'retour au formulaire');
 $('rxEngine').value='local';$('rxSubject').value=prompt+' '.repeat(2600)+'<script>';
 $('rxForm').onsubmit({preventDefault(){}});
 check(!$('rnaSteps').hidden&&!$('rxArt').innerHTML.includes('<script>'),'passage long sans injection');
 $('rxT').onclick();
 check($('rnaSteps').hidden&&$('rxSave').download==='dimere-thymines.svg','retour aux schémas classiques');
 $('rxRna').onclick();
 check(!$('rnaSteps').hidden,'raccourci manuel');
 check(calls.length===previous,'aucun appel IA');
}
{
 $('rxLabOpen').onclick();check(!$('labPanel').hidden,'accès direct aux bilans');
 const previous=calls.length;
 check(labCases.length===20&&new Set(labCases.map(c=>c.id)).size===20,'catalogue');
 for(const [i,c] of labCases.entries()){
   const g=labGraph(c.id);
   check(Number.isInteger(labBalance(g))&&labFind(c.title)===i,'inventaire '+c.title);
   for(let j=0;j<4;j++){
     labShow(i,j);
     const svg=$('rxArt').innerHTML;
     check(!$('labPanel').hidden&&svg.includes(c.title)&&svg.endsWith('</svg>')&&$('rxSave').download==='bilan-'+i+'-'+(j+1)+'.svg','bilan '+i+' étape '+j);
   }
 }
 const bad=(g)=>{try{rxGraph(g,null,{stage:3});return false}catch{return true}};
 const q=labGraph('kin0');q.products[2]='H';check(bad(q),'charge');
 const wrong=labGraph('kin1');wrong.products[3]='C';check(bad(wrong),'inventaire altéré');
 const v=labGraph('kin2');v.after.bonds.pop();check(bad(v),'valence');
 check(labFind('Phosphorylation de la sérine par une kinase')===0&&labFind('déphosphorylation de la sérine')===1,'sens du transfert');
 check(labFind('hydrolyse de l’ATP')===6&&labFind('hydrolyse du GTP')===7,'nucléotides');
 $('input').value='phosphorylation de la sérine';$('reactionBtn').onclick();
 check($('rxLocal').hidden&&!$('rxForm').hidden,'aucun bilan automatique');
 $('rxForm').onsubmit({preventDefault(){}});
 check(!$('labPanel').hidden&&$('labSelect').value==='0','ouverture depuis le chat');
 $('rxRna').onclick();check($('labPanel').hidden&&!$('rnaSteps').hidden,'retour ARN');
 check(previous===calls.length,'bilans sans API');
}
check(!ids.includes('mechBtn')&&!ids.includes('mechDialog')&&!sourceCode.includes('data-mechanism')&&typeof mechGenerate==='undefined','retrait de la fiole et des raccourcis');
check(['drawImage','drawGemini','reactionBtn'].every(id=>ids.includes(id)),'conservation des trois autres outils de dessin');
check(!ids.includes('dsBtn')&&!ids.includes('dsDialog')&&!appHtml.includes('DrawScience'),'retrait de DrawScience');
check(typeof dsRun==='undefined'&&typeof dsCall==='undefined','suppression des appels DrawScience');
check(['drawImage','drawGemini','reactionBtn'].every(id=>typeof $(id).onclick==='function'),'commandes de dessin actives');

`;
s=s.split('const launchNewConversation=')[0]+tests
vm.runInNewContext(init+'; (async function bootSimpleBrain(){'+s+'})()',ctx)
 .then(()=>console.log(passed+' contrôles réussis'))
 .catch(e=>{console.error(e);process.exitCode=1})
