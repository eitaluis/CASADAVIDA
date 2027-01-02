import {listCustomPlayers} from '../src/custom-player-save.mjs?v=cdv-unified-20261231-84';
import {MATCH_KEY} from './cdv-match.mjs?v=cdv-unified-20270102-91';
import {classAvailable,elementAvailable,profileAvailable,defaultClass,defaultElement,randomRoster} from './class-availability.mjs?v=cdv-unified-20261231-79';
const qs=(s)=>document.querySelector(s);
const state={mode:'1v1',classId:defaultClass(),elementId:defaultElement(),profile:null,step:1,furthest:1,match:null};
const cards=[
 ['combat','Mago de Combate','combat','✦','Combate corpo a corpo, Khopesh e Avatar.'],
 ['elemental','Mago Elemental','elemental','◈','Escolha '+(elementAvailable('water')?'fogo, terra, água ou ar.':'fogo, terra ou ar.')],
 ['divine-words','Palavras Divinas','divine','☀','Palavras de poder, visão do Duat e voo com asas de luz.'],
 ['necromancy','Necromancia','necromancy','☾','Invocação de esqueletos.'],
 ['amulet-maker','Artífice de Amuletos','amulet-maker','✧','Sau: selos, amuletos e correntes de Ptah.'],
 ['animal-charmer','Encantador de Animais','animal-charmer','✦','Serpentes, escaravelhos e crocodilos.']
];
const elements=[['fire','Fogo','✸','#fa9a5e'],['earth','Terra','◆','#c9b07b'],['water','Água','≈','#82d6e2'],['air','Ar','≋','#c7e5e3']];

 // Original solar/geometric glyphs inspired by the Egyptian architectural
 // vocabulary. They are abstract navigation icons, not claims of hieroglyphic translation.
const glyphs={
 combat:'<path d="M7 6 18 17m-3-5 3 5-5-3M4 20l15-15m-3 1 3-1-1 3M4 5l8 7m-7 5 3 3"/><path d="M3 21 7 17m10 0 4 4"/>',
 elemental:'<path d="M12 2 22 12 12 22 2 12Z"/><path d="M12 5v14M5 12h14M8 8l8 8m0-8-8 8"/><circle cx="12" cy="12" r="3"/>',
 'divine-words':'<path d="M4 6q5-2 8 2 3-4 8-2v13q-5-1-8 2-3-3-8-2ZM12 8v13m-4-9 2 1m4 0 2-1"/><path d="M8 3h8m-4-2v4"/>',
 'amulet-maker':'<path d="M12 11c-5 0-6-7 0-9 6 2 5 9 0 9ZM12 11v11M5 12h14M9 22h6"/><circle cx="12" cy="12" r="10" stroke-opacity=".55"/>',
 'animal-charmer':'<path d="M4 20c12 0 14-5 8-8-8-4 0-11 4-7 2 2 0 4-2 4M15 3l5 2-4 3"/>',
 necromancy:'<path d="M6 18q-4-3-4-8 7 0 10 9 3-9 10-9 0 5-4 8M12 3v15m-3-12 3-3 3 3M7 21h10"/><circle cx="12" cy="10" r="2.5"/>',
 fire:'<path d="M12 2q5 5 3 10 3-1 3-4 5 11-6 13Q1 18 7 8q0 5 3 6-2-6 2-12Z"/>',
 earth:'<path d="m2 18 8-13 5 8 3-4 4 9Zm-1 3h22M9 10l2 3"/>',
 water:'<path d="M2 15Q5 2 13 6q6 1 6 7-6-6-8 1-1 5 11 3M2 20q4-3 8 0t12 0"/>',
 air:'<path d="M2 8h13q5 0 5-3 0-4-4-2M2 12h17q5 0 3 4-1 2-4 1M2 16h9q4 0 3 4"/>'
};
const glyph=(id)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[id]??glyphs.elemental)+'</svg>';

const lockBadge=(compact=false)=>{
 const badge=document.createElement('span');badge.className='class-lock'+(compact?' affinity-lock':'');badge.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"/><rect x="5.5" y="10" width="13" height="11" rx="2"/><path d="M12 14v3"/></svg><span>Bloqueado</span>';return badge;
};
const markPaused=(button,label,compact=false)=>{button.disabled=true;button.setAttribute('aria-disabled','true');button.setAttribute('aria-label',label+' — temporariamente bloqueado');button.setAttribute('title','Temporariamente indisponível');button.classList.add('paused');button.append(lockBadge(compact));};
const classFor=id=>cards.find(c=>c[0]===id)??cards[0];
const artFor=id=>{const im=document.createElement('img');im.className='card-art';im.src='./illustrations/'+classFor(id)[0]+'.webp';im.alt='';im.decoding='async';im.setAttribute('aria-hidden','true');return im;};
function setStep(n){
 state.step=n;state.furthest=Math.max(n,state.furthest);
 for(let i=1;i<=3;i++){qs('#step'+i).hidden=i!==n;const button=qs('[data-step="'+i+'"]');button.disabled=i>state.furthest;if(i===n)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
 window.scrollTo(0,0);
}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.step);if(n<=state.furthest){if(n===3){beginMatch();return;}setStep(n);}});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;state.furthest=2;for(const x of document.querySelectorAll('[data-mode]')){x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));}qs('[data-step="3"]').disabled=true;});
function setClass(id){if(!classAvailable(id))return false;state.classId=id;state.furthest=Math.min(state.furthest,2);qs('[data-step="3"]').disabled=true;for(const el of qs('#classes').children){el.classList.toggle('selected',el.dataset.klass===id);el.setAttribute('aria-pressed',String(el.dataset.klass===id));}qs('#affinities').hidden=id!=='elemental';}
function setElement(id){if(!elementAvailable(id))return false;state.elementId=id;state.furthest=Math.min(state.furthest,2);for(const el of qs('#elements').children){el.classList.toggle('selected',el.dataset.element===id);el.setAttribute('aria-pressed',String(el.dataset.element===id));}qs('[data-step="3"]').disabled=true;}
for(const [id,label,art,mark,desc] of cards){
 const b=document.createElement('button');b.type='button';b.className='class';b.dataset.klass=id;const m=document.createElement('span');m.className='mark';m.innerHTML=glyph(id);const t=document.createElement('strong');t.textContent=label;const s=document.createElement('small');s.textContent=desc;b.append(m,t,s);if(!classAvailable(id))markPaused(b,label);else b.addEventListener('click',()=>{state.profile=null;if(qs('#savedMage'))qs('#savedMage').value='';setClass(id);});qs('#classes').append(b);
}
for(const [id,label,mark,color] of elements){const b=document.createElement('button');b.type='button';b.className='element';b.dataset.element=id;b.style.setProperty('--element',color);const s=document.createElement('span');s.innerHTML=glyph(id);b.append(s,document.createTextNode(label));if(!elementAvailable(id))markPaused(b,label,true);else b.onclick=()=>{state.profile=null;if(qs('#savedMage'))qs('#savedMage').value='';setElement(id);};qs('#elements').append(b);}
setClass(defaultClass());setElement(defaultElement());
const saved=listCustomPlayers();if(saved.length){const select=document.createElement('select');select.id='savedMage';select.setAttribute('aria-label','Seu mago salvo');select.append(new Option('Escolher uma classe',''));for(const p of saved){const opt=new Option(p.name+(profileAvailable(p)?'':' — temporariamente indisponível'),p.id);opt.disabled=!profileAvailable(p);select.append(opt);}qs('#players').append(select);select.onchange=()=>{state.profile=saved.find(p=>p.id===select.value&&profileAvailable(p))??null;if(state.profile){setClass(state.profile.classId);setElement(state.profile.elementId??defaultElement());}};}
function draw(){
 const roster=randomRoster();
 const self={name:state.profile?.name??classFor(state.classId)[1],classId:state.classId,elementId:state.elementId,you:true};
 const makeFighter=(player,tag)=>{const node=document.createElement('article');node.className='fighter'+(player.you?' you':'');node.dataset.klass=classFor(player.classId)[0];node.append(artFor(player.classId));node.dataset.name=player.name;const role=document.createElement('span');role.textContent=tag;const crest=document.createElement('i');crest.className='fighter-crest';crest.innerHTML=glyph(player.classId);const title=document.createElement('strong');title.textContent=player.name;const cls=document.createElement('small');cls.textContent=classFor(player.classId)[1]+(player.classId==='elemental'?' · '+(elements.find(e=>e[0]===player.elementId)?.[1]??'Elemento'):'');node.append(role,crest,title,cls);return node;};
 const makeTeam=(label,actors)=>{const team=document.createElement('div');team.className='team'+(actors.length>1?' duo':'');const head=document.createElement('div');head.className='team-label';head.textContent=label;team.append(head,...actors.map(([p,role])=>makeFighter(p,role)));return team;};
 const duo=state.mode==='2v2',ffa=state.mode==='ffa3';const mark=document.createElement('span');mark.className='vs-mark';mark.innerHTML='<i aria-hidden="true"></i><strong>VS</strong>';mark.setAttribute('aria-label','contra');
 qs('#vsLabel').textContent=(ffa?'Todos contra todos · 3 jogadores':duo?'Duelo em equipe · 2 × 2':'Duelo individual · 1 × 1')+' · Primeiro Nomo';
 state.match={mode:state.mode,player:self,ally:duo?roster[0]:null,rivals:duo?[roster[1],roster[2]]:ffa?[roster[0],roster[1]]:[roster[0]]};
 qs('#versus').replaceChildren(makeTeam(duo?'Sua equipe':'Você',duo?[[self,'Seu mago'],[roster[0],'Aliado NPC']]:[[self,'Seu mago']]),mark,makeTeam(duo?'Equipe adversária':'Rival',duo?[[roster[1],'Rival NPC'],[roster[2],'Rival NPC']]:ffa?[[roster[0],'Rival NPC'],[roster[1],'Rival NPC']]:[[roster[0],'Rival NPC']]));
}
qs('#next1').onclick=()=>setStep(2);
qs('#back2').onclick=()=>setStep(1);
let opening=false;
function beginMatch(reuse=false){
 if(opening)return;
 if(!profileAvailable(state)||state.profile&&!profileAvailable(state.profile))return;
 if(!reuse||!state.match)draw();setStep(3);opening=true;document.body.dataset.matchLoading='true';
 qs('#selectionRecovery').hidden=true;qs('.selection-transition').textContent='Preparando confronto…';
 try{sessionStorage.setItem(MATCH_KEY,JSON.stringify(state.match));}
 catch{opening=false;delete document.body.dataset.matchLoading;qs('.selection-transition').textContent='Não conseguimos guardar a seleção do duelo. Tente novamente.';qs('#selectionRecovery').hidden=false;return;}
 // This paint is the same illustrated VS while navigation starts. The next
 // page owns the actual asset pipeline, with no simulated wait.
 requestAnimationFrame(()=>location.assign('./index.html?v=cdv-unified-20270102-91'));
}
qs('#next2').onclick=()=>beginMatch();
qs('#back3').onclick=()=>{opening=false;delete document.body.dataset.matchLoading;setStep(2);};
qs('#visit').onclick=()=>beginMatch(true);
setStep(1);
if(new URLSearchParams(location.search).get('unavailable')==='1'){
 const notice=document.createElement('p');notice.className='availability-notice';notice.setAttribute('role','status');notice.textContent='Este mago está temporariamente indisponível. Escolha outra classe; seus personagens salvos continuam guardados.';qs('#players').append(notice);setStep(2);
}
