// Node.js 22+ · node tests/brainshift.cjs · aucun accès réseau
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[1].split('</script>')[0]
const init="window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{access_token:'mock',user:{id:'mock'}}}}),onAuthStateChange(){}}})}\n window.calls=[];window.reason='stop';window.confirm=()=>true;window.alert=()=>{};\n window.fetch=async (url,o)=>{\n if(url.endsWith('/verify-links'))return Response.json({valid:JSON.parse(o.body).urls.map(u=>u.includes('/uncertain')?null:u.startsWith('https://fr.wikipedia.org/'))});\n if(!url.endsWith('ai-proxy'))return Response.json({data:[]});\n const {body}=JSON.parse(o.body);calls.push(body);\n if(reason==='emptyReasoning')return Response.json({choices:[{message:{content:''},finish_reason:'length'}],usage:{completion_tokens:2048,completion_tokens_details:{reasoning_tokens:2048}}});\n if(reason==='fail')return Response.json({error:{message:'failure'}},{status:500});\n if(reason==='eof')return new Response('data: {\"choices\":[{\"delta\":{\"content\":\"fragment\"}}]}\\n\\n');\n return Response.json({id:'sim',choices:[{message:{content:'réponse'},finish_reason:reason}],usage:{prompt_tokens:1000,completion_tokens:200,cost:0.01,is_byok:false}})}";
const el=()=>new Proxy({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',children:[],options:[],files:[],querySelectorAll(){return []},querySelector(){return el()},getContext(){return el()}},{get:(o,k)=>k in o?o[k]:()=>{}})
let nodes={},ctx={innerWidth:1000,console,crypto,URLSearchParams,URL,AbortController,Response,TextDecoder,TextEncoder,structuredClone,document:Object.assign(el(),{body:el(),documentElement:el(),createElement:el,getElementById:id=>nodes[id]??=el()}),navigator:{},location:{search:'',href:'https://audit.test/'},localStorage:el(),history:el(),matchMedia:el,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},Option:function(){return el()},Image:function(){return el()},ResizeObserver:function(){return el()}}
ctx.window=ctx

const ids=[...fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[0].matchAll(/\bid="([a-zA-Z][\w-]*)"/g)].map(m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Identifiant HTML dupliqué');
const appHtml=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
if(/books(?:Dialog|Open|Input|Form|Close|Request|Status)|bookResults|rag-search|alberts|lodish|weinberg/i.test(appHtml))throw Error('Ancien outil de recherche ou consigne liée à un manuel');
for(const id of ['toolsMenu','toolsOpen','notesBtn','notesDrawer','globalDocumentBtn','chapterBtn','chapterLibrary','chapterCreate','selectionResearch','studyMode']){
 if(ids.includes(id)||s.includes("$('"+id+"')"))throw Error('Outil de lecture encore accessible '+id);
}
ctx.ids=ids;ctx.sourceCode=s;ctx.appHtml=appHtml
let passed=0
ctx.check=(condition,name)=>{if(!condition)throw Error(name);passed++}
const tests=String.raw`newChat();
check(!/promptLibrary|prompt-library|prompt-settings|promptCategories|savedPrompts|prompt_categories|saved_prompts|DEFAULT_SCIENCE_CHECK_PROMPT|Mes prompts/i.test(appHtml),'retrait bibliothèque et synchronisation');
check(['drawImage','drawGemini'].every(id=>typeof $(id).onclick==='function'),'outils de dessin actifs');
for (const m of MODELS.openrouter) openRouterCapabilities.set(m.id,{supportedParameters:['max_tokens','temperature','tools','reasoning'],reasoning:{supported_efforts:['minimal','low','medium','high']},liveRates:[2,10]});
{
 const start=calls.length;
 updateParameterSupport();
 const legacyDefault={maxTokens:4096}, custom={maxTokens:5200};
 updateChatTokenDefault(legacyDefault);updateChatTokenDefault(custom);
 check(legacyDefault.maxTokens===12000&&custom.maxTokens===5200,'ancien défaut relevé, réglage personnalisé conservé');
 legacyDefault.maxTokens=4096;updateChatTokenDefault(legacyDefault);
 check(legacyDefault.maxTokens===4096,'choix manuel après la mise à jour conservé');
 check($('tokenHelp').textContent.includes('Réglage commun')&&!ids.includes('autoTokens'),'plafond modifiable');
 $('maxTokens').oninput({target:{value:'5200'}});
 check(chatTokenLimit()===5200,'plafond saisi');
 $('maxTokens').oninput({target:{value:String(DEFAULT_CHAT_TOKENS)}});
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
const haiku='anthropic/claude-haiku-5.5';
// Simule les actions historiques pour vérifier la compatibilité des anciens fils.
const studyAction=mode=>ask(false,STUDY_TASKS[mode],null,null,mode);
for(const id of ['ecoProfessor','showContext','verifyLast','deepenLast','studySummary','expandAnswerBtn'])check(!ids.includes(id),'raccourci retiré '+id);
for(const id of ['agentBtn','rigourBtn','reuseImage','compactContext'])check(ids.includes(id),'commande conservée '+id);
for(const [button,model,goal] of [[null,ECO_MODEL,PLAIN_TEXT_FORMAT],['rigourBtn',ECO_MODEL,'Sois rigoureux.'],['agentBtn',mistralApiModel(PROFESSOR_MODEL),DEFAULT_BIOLOGY_AGENT_PROMPT]]){
  const limit=button==='agentBtn'?MAX_MISTRAL_TOKENS:DEFAULT_CHAT_TOKENS;
  const question="es topoisomérases récgissent elles avec d'autres moléucles";
  newChat();if(button)$(button).onclick();await send(question);
  check(last().messages.at(-1).content===question,'question inchangée '+limit);
  const system=last().messages[0].content;
  check(last().model===model&&last().max_tokens===limit,'mode '+limit);
  check(system=== (button ? goal+'\n\n'+PLAIN_TEXT_FORMAT : PLAIN_TEXT_FORMAT),'prompt libre '+String(button));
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
   newChat();
   const m=await send('Explique ce phénomène et donne-moi un lien Wikipédia.');
   check(last().model===ECO_MODEL&&last().tools?.[0]?.type==='openrouter:web_search'&&last().tools[0].parameters.max_uses===1,'recherche ponctuelle Ember');
   check(last().messages[0].content.includes('Wikipédia')&&!cfg.deepResearch,'consigne ponctuelle');
   check(!m.content.includes('inventee')&&markdown(m.content).includes('href="https://fr.wikipedia.org/wiki/Test_%28exemple%29"')&&m.content.split('wikipedia.org').length===2,'lien reçu et unique');
   await send('Explique le lien entre les deux phénomènes');check(!last().tools,'retour hors ligne');
   const neon='google/gemini-4-neon', sonar='perplexity/sonar-pro';
   newChat();$('model').onchange({target:{value:neon}});
   check(!$('webToggle').disabled&&$('webToggle').textContent==='Web désactivé','Gemini compatible, Web désactivé par défaut');
   await send('Consulte Internet sur ce sujet');
   check(last().model===neon&&last().tools?.[0]?.parameters.max_uses===1&&!cfg.deepResearch,'recherche ponctuelle avec un autre modèle compatible');
   $('webToggle').onclick();
   await send('Explique ce phénomène.');
   check(last().tools?.[0]?.type==='openrouter:web_search'&&cfg.deepResearch&&$('deepResearch').checked,'Web du fil et réglages synchronisés');
   check(!modelList().some(m=>m.id===sonar),'Sonar retiré');
   $('agentBtn').onclick();
   check($('webToggle').disabled&&$('webToggle').textContent==='Web indisponible'&&!$('deepResearch').checked,'Mistral direct désactive le Web');
   const blocked=calls.length;
   await send('Cherche sur Internet des sources sur ce sujet.');
   check(calls.length===blocked&&$('input').value.includes('Cherche sur Internet'),'demande Web conservée sans appel si modèle incompatible');
   await send('Explique ce passage sans recherche Web.');
   check(last().model===mistralApiModel(MISTRAL_DIRECT_MODEL)&&!last().tools,'Mistral reste utilisable hors Web');
   $('agentBtn').onclick();$('model').onchange({target:{value:haiku}});
   const allowed=openRouterCapabilities.get(haiku);
   try{
     openRouterCapabilities.delete(haiku);updateResearchControl();
     check($('webToggle').disabled&&$('webToggle').textContent==='Web non vérifié','compatibilité inconnue en attente du catalogue');
     openRouterCapabilities.set(haiku,{supportedParameters:['max_tokens']});updateResearchControl();
     check($('webToggle').disabled&&$('webToggle').textContent==='Web indisponible','modèle sans outil Web');
     await send('Explique ce passage.');
     check(last().model===haiku&&!last().tools,'modèle sans Web conservé pour le texte');
   }finally{openRouterCapabilities.set(haiku,allowed);}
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
 check(english.endsWith(PLAIN_TEXT_FORMAT)&&english.includes('Write the reply in English.'),'anglais et forme conservés '+mode);
}
check(!chatMessagesWithOptions([],true,{mode:'adaptive'}).length,'traitement interne du document inchangé');
{
 const originalAgent=cfg.agentPrompt;
 cfg.agentPrompt='Consigne personnalisée de professeur.';
 check(chatMessagesWithOptions([],false,{mode:'professor'})[0].content===cfg.agentPrompt+'\n\n'+PLAIN_TEXT_FORMAT,'prompt personnalisé conservé');
 cfg.agentPrompt=originalAgent;
}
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
check(last().model===mistralApiModel(PROFESSOR_MODEL)&&last().max_tokens===MAX_MISTRAL_TOKENS,'modèle de reprise');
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
check(last().messages[0].content===SUMMARY_PROMPT+'\n\n'+PLAIN_TEXT_FORMAT,'synthèse sans structure imposée');
compactChat=activeId;await send('suite');
check(last().messages.length===10&&last().messages[3].content==='Q3','contexte réduit');
check(last().tools.length===1,'web explicite');
newChat();cfg.maxTokens=64;updateTokenWarning();
check(!$('tokenWarning').hidden&&$('tokenWarning').textContent.includes('64'),'alerte plafond manuel');
cfg.maxTokens=DEFAULT_CHAT_TOKENS;newChat();$('model').onchange({target:{value:haiku}});
check(cfg.model===haiku&&modelList().some(m=>m.id===haiku),'Haiku disponible dans le menu');
openRouterCapabilities.set(haiku,{supportedParameters:[]});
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
 await studyAction('expanded');check(last().model==='openai/gpt-6.1-terra'&&!last().reasoning&&last().max_tokens===DEFAULT_CHAT_TOKENS,'approfondir la réponse');
 await studyAction('verify');check(last().model===ECO_MODEL&&last().max_tokens===DEFAULT_CHAT_TOKENS&&!last().tools&&last().messages.at(-1).content.includes('Vérifie'),'vérification Ember');
 check(cfg.model===DEFAULT_CHAT_MODEL,'pas de bascule après vérification');
 setAgentMode(true);await send();
 check(last().model===mistralApiModel(PROFESSOR_MODEL)&&!last().reasoning&&last().max_tokens===MAX_MISTRAL_TOKENS,'professeur Mistral');
 $('agentBtn').onclick();await send();check(last().model===ECO_MODEL,'retour Ember');
 newChat();cfg.reasoningEffort='low';await send();check(last().reasoning.effort==='low','réglage manuel');
 cfg.reasoningEffort='auto';reason='length';await studyAction('expanded');$('agentBtn').onclick();reason='stop';await continueResponse(current().messages.length-1);
 check(last().model===EXPANDED_MODEL&&!last().reasoning,'reprise Terra');
}
{
 newChat();await send('début du fil');const id=activeId,start=calls.length;
 check(calls.length===start&&cfg.model===ECO_MODEL,'Ember actif sans appel supplémentaire');
 await send('suite');
 check(last().model===ECO_MODEL&&last().reasoning.effort==='minimal'&&last().max_tokens===DEFAULT_CHAT_TOKENS,'Ember adaptatif');
 $('agentBtn').onclick();await send('fin');
 check(last().model===mistralApiModel(PROFESSOR_MODEL)&&!last().reasoning,'Mistral sur un fil en cours');
 check(activeId===id&&last().messages[1].content==='début du fil'&&last().messages[3].content==='suite','contexte préservé');
 $('agentBtn').onclick();check(!cfg.agentMode&&cfg.model===ECO_MODEL,'Professeur vers Ember');
 const beforeRigour=calls.length;
 $('rigourBtn').onclick();
 check(cfg.model===ECO_MODEL&&cfg.requestRigour&&calls.length===beforeRigour,'activation Rigueur sans appel ni changement de modèle');
 await send('Vérifie ce point');
 check(last().messages[0].content==='Sois rigoureux.\n\n'+PLAIN_TEXT_FORMAT&&last().model===ECO_MODEL,'une seule consigne de rigueur');
 $('agentBtn').onclick();await send('Vérifie cette explication');
 check(last().model===mistralApiModel(PROFESSOR_MODEL)&&last().messages[0].content.includes('Sois rigoureux.'),'Rigueur disponible sur Mistral');
 $('rigourBtn').onclick();await send('Suite');
 check(!last().messages[0].content.includes('Sois rigoureux.')&&cfg.agentMode,'désactivation sans quitter le mode professeur');
 $('rigourBtn').onclick();newChat();
 check(!cfg.requestRigour&&cfg.model===ECO_MODEL,'Rigueur inactive à l’ouverture d’un fil');
}
{
 const available=modelList().map(model=>model.id);
 check(!ids.some(id=>['ecoBtn','solBtn','heliumBtn','astraBtn'].includes(id)),'aucun raccourci modèle sous le dialogue');
 check([...RETIRED_CHAT_MODELS].every(model=>!available.includes(model)),'trois modèles retirés du catalogue');
 check(modelList().some(m=>m.id===SONNET_MODEL),'Sonnet au catalogue');
 $('model').onchange({target:{value:SONNET_MODEL}});
 $('rigourBtn').onclick();$('rigourBtn').onclick();
 check(cfg.model===SONNET_MODEL&&supportsQuickOptions(cfg.model),'Sonnet conservé après bascule Rigueur');
 const cap=openRouterCapabilities.get(SONNET_MODEL);
 openRouterCapabilities.set(SONNET_MODEL,{...cap,supportedParameters:['max_tokens','reasoning_effort'],maxCompletionTokens:3500});
 cfg.maxTokens=9000;cfg.reasoningEffort='high';
 await send();check(last().reasoning_effort==='high'&&last().max_tokens===3500,'plafond fournisseur et variante effort');
 check(chatTokenLimit(SONNET_MODEL)===3500,'plafond affiché pour la reprise conforme au fournisseur');
 openRouterCapabilities.set(SONNET_MODEL,cap);
 cfg.maxTokens=2048;
 const before=calls.length;reason='emptyReasoning';const failed=await send();reason='stop';
 check(last().max_tokens===2048&&last().reasoning.effort==='high','préférences manuelles conservées');
 check(failed.failed&&failed.content.includes('2048')&&calls.length===before+1,'raisonnement seul sans relance');
 cfg.reasoningEffort='auto';
 for(const model of RETIRED_CHAT_MODELS){
   restoreConversationModel({lastModel:model});
   check(cfg.model===ECO_MODEL,'réouverture d’un ancien fil sur Ember '+model);
   check(resumeModel({usage:{teaching:{model,mode:'professor'}}})===PROFESSOR_MODEL,'reprise d’un ancien cours sur Mistral '+model);
 }
 restoreConversationModel({lastModel:ECO_MODEL});check(cfg.model===ECO_MODEL&&quickModel()===ECO_MODEL,'ancien fil Ember');
 restoreConversationModel({lastModel:SPARK_MODEL});check(cfg.model===DEFAULT_CHAT_MODEL&&quickModel()===ECO_MODEL,'sortie ancien approfondi');
 cfg.solQuick=true;newChat();check(cfg.model===DEFAULT_CHAT_MODEL&&quickModel()===ECO_MODEL&&!cfg.solQuick,'nouveau fil après migration');
}
{
 newChat();
 check(!ids.some(id=>/^words\d+$/.test(id)),'aucun bouton de longueur en mots');
 const start=calls.length;
 $('maxTokens').oninput({target:{value:'11000'}});
 check(calls.length===start,'réglage sans appel');
 await send();
 check(last().model===ECO_MODEL&&last().max_tokens===11000,'plafond saisi transmis sur Ember');
 $('agentBtn').onclick();
 await send();
 check(last().model===mistralApiModel(PROFESSOR_MODEL)&&last().max_tokens===MAX_MISTRAL_TOKENS,'limite technique Mistral');
 $('agentBtn').onclick();
 check(cfg.maxTokens===11000&&chatTokenLimit()===11000,'valeur conservée entre les modes');
 newChat();
 check(cfg.maxTokens===11000&&cfg.model===ECO_MODEL,'valeur conservée après ouverture d’un fil');
 cfg.maxTokens=DEFAULT_CHAT_TOKENS;
}
{
 const conversation=current(), button=document.createElement('button'), previousCalls=calls.length;
 const archived={chapterData:{title:'Cours archivé',language:'français',sections:[{title:'Introduction',before:'Texte conservé.'}]}};
 await reopenChapter(conversation,archived,button);
 check(chapter.title==='Cours archivé'&&chapter.sections[0].before==='Texte conservé.','ancien chapitre accessible depuis son message');
 check(calls.length===previousCalls,'lecture d’un ancien chapitre sans appel à un modèle');
}
{
 newChat();
 const originalEnsure=ensureOpenRouterCapabilities, originalChat=current();
 let ready;
 ensureOpenRouterCapabilities=()=>new Promise(resolve=>{ready=resolve});
 pendingFiles=[{name:'pièce.png',isImage:true,data:'data:image/png;base64,AA=='}];
 try{
   const sent=send('Décris cette image');
   check(typeof ready==='function','envoi en attente du catalogue');
   newChat();
   const newId=activeId;
   ready(true);
   await sent;
   const content=last().messages.at(-1).content;
   check(Array.isArray(content)&&content[1].image_url.url==='data:image/png;base64,AA==','pièce jointe conservée si le fil change pendant l’envoi');
   check(activeId===newId&&current().messages.length===0&&!originalChat.messages.at(-1).failed,'réponse isolée dans son fil d’origine');
 }finally{ensureOpenRouterCapabilities=originalEnsure}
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
check(!ids.includes('reactionBtn')&&!ids.includes('reactionDialog')&&!appHtml.includes('Molécules et réactions')&&!sourceCode.includes('reactionInstruction'),'retrait de Molécules et réactions');
check(!ids.includes('mechBtn')&&!ids.includes('mechDialog')&&!sourceCode.includes('data-mechanism')&&typeof mechGenerate==='undefined','retrait de la fiole et des raccourcis');
check(['drawImage','drawGemini'].every(id=>ids.includes(id)),'conservation des deux outils de dessin');
check(!ids.includes('dsBtn')&&!ids.includes('dsDialog')&&!appHtml.includes('DrawScience'),'retrait de DrawScience');
check(typeof dsRun==='undefined'&&typeof dsCall==='undefined','suppression des appels DrawScience');
check(['drawImage','drawGemini'].every(id=>typeof $(id).onclick==='function'),'commandes de dessin actives');

{
 const ids=modelList().map(x=>x.id);
 check(ids.length===17&&new Set(ids).size===17,'17 modèles ciblés et distincts');
 check(MODEL_GROUPS[0].label==='Muse'&&MODEL_GROUPS[0].models.length===4,'4 Muse dans leur rubrique');
 check(!ids.some(id=>/qwen|moonshot|nvidia|gemma|xiaomi|perplexity|gpt-5|^google\/gemini-3|mistral-large/.test(id)),'anciens modèles absents');
 check(resumeModel({usage:{model:'qwen/qwen4-35b-a3b'}})===DEFAULT_CHAT_MODEL,'ancienne réponse redirigée vers Muse');
 const original=proxyFetch, queue=[];
 activeUser={id:'mock'};
 let mode='normal',page=0;
 const plan='=== PLAN IMAGE ===\n[E1] Étape initiale, repère bleu, ligand et récepteur de la membrane.\n[E2] Étape suivante, repère vert, relais intracellulaire.\n=== EXPLICATION ===\n[E1] Le ligand se fixe au récepteur de la membrane et modifie son état.\n[E2] Le récepteur transmet ensuite le signal à un relais intracellulaire.';
 const image='data:image/png;base64,QQ==';
 proxyFetch=async(action,body)=>{
  queue.push({action,body});
  const usage={prompt_tokens:110,completion_tokens:220,input_tokens:110,output_tokens:220,cost:.01,is_byok:false};
  if(action==='openai-image')return Response.json({data:[{b64_json:'QQ=='}],usage});
  if(body.modalities){
    if(++page===2&&mode==='fail2')return Response.json({error:{message:'incident simulé'}},{status:503});
    return Response.json({choices:[{message:{images:[{image_url:{url:image}}]}}],usage})
  }
  return Response.json({choices:[{finish_reason:mode==='short'&&queue.length===1?'max_output_tokens':'stop',message:{content:mode==='invalid'?plan.replace('[E2] Le','[E3] Le'):plan}}],usage})
 };
 const draw=async engine=>{
  newChat();queue.length=0;page=0;
  $('input').value='Signalisation';
  await drawImage({kind:'scientific',format:'landscape',domain:'auto',level:'Université',instructions:'Test',engine});
  return current().messages;
 };
 for(const engine of ['auto','gemini']){
   const messages=await draw(engine);
   check(messages.filter(m=>m.image).length===2&&queue.length===3,'deux planches '+engine);
   check(queue[0].body.max_tokens===8192,'plafond de préparation');
   check(messages.at(-1).content.includes('Étape 2')&&messages.at(-1).plates,'explication finale');
   const prompts=queue.slice(1).map(x=>x.body.prompt||x.body.messages[0].content[0].text);
   check(prompts[0].includes('Page 1/2')&&prompts[1].includes('Page 2/2')&&prompts.every(p=>p.includes('[E2] Étape suivante')),'repères communs');
   check(engine==='auto'?queue[1].body.n===1:queue[1].body.image_config.aspect_ratio==='3:2','requête image bornée');
 }
 mode='short';await draw('gemini');check(queue.length===4&&queue[1].body.messages[0].content.includes('quatre étapes'),'une reprise concise après coupure');
 mode='invalid';const errors=await draw('gemini');check(errors.at(-1).failed&&queue.length===1,'aucune image si repères contradictoires');
 mode='fail2';const partial=await draw('gemini'), note=partial.at(-1);
 check(missingPlates(current(),note).join()==='1'&&partial.filter(m=>m.image).length===1,'échec deuxième planche isolé');
 const read=unpackCloudMessage({role:'assistant',content:cloudContent(note)});
 check(read.plates.visualPrompt===note.plates.visualPrompt,'plan conservé après synchronisation');
 await Promise.all([completePlate(current(),note,1),completePlate(current(),note,1)]);
 check(queue.length===4&&partial.filter(m=>m.image).length===2&&!missingPlates(current(),note).length,'reprise unique deuxième planche');
 check(!apiMessages(current(),teachingProfile()).some(m=>m.content.includes('incident simulé')),'incident absent du contexte suivant');
 check(gptImage2Usage({input_tokens:1000,output_tokens:1000}).cost===.035,'coût image standard');
 const cap=openRouterCapabilities.get(ECO_MODEL);
 openRouterCapabilities.set(ECO_MODEL,{...cap,contextLength:500});
 let stopped=false;try{checkContextBudget({model:ECO_MODEL,max_tokens:400,messages:[{role:'user',content:'x'.repeat(500)}]},false)}catch{stopped=true}
 check(stopped,'fil trop long détecté avant envoi');
 openRouterCapabilities.set(ECO_MODEL,cap);proxyFetch=original;
 branchConversationAt(partial.indexOf(note));
 const copied=current().messages.find(m=>m.plates);
 check(copied&&copied.id!==note.id&&missingPlates(current(),copied).join()==='1','reprise de planche dans une branche');
}


`;
s=s.split('const launchNewConversation=')[0]+tests
vm.runInNewContext(init+'; (async function bootSimpleBrain(){'+s+'})()',ctx)
 .then(()=>console.log(passed+' contrôles réussis'))
 .catch(e=>{console.error(e);process.exitCode=1})
