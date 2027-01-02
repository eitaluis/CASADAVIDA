import {actorClassLabel,participantsFor} from './cdv-match.mjs?v=cdv-unified-20261231-89';
// No timer estimates: this is weighted progress on actual completed tasks.
// Fraction updates are allowed only for measurable byte downloads.
const PLAN=[['art',1,'Ilustrações do confronto'],['font',1,'Tipografia'],['engine',2,'Motor gráfico'],['renderer',1,'Contexto gráfico'],['stone',1,'Textura de arenito'],['floor',1,'Textura do piso'],['arena',2,'Construindo o pátio']];
const $=(r,s)=>r.querySelector(s);
const htmlNode=(doc,t,c,txt)=>{const n=doc.createElement(t);if(c)n.className=c;if(txt!=null)n.textContent=txt;return n;};
export function createArenaLoading({match,host=document.body,show=true}={}){
 const doc=host.ownerDocument,root=doc.getElementById('cdvLoading'),parts=participantsFor(match);
 if(!root)throw new Error('Área de carregamento indisponível');
 const plan=new Map([...PLAN,...[...parts.player,...parts.rivals].map(p=>['actor:'+p.id,3,'Preparando '+p.actor.name]),['authority',2,'Preparando regras e equipamento'],['hud',1,'Preparando controles'],['prewarm',3,'Preparando gráficos'],['check',1,'Verificando arena']].map(([id,w,label])=>[id,{id,w,label,pct:0}]));
 const total=[...plan.values()].reduce((s,p)=>s+p.w,0);let failure=null,finished=false,phase='loading',current='engine';
 const progressbar=$(root,'.cdv-load-bar'),bar=$(root,'.cdv-load-bar i'),number=$(root,'.cdv-load-percent'),label=$(root,'.cdv-load-phase'),completeStatus=$(root,'.cdv-load-count');
 const status=$(root,'.cdv-load-error'),actions=$(root,'.cdv-load-actions');
 root.hidden=!show;root.dataset.state='loading';root.dataset.mode=match.mode;
 if(show)host.dataset.arenaLoading='true';
 function renderParticipants(teamNode,actors){
  teamNode.replaceChildren();
  const head=htmlNode(doc,'small','cdv-load-team-label',actors[0]?.id===(match.multiplayer?.localId??'player')?(match.mode==='2v2'?'Sua equipe':'Você'):(match.mode==='ffa3'?'Rivais independentes':match.mode==='2v2'?'Equipe adversária':'Rival'));teamNode.append(head);
  const cards=htmlNode(doc,'div','cdv-load-cards');
  for(const p of actors){
   const card=htmlNode(doc,'article','cdv-load-card');card.dataset.role=p.id;card.dataset.klass=p.actor.classId;
   const im=htmlNode(doc,'img');im.src='./illustrations/'+p.actor.classId+'.webp';im.alt='';im.decoding='async';card.append(im,htmlNode(doc,'span','cdv-load-role',p.role),htmlNode(doc,'strong','cdv-load-name',p.actor.name),htmlNode(doc,'small','cdv-load-class',actorClassLabel(p.actor)));cards.append(card);
  }
  teamNode.append(cards);return cards;
 }
 renderParticipants($(root,'.cdv-load-yours'),parts.player);renderParticipants($(root,'.cdv-load-rivals'),parts.rivals);
 $(root,'.cdv-load-format').textContent=match.mode==='ffa3'?'Todos contra todos · 3 jogadores':match.mode==='2v2'?'Duelo em equipe · 2 × 2':'Duelo individual · 1 × 1';
 function snapshot(){const done=[...plan.values()].filter(p=>p.pct===1).length,weighted=[...plan.values()].reduce((s,p)=>s+p.pct*p.w,0);return {phase,progress:Math.max(0,Math.min(1,weighted/total)),done,total:plan.size,current:plan.get(current)?.label,steps:[...plan.values()].map(v=>({...v}))};}
 function sync(){const s=snapshot(),ratio=Math.floor(s.progress*100);progressbar.setAttribute('aria-valuenow',String(ratio));bar.style.width=ratio+'%';number.textContent=ratio+'%';label.textContent=phase==='ready'?'Arena pronta':(phase==='error'?'Não foi possível preparar o duelo':s.current??'Preparando duelo');completeStatus.textContent=s.done+' de '+s.total+' etapas concluídas';root.dataset.progress=String(ratio);return s;}
 function begin(id,customLabel){if(failure||finished)return false;const p=plan.get(id);if(!p)throw new Error('Etapa desconhecida: '+id);if(customLabel)p.label=String(customLabel);current=id;sync();return true;}
 function progress(id,fraction){if(failure||finished)return false;const p=plan.get(id);if(!p)throw new Error('Etapa desconhecida: '+id);if(!Number.isFinite(fraction))return false;p.pct=Math.max(p.pct,Math.min(.99,Math.max(0,fraction)));sync();return true;}
 function mark(id){if(failure||finished)return false;const p=plan.get(id);if(!p)throw new Error('Etapa desconhecida: '+id);p.pct=1;sync();return true;}
 async function run(id,fn){begin(id);const out=await fn();mark(id);return out;}
 async function prepareAssets(){
  // Decode all visible art and the actual SVG-only/UI font. An absent class
  // image is fatal to the VS, rather than falsely showing a completed asset.
  await Promise.all([
   run('art',()=>Promise.all(Array.from(root.querySelectorAll('.cdv-load-card img'),async im=>{if(im.decode)await im.decode();else if(!im.complete)await new Promise((ok,no)=>{im.addEventListener('load',ok,{once:true});im.addEventListener('error',no,{once:true});});if(!im.naturalWidth)throw new Error('Ilustração do confronto não carregou');}))),
   run('font',async()=>{if(doc.fonts){await doc.fonts.load('600 26px CasaDisplay','Casa da Vida');await doc.fonts.ready;}})
  ]);
 }
 function fail(err){if(finished||failure)return false;failure=err||new Error('Erro de carga');phase='error';root.dataset.state='error';status.hidden=false;status.textContent='Não conseguimos carregar todos os recursos do duelo. Confira a conexão e tente novamente.';actions.hidden=false;sync();return false;}
 let resolveReady;const ready=new Promise(resolve=>{resolveReady=resolve;});
 async function finish(activate=()=>{}){
  if(failure||finished)return false;
  const pending=[...plan.values()].filter(p=>p.pct<1).map(p=>p.id);
  if(pending.length)throw new Error('Arena ainda não pronta: '+pending.join(','));
  phase='ready';root.dataset.state='ready';sync();
  if(show&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   // Only visual fade AFTER readiness. No simulated loading or arbitrary
   // delay: reveal the already-rendered arena as the overlay fades.
   await new Promise(resolve=>{let done=false;const complete=()=>{if(done)return;done=true;root.removeEventListener('transitionend',complete);resolve();};root.addEventListener('transitionend',complete,{once:true});requestAnimationFrame(()=>{root.classList.add('is-opening');setTimeout(complete,420);});});
  }
  try{activate();}catch(err){root.classList.remove('is-opening');fail(err);throw err;}
  finished=true;root.hidden=true;delete host.dataset.arenaLoading;const detail={match,progress:1};
  host.dispatchEvent(new CustomEvent('cdv:arena-ready',{detail,bubbles:true}));resolveReady(detail);
  return true;
 }
 $(root,'.cdv-load-retry').addEventListener('click',()=>location.reload());
 for(const el of root.querySelectorAll('[data-load-back]'))el.addEventListener('click',()=>location.assign(match.multiplayer?'../multiplayer/':'./selection.html?v=cdv-unified-20270102-91'));
 sync();return {begin,mark,progress,run,prepareAssets,finish,fail,waitForReady:()=>ready,snapshot};
}
