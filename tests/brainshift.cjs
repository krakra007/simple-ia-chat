// Node.js 22+ · node tests/brainshift.cjs · aucun accès réseau
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[1].split('</script>')[0]
const init="window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:'mock'}}}}),onAuthStateChange(){}}})}\n window.calls=[];window.reason='stop';window.confirm=()=>true;window.alert=()=>{};\n window.fetch=async (url,o)=>{\n if(!url.endsWith('ai-proxy'))return Response.json({data:[]});\n const {body}=JSON.parse(o.body);calls.push(body);\n if(reason==='fail')return Response.json({error:{message:'failure'}},{status:500});\n if(reason==='eof')return new Response('data: {\"choices\":[{\"delta\":{\"content\":\"fragment\"}}]}\\n\\n');\n return Response.json({id:'sim',choices:[{message:{content:'réponse'},finish_reason:reason}],usage:{prompt_tokens:1000,completion_tokens:200,cost:0.01,is_byok:false}})}";
const el=()=>new Proxy({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',children:[],options:[],files:[],querySelectorAll(){return []},querySelector(){return el()},getContext(){return el()}},{get:(o,k)=>k in o?o[k]:()=>{}})
let nodes={},ctx={innerWidth:1000,console,crypto,URLSearchParams,URL,AbortController,Response,TextDecoder,structuredClone,document:Object.assign(el(),{body:el(),documentElement:el(),createElement:el,getElementById:id=>nodes[id]??=el()}),navigator:{},location:{search:'',href:'https://audit.test/'},localStorage:el(),history:el(),matchMedia:el,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},Option:function(){return el()},Image:function(){return el()},ResizeObserver:function(){return el()}}
ctx.window=ctx;ctx.sHasSol=s.includes("$(\x27solBtn\x27).onclick")

const ids=[...fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>\n(async function bootSimpleBrain(){')[0].matchAll(/\bid="([a-zA-Z][\w-]*)"/g)].map(m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Identifiant HTML dupliqué');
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
{
 const count=calls.length;
 mechOpen('pourquoi à ph alcaliln l’ARN est hydrolisé ?');
 check(!$('mechCustom').hidden&&$('mechArt').hidden&&$('mechText').value.includes('ARN'),'réponse éditable sans planche');
 $('input').value='Phosphorylation de la sérine';
 $('mechBtn').onclick();
 check(!$('mechText').value&&$('mechArt').hidden&&$('mechPaid').disabled,'ouverture vide même avec un brouillon');
 $('mechDraft').onclick();
 check($('mechText').value===$('input').value&&$('mechArt').hidden,'import du brouillon sans dessin');
  const mechEster={title:'Hydrolyse basique du méthanoate de méthyle',atoms:[['CH',0,202,152],['O',0,202,49],['O',0,322,211],['CH₃',0,395,127],['O',-1,73,211],['H',0,200,312]],bonds:[[0,1,2],[0,2,1],[2,3,1],[4,5,1]],steps:[
    {label:'Addition nucléophile',moves:[[[4],[4,0],-1],[[0,1],[1],1]],caption:'OH⁻ attaque le carbone du carbonyle.',note:'Le doublet π passe sur l’oxygène.',names:'Méthanoate de méthyle + hydroxyde'},
    {label:'Élimination',moves:[[[1],[1,0],1],[[0,2],[2],1]],caption:'La double liaison C=O se reforme.',note:'Le méthanolate est libéré.',names:'Intermédiaire tétraédrique'},
    {label:'Transfert de proton',moves:[[[2],[2,5],-1],[[4,5],[4],-1]],caption:'Le méthanolate capte le proton acide.',note:'Le doublet O–H reste sur le carboxylate.',names:'Acide méthanoïque + méthanolate'}],
    products:'Méthanoate + méthanol',summary:'Le carboxylate est stabilisé par résonance.',detail:'Une seule forme mésomère est représentée.'};
  const mechSn={title:'Substitution nucléophile bimoléculaire',atoms:[['OH',-1,64,174],['CH₃',0,225,174],['Br',0,389,174]],bonds:[[1,2,1]],steps:[
    {label:'Attaque et départ simultanés',moves:[[[0],[0,1],-1],[[1,2],[2],-1]],caption:'OH⁻ attaque le carbone du côté opposé au brome.',note:'Les deux déplacements sont concertés.',names:'Hydroxyde + bromométhane'}],products:'Méthanol + bromure',summary:'La liaison C–O remplace la liaison C–Br.',detail:'Le bromure emporte le doublet de la liaison rompue.'};
 const phosphate={atoms:[['P',0,225,171],['O',0,225,55],['O',-1,145,250],['O',-1,300,250],['O',0,315,171],['R₁',0,400,171],['O',-1,135,171],['R₂',0,45,171]],bonds:[[0,1,2],[0,2,1],[0,3,1],[0,4,1],[4,5,1],[6,7,1]],steps:[{moves:[[[6],[6,0],-1],[[0,4],[4],-1]]}]};
 check(mechStates(phosphate).at(-1).q[4]===-1,'transfert avec phosphore et groupes spectateurs');
 for(const plan of [mechSn,mechEster]){
   const states=mechStates(plan),svg=mechDraw(plan,states);
   check(states.length===plan.steps.length+1&&svg.includes(plan.products),'produits');
   check(states.every(s=>s.q.reduce((a,b)=>a+b,0)===-1),'charge à chaque étape');
   check(svg.includes(mechBlue)&&svg.includes(mechGreen)&&svg.includes(mechRed),'code couleur');
 }
 check(mechStates(mechEster).at(-1).q.join()==='0,0,0,0,-1,0','carboxylate');
 const bad=mutate=>{const p=structuredClone(mechSn);mutate(p);try{mechDraw(p,mechStates(p));return false}catch{return true}};
 check(bad(p=>p.steps[0].moves.pop()),'carbone surchargé');
 check(bad(p=>p.steps[0].moves[0][0]=[1]),'absence de doublet');
 check(bad(p=>p.title='<script>'),'rejet du balisage');
 check(bad(p=>p.bonds.push([1,2,1])),'liaison répétée');
 check(bad(p=>p.atoms[1][2]=64),'chevauchement');
 check(bad(p=>p.steps[0].moves[0][1]=[0,8]),'référence absente');
 mechOpen('autre réaction');check(!$('mechCustom').hidden&&$('mechArt').hidden,'absence de fausse correspondance');
 check(calls.length===count,'aucun appel automatique');
 const oldUser=activeUser,askModel=requestDrawingJson,verify=mechRdkit,oldConfirm=window.confirm;
 let requests=0,review=true,invalid=false;const sent=[];
 try{
   activeUser={id:'mock'};
   window.confirm=()=>false;
   requestDrawingJson=async(_,body)=>{
     requests++;sent.push(body.messages);
     return {choices:[{finish_reason:'stop',message:{content:JSON.stringify(body.max_tokens===3000?(invalid?{}:mechSn):{ok:review})}}]};
   };
   mechRdkit=async()=>{};
   await mechGenerate();check(requests===0,'annulation avant facturation');
   window.confirm=()=>true;
   mechOpen('Illustrer la substitution du bromométhane par hydroxyde');
   await mechGenerate();check(requests===2&&$('mechArt').innerHTML.includes('PROPOSITION IA'),'création et relecture simulées');
   check(decodeURIComponent($('mechSave').href.split(',')[1])===$('mechArt').innerHTML,'export du plan calculé');
   $('mechEdit').onclick();check($('mechArt').hidden&&$('mechText').value.includes('bromométhane'),'retour au texte');
   review=false;mechOpen('réaction inconnue');$('mechMode').value='vector';await mechGenerate();
   check(requests===4&&$('mechArt').hidden,'relecture défavorable');
   invalid=true;await mechGenerate();check(requests===5&&!mechJob,'sans relance sur échec');
   for(const [subject,kind] of [['ARN en milieu alcalin','reaction'],['Phosphorylation de la sérine','reaction'],['Hydrolyse basique du méthanoate de méthyle','vector'],['bromométhane et hydroxyde','vector'],['Comparer les structures ADN et ARN','compare'],['Signalisation de l’insuline, compartiments','pathway'],['Mécanisme SN₂','vector'],['Structure des protéines','structure'],['Cellule animale','general']]){
    check(mechRoute(subject).kind===kind,'orientation '+subject);
   }
   const dna='ADN B en coupe transversale, liaisons hydrogène, grand sillon et petit sillon. Deux vues, carré ou vertical. Prompt négatif : sillons de taille égale';
   mechOpen(dna);
   check(mechSelection().kind==='structure'&&mechSelection().ratio==='1:1'&&requests===5,'orientation locale ADN');
   check(mechRoute('ADN vertical').ratio==='2:3'&&mechRoute(dna,'general','3:2').ratio==='3:2','formats');
   const pics=[],url='data:image/png;base64,AAAA';
   let fail='',ok=false;
   requestDrawingJson=async(_,body)=>{
     pics.push(body);
     if(body.modalities)return {usage:{cost:0.02},choices:[{message:{images:[{image_url:{url:fail==='image'?'bad':url}}]}}]};
     if(fail==='review')throw Error('interruption');
     return {usage:{cost:0.001,is_byok:false},choices:[{finish_reason:'stop',message:{content:JSON.stringify({ok,issues:ok?[]:['légende inversée'],correction:ok?'':'Inverser les légendes'})}}]};
   };
   await $('mechPaid').onclick();
   check(pics.length===2&&pics[0].model===REFERENCE_IMAGE_MODEL&&pics[0].messages[0].content[0].text.includes(dna)&&pics[0].image_config.aspect_ratio==='1:1','demande ADN intégrale sans mécanisme');
   check(pics[1].model===mechModel&&pics[1].messages[1].content[1].image_url.url===url&&$('mechSave').href===url,'relecture de la véritable image et export');
   check($('mechNotes').value.includes('Inverser')&&!$('mechFix').hidden&&$('mechStatus').textContent.includes('0.021'),'suggestion et cumul '+$('mechStatus').textContent);
   window.confirm=()=>false;await $('mechCorrect').onclick();check(pics.length===2,'confirmation obligatoire');
   window.confirm=()=>true;ok=true;await $('mechCorrect').onclick();
   check(pics.length===4&&pics[2].messages[0].content[1].image_url.url===url&&pics[2].messages[0].content[0].text.includes('Inverser')&&!$('mechNotes').value,'correction avec référence et seconde relecture');
   fail='image';$('mechNotes').value='Décaler la légende';await mechGenerate(true);
   check(pics.length===5&&$('mechSave').href===url&&$('mechStatus').textContent.includes('conservée'),'échec de correction');
   fail='review';await mechGenerate(true);
   check(pics.length===7&&!$('mechArt').hidden&&$('mechStatus').textContent.includes('non vérifiée'),'relecture indisponible sans relance');
   mechOpen(dna);
   requestDrawingJson=async()=>{pics.push({});$('mechStop').onclick();return {}};
   await mechGenerate();check(pics.length===8&&!mechJob&&$('mechArt').hidden&&$('mechStatus').textContent.includes('Arrêt'),'arrêt sans relecture');
   mechOpen();check(!mechPicture&&$('mechFix').hidden&&$('mechArt').hidden,'nouvelle demande vierge');
 }finally{activeUser=oldUser;requestDrawingJson=askModel;mechRdkit=verify;window.confirm=oldConfirm}
}

`;
s=s.split('const launchNewConversation=')[0]+tests
vm.runInNewContext(init+'; (async function bootSimpleBrain(){'+s+'})()',ctx)
 .then(()=>console.log(passed+' contrôles réussis'))
 .catch(e=>{console.error(e);process.exitCode=1})
