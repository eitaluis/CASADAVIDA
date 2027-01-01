// Casa da Vida private, approved clean visual direction. Pure UI: the caller
// owns combat, equipment, health, energy, targeting, jumps and match result.
import {validDuelLoadout,assignDuelSlot,duelPrimaryAction} from './arena-hud-rules.mjs?v=cdv-unified-20261231-89';
const SVG={
 'sau-basic':'<path d="M16 14l15-7 15 9 3 18-13 15-18-3L8 31zM25 19l13 11-13 9-9-9z"/><path d="M6 8l6 5m31 32 7 6M6 44l7-7"/>',
 'sau-containment':'<circle cx="28" cy="28" r="23"/><path d="m28 9 13 19-13 19-13-19Z M17 17l22 22m0-22L17 39"/>',
 'sau-reflection':'<path d="M28 25c-13 0-15-17 0-20 15 3 13 20 0 20ZM28 25v26M15 27h26M8 36l-5 6 8 5m37-11 5 6-8 5"/>',
 'sau-chains':'<path d="M12 30l-5 5c-8 8 4 20 12 12l10-10c4-4 4-9 0-13M44 26l5-5C57 13 45 1 37 9L27 19c-4 4-4 9 0 13M18 38l20-20"/>',
 emblem:'<circle cx="28" cy="11" r="7" fill="currentColor" stroke-width="1"/><path d="M2 19h15q4 9 11 9t11-9h15M5 24h11l7 8M51 24H40l-7 8M9 31h7l5 5m26-5h-7l-5 5M28 30l-6 10 6 10 6-10Z" stroke-width="1.5"/>',
 book:'<path d="M28 12c-8-5-15-7-22-6v37c8-1 15 2 22 8 7-6 14-9 22-8V6c-7-1-14 1-22 6v39M12 15l10 3m-10 8 10 3m12-11 10-3m-10 14 10-3"/>',
 bag:'<path d="M19 9h18l-4 8c11 5 17 13 17 23 0 8-10 11-22 11S6 48 6 40c0-10 6-18 17-23zM23 17h10M18 35h20"/>',
 heart:'<path d="M28 48 9 29C-5 15 12 4 23 14l5 6 5-6c11-10 28 1 14 15Z" fill="currentColor" stroke="none"/>',
 drop:'<path d="M28 4C21 18 10 28 10 37a18 18 0 0 0 36 0C46 28 35 18 28 4Z" fill="currentColor" stroke="none"/>',
 pulse:'<path d="m15 48 24-31M33 9l5 5 7-8m-7 8 7 4m-7-4-2-9m2 9-10 1M11 23h13m-6-6v12"/><path d="m5 42 10-10"/><circle cx="39" cy="14" r="5" stroke-opacity=".5"/>',
 fist:'<path d="M15 46v-9l-5-6V18c0-4 5-6 8-2v-4c0-4 6-5 8-1V9c0-4 7-5 8 0v4c3-3 8-1 8 3v14c0 6-3 9-6 13v3M18 16v9m8-14v14m8-12v12M15 46h21"/>',
 sword:'<path d="M10 35 36 9l10-3-3 10L17 42M9 28l19 19M6 49l10-11"/>',
 jump:'<path d="M28 46V10M14 24l14-14 14 14"/>',
 run:'<path d="m9 18 12-9 8 15 8-3m-16 3-8 11m14-7 15 17M5 39h13"/><circle cx="34" cy="10" r="5"/>',
 more:'<path d="M28 11v34M11 28h34"/><circle cx="28" cy="28" r="24" stroke-opacity=".35"/>',
 less:'<path d="M11 28h34"/><circle cx="28" cy="28" r="24" stroke-opacity=".35"/>',
 'giant-kite':'<path d="M28 9C20 18 13 15 4 10l7 19 9 7 3-8v12l5 10 5-10V28l3 8 9-7 7-19c-9 5-16 8-24-1ZM28 9l-3 6 7 2"/>',
 focus:'<path d="M28 3 53 28 28 53 3 28Z"/><circle cx="28" cy="28" r="7"/>',
 'a-max':'<path d="M28 5c7 13 4 17 9 20 2-2 3-8 3-10 16 16 11 35-12 36S7 37 14 24c2 6 5 8 7 8-2-9 5-18 7-27Z"/><path d="M28 35c3 6 10 12 0 16-10-4-3-10 0-16Z" fill="currentColor"/>',
 'fire-comet':'<circle cx="28" cy="26" r="14"/><path d="M28 3v5m0 38v6M5 26h5m36 0h5M12 10l4 4m24 24 4 4M44 10l-4 4M16 38l-4 4M25 22l7-5 4 9-6 9-9-6 4-7Z"/>',
 'fire-prison':'<path d="M10 39c0-16 5-17 6-25 0 7 7 7 3 16M28 36c-6-13 5-15 0-26 14 10 9 15 9 23M44 40c6-10-4-15 1-23"/><ellipse cx="28" cy="43" rx="24" ry="9"/>',
 'ha-di':'<path d="M28 7v12m0 18v12M7 28h12m18 0h12M10 10l10 10m16 16 10 10M46 10 36 20M20 36 10 46"/><path d="M28 18 38 28 28 38 18 28Z" fill="currentColor"/>',
 ndah:'<path d="M28 4 47 12v15c0 14-12 21-19 25C21 48 9 41 9 27V12Z"/><path d="M28 16v21M18 26h20"/>',
 chalk:'<path d="m8 43 5-12L39 5l11 11-25 26-12 6Z"/><path d="m39 5 11 11M13 31l12 11M8 50h30"/>',
 'l-mun':'<path d="M5 28c14-18 32-18 46 0-14 18-32 18-46 0Zm7-15 32 30"/><circle cx="28" cy="28" r="6"/>',
 'hi-nehm':'<path d="M8 35l14-14-6-6 9-9 25 25-9 9-6-6-14 14M4 44l8 8m29-42 6-6"/>',
 'basic-heal':'<path d="M23 8h10v15h15v10H33v15H23V33H8V23h15Z"/>',
 'elemental-water-wave':'<path d="M4 41c11-4 10-25 27-27 12-2 19 5 19 14-10-10-17-6-19 3-2 9 10 9 20 11M5 48c14-4 18 6 28 0 6-4 11 4 18 0"/>',
 'elemental-ice-trail':'<path d="M28 3v50M6 15l44 26M6 41l44-26M18 10l10 8 10-8M18 46l10-8 10 8M5 26l10 2-3-11M51 30l-10-2 3 11"/>',
 'animal-cobra':'<path d="M16 46q22 5 22-8C38 26 8 34 10 17Q11 3 28 8l11 10-11 5-8-5"/>',
 'animal-scarab-swarm':'<path d="M28 12v37m-3-32q-13-14-20-5-5 8 20 12m6-7q13-14 20-5 5 8-20 12M25 26Q4 17 4 29t21 5m6-8q21-9 21 3t-21 5"/><circle cx="28" cy="11" r="4"/>',
 'animal-crocodile':'<path d="M3 34l13-13 18 2 11-8 8 5-11 8 11 5-15 3H15L3 44zm15-13-2-10m9 25v10m12-10 5 9"/>',
 'water-basic':'<path d="m9 45 8-12m-4 10 5-1M19 34l8-18 19-8-5 20-17 14Z M27 16l7 8 7 4m-7-4-10 18M9 23l7-3"/>',
 'elemental-frost-field':'<path d="M3 42h50M28 7v27M16 14l24 14M16 28l24-14M9 42l9-12 8 12m4 0 9-13 9 13"/><path d="M10 49h11m10 0h15"/>',
 'fire-basic':'<path d="M28 5c6 12-1 15 8 21 5-3 7-7 7-11 10 15 2 36-15 36S7 34 15 22c2 6 5 8 9 6-2-11 4-16 4-23Z"/>',
 'divine-basic':'<path d="M5 28h13m-8-7 8 4m-8 10 8-4M22 28a13 13 0 1 0 26 0 13 13 0 1 0-26 0Z"/><circle cx="35" cy="28" r="6"/>',
 'necro-basic':'<path d="M9 28h11m-7-10 8 5m-8 15 8-5M22 28a13 13 0 1 0 26 0 13 13 0 1 0-26 0Z"/><circle cx="35" cy="28" r="6"/>',
 'air-basic':'<path d="M5 17h29c9 0 9-12 1-12-5 0-7 4-7 6M3 29h40c13 0 12 16 2 16-5 0-7-3-7-6M8 41h17"/>',
 'earth-basic':'<path d="m6 39 5-10 9 3 4 8-8 7Zm18-16 7-10 9 5 2 10-10 5Zm17 15 4-7 7 4-1 10-8 1Z"/>',
 'alyssa-earth':'<path d="M3 44h50M8 44 20 19l12 25M30 44 41 27l11 17M16 28l6-4 4 8"/>',
 'alyssa-quake':'<path d="m4 30 11-10 9 14 11-23 8 24 9-6M5 44h46m-45-7 7 5 7-3 8 4 13-4 9 4"/>',
 'amos-lightning':'<path d="m31 3-19 28h15l-4 22 24-31H32z" fill="currentColor" fill-opacity=".25"/>',
 'amos-storm':'<path d="M8 30a10 10 0 0 1 9-16 14 14 0 0 1 26 3 9 9 0 0 1 4 17H9m18 0-6 10h8l-3 9"/>',
 'necromancy-skeletons':'<path d="M28 7a18 18 0 0 0-18 18l4 12 6 3v10h16V40l6-3 4-12A18 18 0 0 0 28 7ZM22 43v7m6-7v7m6-7v7"/><circle cx="20" cy="25" r="4"/><circle cx="36" cy="25" r="4"/>',
 'ha-wi':'<path d="M6 28h42m-12-12 12 12-12 12M12 17h15M12 39h15"/>',
 'hah-ri':'<path d="M14 21h18l8-8v30l-8-8H14ZM6 6l44 44"/>',
 tas:'<path d="M28 6 38 17 28 28 18 17Zm0 22v22M5 33l13 7 10-3 10 3 13-7"/>',
 'animate-shabti':'<path d="M22 7h12l5 8-5 8v19l8 7H14l8-7V23l-5-8Z"/><path d="M21 13h14M25 29h6M9 46l-4-8m42 8 4-8"/>',
 'khefa':'<path d="M7 23 10 12h9l5 9-3 17-7 8L7 39ZM49 23 46 12h-9l-5 9 3 17 7 8 7-7Z"/><path d="M9 25h13M34 25h13M13 13v9m5-9v9m20-9v9m5-9v9"/>',
 'tyet':'<path d="M28 9c-11 0-16 10-8 17l8 8 8-8c8-7 3-17-8-17ZM28 34v13m-2-13L9 39m21-5 17 5"/>',
 'ha-tep':'<path d="M11 35c8-18 13-25 17-25s9 7 17 25M8 40h40M19 29h18"/>',
 'hi-nehm':'<path d="M9 13l14 14L9 41m38-28L33 27l14 14M23 27h10"/>',
 'horus-avatar':'<path d="M28 4c-9 3-15 11-13 20l10 2 3 12 3-12h14L34 17l2-8Z M8 48l10-14m20 0 10 14M19 50l5-11m8 0 5 11"/>',
 'necromancy-shadow-prison':'<path d="M14 46 8 22l7-7 3 13 7-21 3 21 6-20 3 21 7-11 3 29Z"/>',
 'necromancy-shadow-clones':'<path d="M17 7a6 6 0 1 1 0 12 6 6 0 1 1 0-12ZM39 7a6 6 0 1 1 0 12 6 6 0 1 1 0-12ZM6 47l6-24h10l6 24m0 0 6-24h10l6 24"/>',
 'necromancy-duat-portal':'<path d="M28 4l-9 12 5 9-12 8 10 18 5-13 10 7-4-14 12-8-10-7 4-8Z"/><path d="m28 4-1 14 4 8-6 10 2 15"/>',
 'necromancy-life-drain':'<path d="M8 28h14l-5-9m5 9-5 9m31-9H34l5-9m-5 9 5 9M28 13l7 9-7 9-7-9Z"/>',
 staff:'<path d="m12 50 27-37m-4 0 6-5 6 5-6 6-6-6Zm4-9v6"/>',
 'carter-leopard':'<path d="m10 14-5-7 17 6m12 0 17-6-5 7M10 14 8 30l11 15 9 5 9-5 11-15-2-16-18-6Zm5 13 7 4m12 0 7-4M22 39l6 5 6-5"/>',
 'wax-guardian':'<circle cx="28" cy="10" r="6"/><path d="M25 17h6l7 10-4 4-3-5v22l-3 4-3-4V26l-3 5-4-4zM18 20l-6 13m26-13 6 13"/>'
};
const SHORT_SPELL_NAMES=Object.freeze({
 'a-max':'Bola de fogo','fire-prison':'Prisão','fire-comet':'Meteoro','l-mun':'Invisível',
 'elemental-water-wave':'Onda','elemental-ice-trail':'Congelar','elemental-frost-field':'Geada',
 'alyssa-earth':'Rochas','alyssa-quake':'Terremoto','amos-lightning':'Raio','amos-storm':'Tempestade',
 'necromancy-duat-portal':'Portal','necromancy-shadow-prison':'Prisão','necromancy-life-drain':'Drenagem',
 'necromancy-shadow-clones':'Sombras','necromancy-skeletons':'Esqueletos','animal-cobra':'Serpente',
 'animal-scarab-swarm':'Enxame','animal-crocodile':'Crocodilo','sau-containment':'Selo',
 'sau-reflection':'Refletir','sau-chains':'Correntes','ha-di':'Explosão','hah-ri':'Silenciar',
 'tas':'Atar','ha-tep':'Acalmar','hi-nehm':'Reparar','horus-avatar':'Avatar','khefa':'Punhos',
 'basic-heal':'Curar','tyet':'Selo','ha-wi':'Pulso'
});
const icon=id=>'<svg viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">'+(SVG[id]??SVG.book)+'</svg>';
const node=(doc,tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export function visibleStat(raw,max){
 if(!Number.isFinite(raw)||!Number.isFinite(max)||max<=0)return null;
 return {value:clamp(raw,0,max),max,pct:100*clamp(raw,0,max)/max};
}
export function createCasaDaVidaDuelUi({host=document.body,profile,registered=[],loadout=null,onCommand=()=>false,onLoadout=()=>false,onModal=()=>{},itemCatalog=[]}={}){
 const doc=host.ownerDocument,catalog=[...new Map(registered.filter(s=>typeof s?.id==='string'&&typeof s?.name==='string').map(s=>[s.id,{...s,desc:s.desc??s.short??'',theme:s.theme??'gold'}])).values()],data=new Map(catalog.map(s=>[s.id,s]));
 let ids=validDuelLoadout(loadout,catalog,profile),draft=ids.slice(),selected=0,model=null,active=false,modal=null,joystickPointer=null,expanded=ids[3]==='l-mun',familiarOpen=false;
 const signatures=new WeakMap();let wheelSignature=null,lastFeedback='',feedbackTimer;
 const root=node(doc,'aside','cdv-duel');root.setAttribute('aria-label','Interface de duelo');root.hidden=true;
 root.innerHTML='<div class="cdv-teams yours"></div><div class="cdv-teams rivals"></div><button class="cdv-book" type="button" aria-label="Grimório" aria-keyshortcuts="B">'+icon('book')+'<span class="cdv-badge-label">Grimório</span></button><button class="cdv-lock" type="button" aria-label="Alternar foco da câmera" aria-keyshortcuts="L" aria-pressed="false">'+icon('focus')+'<span class="cdv-badge-label">Mira</span></button><div class="cdv-combat-feedback" role="status" hidden></div><div class="cdv-target" hidden aria-hidden="true">'+icon('focus')+'</div><div class="cdv-left"><div class="cdv-joystick" role="group" aria-label="Joystick de movimento"><span></span></div><button class="cdv-shield cdv-round ward" type="button" aria-label="N’DAH · Segure para manter o escudo" aria-pressed="false" aria-keyshortcuts="G">'+icon('ndah')+'<span>Escudo</span><kbd>G</kbd></button><button class="cdv-inv cdv-round" type="button" aria-label="Inventário" aria-keyshortcuts="I">'+icon('bag')+'<span>Itens</span></button></div><div class="cdv-wheel" role="group" aria-label="Magias ativas"></div><button class="cdv-attack cdv-round" type="button" aria-label="Atacar" aria-keyshortcuts="F">'+icon('fist')+'<span>Atacar</span><kbd>F</kbd></button><button class="cdv-jump cdv-round" type="button" aria-label="Pular" aria-keyshortcuts="Space">'+icon('jump')+'<span>Pular</span><kbd>Space</kbd></button><button class="cdv-object cdv-round" type="button" hidden></button><div class="cdv-familiar-choice" role="group" aria-label="Transformar cajado" hidden><button type="button" data-familiar="leopard">'+icon('carter-leopard')+'<span>Felino</span></button><button type="button" data-familiar="giant-kite">'+icon('giant-kite')+'<span>Milhafre</span></button></div><button class="cdv-interact" type="button" aria-keyshortcuts="E" hidden>'+icon('animate-shabti')+'<span>Tocar Shabti</span><kbd>E</kbd></button>';
 const grimoire=node(doc,'dialog','cdv-dialog cdv-grimoire');grimoire.setAttribute('aria-label','Grimório de duelo');
 grimoire.innerHTML='<header><span>'+icon('book')+'</span><div><h2>Grimório</h2><small>Escolha três magias + L’MUN fixo</small></div><button class="cdv-close" type="button" aria-label="Fechar">×</button></header><div class="cdv-loadout"></div><p class="cdv-slot-hint" aria-live="polite"></p><div class="cdv-catalog"></div><footer><small class="cdv-save-status" role="status">Alterações salvas automaticamente</small><button class="cdv-primary cdv-confirm" type="button">Voltar ao duelo</button></footer>';
 const inventory=node(doc,'dialog','cdv-dialog cdv-inventory');inventory.setAttribute('aria-label','Inventário');inventory.innerHTML='<header><span>'+icon('bag')+'</span><div><h2>Inventário</h2></div><button class="cdv-close" type="button" aria-label="Fechar">×</button></header><div class="cdv-items"></div>';
 const result=node(doc,'dialog','cdv-dialog cdv-result');result.setAttribute('aria-label','Resultado do duelo');result.innerHTML='<div class="cdv-result-emblem" aria-hidden="true">'+icon('emblem')+'</div><p class="cdv-kicker">PRIMEIRO NOMO</p><h2></h2><p class="cdv-result-detail"></p><div class="cdv-result-actions"><button type="button" class="cdv-back">Voltar</button><button type="button" class="cdv-primary cdv-retry">Novo duelo</button></div>';
 host.append(root,grimoire,inventory,result);
 const q=s=>root.querySelector(s),g=s=>grimoire.querySelector(s),i=s=>inventory.querySelector(s);
 const cleanup=[],wardContacts=new Set();
 let wardTapTimer=null;
 function beginWard(id){if(!active||modal||!model?.enabled)return false;if(wardContacts.has(id))return true;const first=wardContacts.size===0;wardContacts.add(id);if(first){const ok=command('ward','hold');q('.cdv-shield').classList.toggle('pressed',ok);return ok;}return true;}
 function endWard(id){if(!wardContacts.delete(id)||wardContacts.size)return false;onCommand('ward','release');q('.cdv-shield').classList.remove('pressed');return true;}
 function releaseAllWards(){if(wardTapTimer!=null){clearTimeout(wardTapTimer);wardTapTimer=null;}if(wardContacts.size)onCommand('ward','release');wardContacts.clear();q('.cdv-shield').classList.remove('pressed');}
 const costText=s=>Number.isFinite(s?.cost)?String(s.cost)+' de magia':'';
 const needsFreeHands=s=>['elemental','fire','necro','fist','veil','sau-trap','sau-reflect','sau-chains','animal'].includes(s?.kind);
 function unavailableSpell(id){
  const s=data.get(id),a=model?.allies?.find(a=>a.id===(model.localId??'player'));
  const gear=model?.equipped;
  if(a?.silenceRemaining>0)return 'Silenciado · '+Math.ceil(a.silenceRemaining)+' s restantes.';
  if(s?.staff&&gear!=='staff')return 'Equipe o cajado para '+s.name+'.';
  if(needsFreeHands(s)&&gear!=null)return 'Deixe as mãos livres para '+s.name+'.';
  if(Number.isFinite(a?.energy)&&Number.isFinite(s?.cost)&&a.energy+1e-4<s.cost)return 'Magia insuficiente · '+s.cost+' necessários.';
  if(id==='horus-avatar'&&a?.circleHits>0&&a?.circleSeconds>0)return 'Avatar disponível quando o círculo se desfizer.';
  return (s?.name??'Magia')+' indisponível agora.';
 }

 function listen(el,type,fn,opts){el.addEventListener(type,fn,opts);cleanup.push(()=>el.removeEventListener(type,fn,opts));}
 function command(name,value){if(!active||modal||!model?.enabled)return false;if(name==='cast'&&(!data.has(value)||!ids.includes(value)))return false;const accepted=onCommand(name,value)===true;if((name==='cast'&&!accepted)||(name==='ward'&&value!=='release'&&!accepted))feedback(unavailableSpell(name==='ward'?'ndah':value));return accepted;}
 function bar(actor,type,label){const maxKey=type==='health'?'maxHealth':type==='avatarHealth'?'maxAvatarHealth':'maxEnergy';const v=visibleStat(actor[type],actor[maxKey]);if(!v)return null;const b=node(doc,'div','cdv-bar '+type);b.innerHTML='<span class="cdv-bar-icon">'+icon(type==='health'?'heart':type==='avatarHealth'?'ndah':'drop')+'</span>';const track=node(doc,'div','cdv-track');track.setAttribute('role','progressbar');track.setAttribute('aria-label',label+' de '+actor.name);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',v.max);track.setAttribute('aria-valuenow',v.value);const fill=node(doc,'span');fill.style.width=v.pct+'%';track.append(fill);b.append(track);return b;}
 // Stable target-card nodes: retargeting must not lose pointer/focus when HP or mana changes.
 function syncBar(parent,actor,type,label){
  const maxKey=type==='health'?'maxHealth':type==='avatarHealth'?'maxAvatarHealth':'maxEnergy';
  const v=visibleStat(actor[type],actor[maxKey]);let b=parent.querySelector(':scope > .cdv-bar.'+type);
  if(!v){b?.remove();return;}
  if(!b){b=bar(actor,type,label);parent.append(b);}
  const track=b.querySelector('.cdv-track');track.setAttribute('aria-label',label+' de '+actor.name);track.setAttribute('aria-valuemax',String(v.max));track.setAttribute('aria-valuenow',String(v.value));track.firstElementChild.style.width=v.pct+'%';
 }
 function team(container,actors){
  const all=(Array.isArray(actors)?actors.slice(0,2):[]).filter(a=>a&&typeof a.id==='string'&&typeof a.name==='string');
  const summons=Array.isArray(model.summons)?model.summons.filter(s=>s?.id&&typeof s.name==='string'&&visibleStat(s.health,s.maxHealth)):[];
  const ring=model.mode==='ffa3'?null:model.circles?.find(c=>(c.protectedIds??[]).some(id=>all.some(a=>a.id===id))||c.team===(all[0]?.id?.startsWith('rival')?'rival':'ally'));
  const signature=JSON.stringify([all.map(a=>[a.id,a.name,Math.round(a.health),a.maxHealth,Math.round(a.energy),a.maxEnergy,Math.ceil(a.silenceRemaining??0),a.avatarActive,Math.round(a.avatarHealth),a.maxAvatarHealth,a.id===model.targetId,a.circleHits,a.circleMax,Math.ceil(a.circleSeconds)]),summons.filter(s=>all.some(a=>a.id===s.owner)).map(s=>[s.id,s.name,Math.round(s.health),s.maxHealth]),ring?[ring.hits,ring.maxHits,Math.ceil(ring.seconds),ring.protectedIds]:null]);
  if(signatures.get(container)===signature)return;signatures.set(container,signature);
  const current=new Map([...container.querySelectorAll(':scope > .cdv-stat')].map(n=>[n.dataset.actorId,n]));
  for(const [id,el] of current)if(!all.some(a=>a.id===id)){el.remove();current.delete(id);}
  for(const [index,actor] of all.entries()){
   let section=current.get(actor.id);if(!section){section=node(doc,'section','cdv-stat');section.dataset.actorId=actor.id;section.append(node(doc,'strong','cdv-name',actor.name));container.append(section);}
   if(container.children[index]!==section)container.insertBefore(section,container.children[index]??null);
   section.classList.toggle('targeted',actor.id===model.targetId);
   if(container.classList.contains('rivals')&&actor.health>0){section.dataset.target=actor.id;section.setAttribute('role','button');section.tabIndex=0;section.setAttribute('aria-pressed',String(actor.id===model.targetId));section.setAttribute('aria-label','Mirar em '+actor.name);}
   else{delete section.dataset.target;section.removeAttribute('role');section.removeAttribute('tabindex');section.removeAttribute('aria-pressed');section.removeAttribute('aria-label');}
   const label=section.querySelector('.cdv-name');if(label.textContent!==actor.name)label.textContent=actor.name;
   let silence=section.querySelector(':scope > .cdv-silence');
   if(actor.silenceRemaining>0){
    if(!silence){silence=node(doc,'span','cdv-silence');silence.setAttribute('role','status');section.append(silence);}
    const text='SILENCIADO · '+Math.ceil(actor.silenceRemaining)+' s';if(silence.textContent!==text)silence.textContent=text;
   }else silence?.remove();
   syncBar(section,actor,'health','Vida');syncBar(section,actor,'energy','Magia');syncBar(section,actor.avatarActive===true?actor:{...actor,avatarHealth:null},'avatarHealth','Resistência do avatar');
   let guard=section.querySelector(':scope > .cdv-circle-charge');
   if((model.mode==='ffa3'||!Array.isArray(model.circles))&&actor.circleHits>0&&actor.circleSeconds>0&&Number.isFinite(actor.circleMax)&&actor.circleMax>0){
    if(!guard){guard=node(doc,'div','cdv-circle-charge');section.append(guard);}
    const count=Math.min(8,actor.circleMax);
    if(guard.children.length!==count){guard.replaceChildren();for(let n=0;n<count;n++)guard.append(node(doc,'span'));}
    const guardLabel='Círculo: '+actor.circleHits+' de '+actor.circleMax+' resistências · '+Math.ceil(actor.circleSeconds)+' segundos';guard.setAttribute('aria-label',guardLabel);guard.title=guardLabel;
    [...guard.children].forEach((el,n)=>el.classList.toggle('on',n<actor.circleHits));
   }else guard?.remove();
   const summonGroups=new Map();for(const s of summons.filter(s=>s.owner===actor.id&&s.health>0)){const v=summonGroups.get(s.name)??{name:s.name,count:0,health:0,maxHealth:0};v.count++;v.health+=s.health;v.maxHealth+=s.maxHealth;summonGroups.set(s.name,v);}
   const summonRows=new Map([...section.querySelectorAll(':scope > .cdv-summon')].map(n=>[n.dataset.summon,n]));
   for(const [key,el] of summonRows)if(!summonGroups.has(key)){el.remove();summonRows.delete(key);}
   for(const v of summonGroups.values()){
    let line=summonRows.get(v.name);if(!line){line=node(doc,'div','cdv-summon');line.dataset.summon=v.name;line.append(node(doc,'span','cdv-summon-name'));section.append(line);}
    const text=v.name+(v.count>1?' ×'+v.count:'');if(line.firstElementChild.textContent!==text)line.firstElementChild.textContent=text;syncBar(line,v,'health',v.count>1?'Vida conjunta':'Vida');
   }
  }
 // Present a single real defense gauge for the team's common circle, not one
 // gauge per mage. Keep individual ally/rival life and mana bars unchanged.
 container.querySelector(':scope > .cdv-team-guard')?.remove();
 if(ring?.active&&ring.hits>0){const shared=node(doc,'div','cdv-team-guard'),dual=model.mode==='2v2',n=ring.protectedIds?.length??0,label=dual?'Círculo da dupla':'Círculo';shared.dataset.team=ring.team;shared.append(node(doc,'span','cdv-team-guard-label',label+' · '+ring.hits+'/'+ring.maxHits));const guard=node(doc,'div','cdv-circle-charge');guard.setAttribute('aria-label',label+' compartilhado: '+ring.hits+' de '+ring.maxHits+' resistências · '+Math.ceil(ring.seconds)+' segundos'+(dual?' · '+n+'/2 dentro':''));guard.title=guard.getAttribute('aria-label');for(let i=0;i<ring.maxHits;i++)guard.append(node(doc,'span',i<ring.hits?'on':''));shared.append(guard);if(dual&&n<2)shared.append(node(doc,'small','cdv-team-guard-members',n+'/2 dentro'));container.append(shared);}
 }
 // Keep the exact same touch targets alive across simulation frames.
 // Availability can change between pointerdown and pointerup.
 function renderWheel(){
  const wheel=q('.cdv-wheel'),prepared=ids.filter(id=>data.has(id)).length,hasFourth=Boolean(data.get(ids[3]));
  if(!hasFourth)expanded=false;
  root.dataset.expanded=String(expanded);root.dataset.availableSpells=String(catalog.length);
  q('.cdv-book').setAttribute('aria-label','Grimório · '+prepared+' preparadas · '+catalog.length+' disponíveis');
  const signature=JSON.stringify([ids,expanded,model?.enabled,model?.equipped,model?.spellDisabled??[],ids.map(id=>Math.ceil(model?.spellCooldowns?.[id]??0))]);if(signature===wheelSignature)return;wheelSignature=signature;
  ids.forEach((id,index)=>{
   const s=data.get(id);let b=wheel.querySelector('[data-slot="'+index+'"]');
   if(!s){b?.remove();return;}
   if(!b){b=node(doc,'button','cdv-spell cdv-round');b.type='button';b.dataset.slot=String(index);wheel.append(b);}
   if(b.dataset.spell!==id){
    b.dataset.spell=id;b.className='cdv-spell cdv-round '+(s.theme??'');
    b.setAttribute('aria-label',[s.name,s.desc,costText(s)].filter(Boolean).join(' · '));b.setAttribute('aria-keyshortcuts',String(index+1));
    b.innerHTML=icon(s.id)+'<kbd>'+(index+1)+'</kbd>';
    const label=node(doc,'span','cdv-wheel-name',SHORT_SPELL_NAMES[id]??s.name);b.append(label);const cost=node(doc,'small','cdv-hud-cost',Number.isFinite(s.cost)?String(s.cost):'');cost.setAttribute('aria-hidden','true');b.append(cost);
    b.title=[s.name,costText(s),s.staff?'requer cajado':needsFreeHands(s)?'mãos livres':''].filter(Boolean).join(' · ');
   }
   b.hidden=index===3&&!expanded;b.disabled=!model?.enabled;
   b.setAttribute('aria-disabled',String(!model?.enabled||Boolean(model?.spellDisabled?.includes(id))));
   const cd=Math.ceil(model?.spellCooldowns?.[id]??0);b.dataset.cooldown=String(cd);
   const cost=b.querySelector('.cdv-hud-cost');cost.textContent=cd>0?cd+'s':Number.isFinite(s.cost)?String(s.cost):'';
   b.dataset.locked=String(Boolean(model?.spellDisabled?.includes(id))&&cd===0);
   b.setAttribute('aria-label',[s.name,s.desc,costText(s),cd>0?'Recarga '+cd+' segundos':''].filter(Boolean).join(' · '));
  });
  let more=wheel.querySelector('.cdv-spell-more');
  if(!hasFourth){more?.remove();return;}
  if(!more){more=node(doc,'button','cdv-spell-more cdv-round');more.type='button';wheel.append(more);}
  if(more.getAttribute('aria-expanded')!==String(expanded)){
   more.setAttribute('aria-expanded',String(expanded));more.setAttribute('aria-label',expanded?'Ocultar quarta magia':'Mostrar quarta magia preparada');more.title=expanded?'Ocultar magia 4':'Mostrar magia 4';more.innerHTML=icon(expanded?'less':'more')+'<span>'+(expanded?'Menos':'Mais')+'</span>';
  }
  more.disabled=!model?.enabled;
 }
 function renderGrimoire(){
  g('header small').textContent=draft.filter(id=>data.has(id)).length+' preparadas · Escudo no botão dedicado';
  g('.cdv-slot-hint').textContent='Toque num espaço acima e escolha a magia para ele. Editando espaço '+(selected+1)+'.';
  const slots=g('.cdv-loadout');slots.replaceChildren();draft.forEach((id,index)=>{const s=data.get(id),b=node(doc,'button','cdv-slot');b.type='button';b.dataset.editSlot=String(index);if(index===3&&id==='l-mun'){b.disabled=true;b.title='L’MUN · espaço fixo';}b.setAttribute('aria-pressed',String(selected===index));b.innerHTML=(s?icon(s.id):'·');b.append(node(doc,'small','',String(index+1)),node(doc,'strong','',s?.name??'Vazio'));slots.append(b);});
  let content=g('.cdv-catalog');content.replaceChildren();if(profile?.classId==='divine-words'){const info=node(doc,'div','cdv-option');const v=node(doc,'span');v.append(node(doc,'strong','','Visão do Duat · passiva'),node(doc,'small','','Vê e pode mirar magos ocultos por L’MUN. Duplo salto: asas de luz por 45 s.'));info.append(v);content.append(info);}
  const specials=catalog.filter(s=>profile?.specialtySpells?.includes(s.id)||profile?.custom&&((profile.classId==='elemental'&&profile.elementId==='fire'&&s.id==='a-max')||(profile.classId==='divine-words'&&s.classId==='divine-words'))),common=catalog.filter(s=>s.id!=='ndah'&&!specials.includes(s));
  for(const [label,spells] of [['Magias comuns',common],['Especialidades',specials]]){if(!spells.length)continue;content.append(node(doc,'h3','',label+' · '+spells.length));const group=node(doc,'div','cdv-options');for(const s of spells){const b=node(doc,'button','cdv-option');b.type='button';b.dataset.pick=s.id;if(s.id==='l-mun'){b.disabled=true;b.title='L’MUN · espaço fixo';}b.innerHTML=icon(s.id);const text=node(doc,'span');text.append(node(doc,'strong','',s.name),node(doc,'small','',s.desc+(s.staff?' · cajado':needsFreeHands(s)?' · mãos livres':'')));b.append(text);if(costText(s)){const cost=node(doc,'span','cdv-spell-cost',String(s.cost));cost.setAttribute('aria-label',costText(s));cost.title=costText(s);b.append(cost);}const assigned=draft.indexOf(s.id);b.setAttribute('aria-pressed',String(draft[selected]===s.id));if(assigned>=0){b.dataset.prepared=String(assigned+1);text.append(node(doc,'span','cdv-prepared-badge','✓ Espaço '+(assigned+1)));}group.append(b);}content.append(group);}
 }
 function openDialog(dialog){
  if(!active||modal||!model?.enabled)return false;releaseAllWards();modal=dialog;onModal(true);
  resetJoystick();
  dialog.showModal();return true;
 }
 function openGrimoire(){if(!openDialog(grimoire))return false;draft=ids.slice();selected=0;g('.cdv-save-status').textContent='Alterações salvas automaticamente';renderGrimoire();return true;}
 function openInventory(){if(!openDialog(inventory))return false;const list=i('.cdv-items');list.replaceChildren();for(const item of itemCatalog){const b=node(doc,'button','cdv-option');b.type='button';b.dataset.item=item.id;b.innerHTML=icon(item.icon??'bag');b.append(node(doc,'strong','',item.label));b.disabled=Boolean(item.disabled||model.staffAway&&item.id==='staff');const selected=item.id===(model.equipped??'none');b.setAttribute('aria-pressed',String(selected));if(item.id==='staff'&&selected){b.title='Guardar cajado no Duat';b.setAttribute('aria-label','Cajado equipado · guardar no Duat');b.append(node(doc,'small','','Toque novamente para guardar no Duat'));}else if(item.id==='staff'&&model.staffAway){b.title='Cajado transformado · aguarde o retorno do familiar';b.append(node(doc,'small','','Familiar ativo · aguarde o retorno'));}list.append(b);}return true;}
 // On iOS, a second finger during a held joystick gesture need not
 // synthesize either a click or a correctly targeted pointerdown. Native
 // TouchEvents expose each physical contact independently. Route by the
 // contact's screen coordinates (not the gesture's original event.target),
 // and reserve PointerEvents for mouse/pen or devices without TouchEvents.
 const nativeTouch=typeof doc.defaultView.TouchEvent==='function'&&('ontouchstart'in doc.defaultView||doc.defaultView.navigator?.maxTouchPoints>0);
 const directActionSelector='[data-familiar],.cdv-shield,.cdv-attack,.cdv-jump,.cdv-object,.cdv-interact,.cdv-spell[data-slot]';
 const hudActionSelector=directActionSelector+',.cdv-spell-more,.cdv-book,.cdv-inv,.cdv-lock,[data-target]';
 const recentTouch=new WeakMap(),modalTouches=new Map(),touchActions=new Set(),pressedBadges=new Map();
 let touchJoystick=null;
 function chooseFamiliar(){if(model?.objectAction?.kind!=='staff-forms')return command('object');familiarOpen=!familiarOpen;q('.cdv-familiar-choice').hidden=!familiarOpen;q('.cdv-object').setAttribute('aria-expanded',String(familiarOpen));return true;}
 function directAction(button){
  if(button.dataset.familiar){const accepted=command('object',button.dataset.familiar);if(accepted){familiarOpen=false;q('.cdv-familiar-choice').hidden=true;q('.cdv-object').setAttribute('aria-expanded','false');}return accepted;}
  if(button.matches('.cdv-shield')){const ok=beginWard('accessible-tap');if(wardTapTimer!=null)clearTimeout(wardTapTimer);wardTapTimer=setTimeout(()=>{wardTapTimer=null;endWard('accessible-tap');},120);return ok;}
  if(button.matches('.cdv-attack'))return command('attack');
  if(button.matches('.cdv-jump'))return command('jump');
  if(button.matches('.cdv-object'))return chooseFamiliar();
  if(button.matches('.cdv-interact'))return command('interact');
  if(button.dataset.slot!=null){const id=ids[Number(button.dataset.slot)];if(id)return command('cast',id);}
  return false;
 }
 function dispatchHud(button,fromTouch=false){
  if(!button||button.disabled||button.hidden)return false;
  if(button.matches('[data-target]'))return command('target',button.dataset.target);
  if(button.matches(directActionSelector))return directAction(button);
  if(button.matches('.cdv-spell-more')){expanded=!expanded;renderWheel();if(!fromTouch)q('.cdv-spell-more')?.focus({preventScroll:true});return true;}
  if(button.matches('.cdv-book'))return openGrimoire();
  if(button.matches('.cdv-inv'))return openInventory();
  if(button.matches('.cdv-lock'))return command('lock');
  return false;
 }
 const touchAt=t=>doc.elementFromPoint(t.clientX,t.clientY);
 function suppressTouchClick(button){recentTouch.set(button,performance.now());}
 listen(doc,'touchstart',e=>{
  if(!nativeTouch||!active)return;let handled=false;
  for(const t of Array.from(e.changedTouches??[])){
   const el=touchAt(t),id=t.identifier;
   if(modal){const button=el?.closest?.('button');if(button&&modal.contains(button)&&!button.disabled)modalTouches.set(id,{button,x:t.clientX,y:t.clientY});continue;}
   if(!model?.enabled)continue;
   if(el?.closest?.('.cdv-joystick')===joystick){
    if(touchJoystick===null&&joystickPointer===null){touchJoystick=id;movement(t);handled=true;}continue;
   }
   const control=el?.closest?.(hudActionSelector);
   if(control&&root.contains(control)&&!touchActions.has(id)){
    touchActions.add(id);pressedBadges.set(id,control);control.dataset.hudPressed='true';suppressTouchClick(control);if(control.matches('.cdv-shield'))beginWard('touch:'+id);else dispatchHud(control,true);handled=true;
   }
  }
  if(handled&&e.cancelable)e.preventDefault();
 },{capture:true,passive:false});
 listen(doc,'touchmove',e=>{
  if(!nativeTouch)return;let handled=false;
  for(const t of Array.from(e.changedTouches??[])){
   if(t.identifier===touchJoystick){movement(t);handled=true;}
   const m=modalTouches.get(t.identifier);if(m&&Math.hypot(t.clientX-m.x,t.clientY-m.y)>12)modalTouches.delete(t.identifier);
   if(touchActions.has(t.identifier))handled=true;
  }
  if(handled&&e.cancelable)e.preventDefault();
 },{capture:true,passive:false});
 function endTouch(e){
  if(!nativeTouch)return;let handled=false;
  for(const t of Array.from(e.changedTouches??[])){
   if(t.identifier===touchJoystick){resetJoystick();handled=true;}
   const badge=pressedBadges.get(t.identifier);pressedBadges.delete(t.identifier);if(badge&&![...pressedBadges.values()].includes(badge))delete badge.dataset.hudPressed;if(touchActions.delete(t.identifier))handled=true;if(endWard('touch:'+t.identifier))handled=true;
   const m=modalTouches.get(t.identifier);modalTouches.delete(t.identifier);
   if(m&&e.type==='touchend'&&modal?.contains(m.button)&&!m.button.disabled&&Math.hypot(t.clientX-m.x,t.clientY-m.y)<=12&&touchAt(t)?.closest?.('button')===m.button){m.button.click();handled=true;}
  }
  // A system gesture or lost touch must not leave the joystick spinning.
  if(touchJoystick!==null&&e.touches&&!Array.from(e.touches).some(t=>t.identifier===touchJoystick)){resetJoystick();handled=true;}
  if(e.touches?.length===0){for(const badge of pressedBadges.values())delete badge.dataset.hudPressed;pressedBadges.clear();touchActions.clear();modalTouches.clear();for(const id of [...wardContacts])if(id.startsWith('touch:'))endWard(id);}
  if(handled&&e.cancelable)e.preventDefault();
 }
 listen(doc,'touchend',endTouch,{capture:true,passive:false});
 listen(doc,'touchcancel',endTouch,{capture:true,passive:false});
 listen(root,'pointerdown',e=>{
  const shield=e.target.closest?.('.cdv-shield');if(shield){if(e.pointerType==='touch'&&nativeTouch||e.button!==0||shield.disabled)return;suppressTouchClick(shield);if(e.cancelable)e.preventDefault();try{shield.setPointerCapture?.(e.pointerId);}catch{}beginWard('pointer:'+e.pointerId);return;}
  if(e.pointerType==='touch'&&nativeTouch||e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  const control=e.target.closest?.(hudActionSelector);if(!control||control.disabled)return;
  suppressTouchClick(control);if(e.cancelable)e.preventDefault();dispatchHud(control,true);
 },{passive:false});
 listen(root,'click',e=>{
  const control=e.target.closest?.(hudActionSelector);if(!control||control.disabled)return;
  const last=recentTouch.get(control);
  if(control.matches('.cdv-shield')&&e.detail>0){recentTouch.delete(control);return;}
  if(last!=null&&(e.pointerType==='touch'||e.pointerType==='pen'||e.sourceCapabilities?.firesTouchEvents||(e.detail>0&&performance.now()-last<1300))){recentTouch.delete(control);return;}
  return dispatchHud(control);
 });
 listen(grimoire,'click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.cdv-close'))return grimoire.close();if(b.dataset.editSlot!=null){selected=Number(b.dataset.editSlot);renderGrimoire();}if(b.dataset.pick){const next=assignDuelSlot(ids,selected,b.dataset.pick,catalog,profile);if(onLoadout(next.slice())===true){ids=next.slice();draft=ids.slice();if(selected===3)expanded=true;renderWheel();renderGrimoire();g('.cdv-save-status').textContent='✓ '+data.get(b.dataset.pick).name+' no espaço '+(selected+1);}else{g('.cdv-save-status').textContent='Não foi possível salvar. Tente novamente.';}}if(b.matches('.cdv-confirm'))grimoire.close();});
 listen(inventory,'click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.cdv-close'))return inventory.close();if(b.dataset.item&&onCommand('equip',b.dataset.item)===true)inventory.close();});
 for(const d of [grimoire,inventory,result])listen(d,'close',()=>{if(modal===d){modal=null;modalTouches.clear();onModal(false);}});
 listen(result,'click',e=>{if(e.target.closest('.cdv-retry'))onCommand('retry');else if(e.target.closest('.cdv-back'))onCommand('exit');});
 const joystick=q('.cdv-joystick');
 function resetJoystick(){
  const pointer=joystickPointer;joystickPointer=null;touchJoystick=null;
  joystick.firstElementChild.style.transform='translate(0,0)';
  onCommand('move',{x:0,y:0});
  if(pointer!==null&&joystick.hasPointerCapture?.(pointer)){try{joystick.releasePointerCapture(pointer);}catch{}}
 }
 const clearTouches=()=>{for(const badge of pressedBadges.values())delete badge.dataset.hudPressed;pressedBadges.clear();touchActions.clear();modalTouches.clear();releaseAllWards();resetJoystick();};
 listen(doc.defaultView,'blur',clearTouches);
 listen(doc,'visibilitychange',()=>{if(doc.hidden)clearTouches();});
 function movement(e){
  const rect=joystick.getBoundingClientRect(),r=Math.min(rect.width,rect.height)*.42;let x=(e.clientX-(rect.x+rect.width*.5))/r,y=(e.clientY-(rect.y+rect.height*.5))/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
  joystick.firstElementChild.style.transform='translate('+x*r+'px,'+y*r+'px)';command('move',{x,y:-y});
 }
 listen(joystick,'pointerdown',e=>{if(e.pointerType==='touch'&&nativeTouch||modal||!active||joystickPointer!==null||touchJoystick!==null)return;joystickPointer=e.pointerId;if(e.cancelable)e.preventDefault();try{joystick.setPointerCapture?.(e.pointerId);}catch{}movement(e);});
 listen(joystick,'pointermove',e=>{if(joystickPointer===e.pointerId)movement(e);});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(doc,ev,e=>{if(joystickPointer===e.pointerId)resetJoystick();endWard('pointer:'+e.pointerId);},true);
 listen(doc,'keydown',e=>{if(!active||e.repeat||e.target.closest?.('input,select,textarea,[contenteditable]'))return;if(modal){if(['Space','KeyG','KeyF','KeyR','KeyE','KeyL','KeyQ','KeyW','KeyA','KeyS','KeyD','Digit1','Digit2','Digit3','Digit4'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();}return;}const k=e.code;const card=e.target.closest?.('[data-target]');if(card&&['Enter','Space'].includes(k)){command('target',card.dataset.target);e.preventDefault();e.stopImmediatePropagation();return;}const slot=/^Digit([1-4])$/.exec(k);if(slot){const id=ids[+slot[1]-1];if(id)command('cast',id);}else if(k==='KeyG'||e.target.closest?.('.cdv-shield')&&['Space','Enter'].includes(k))beginWard('key:'+k);else if(k==='KeyF')command('attack');else if(k==='KeyR')chooseFamiliar();else if(familiarOpen&&['Digit5','Digit6'].includes(k)){directAction(q('[data-familiar='+ (k==='Digit5'?'leopard':'giant-kite')+']'));}else if(k==='KeyE')command('interact');else if(k==='Space'){if(model?.jumpRemaining!==0)command('jump');}else if(k==='KeyL')command('lock');else if(k==='KeyQ')command('target-next');else if(k==='KeyB')openGrimoire();else if(k==='KeyI')openInventory();else return;e.preventDefault();e.stopImmediatePropagation();},true);
 listen(doc,'keyup',e=>{if(['KeyG','Space','Enter'].includes(e.code)&&endWard('key:'+e.code)){e.preventDefault();e.stopImmediatePropagation();}},true);
 function update(snapshot){
  // Caller is authoritative; omit unknown stats. Do not derive HP from mana.
  if(!snapshot||snapshot.active===false){active=false;releaseAllWards();resetJoystick();root.hidden=true;return;}
  model=snapshot;active=true;root.hidden=false;if(!snapshot.enabled)releaseAllWards();root.dataset.mode=snapshot.mode;root.dataset.spectating=String(!!snapshot.spectating);
  team(q('.yours'),snapshot.allies);team(q('.rivals'),snapshot.rivals);renderWheel();
  const type=duelPrimaryAction(snapshot.equipped,snapshot.primaryAttack,snapshot.allies?.find(a=>a.id===(snapshot.localId??'player'))?.avatarActive===true),attack=q('.cdv-attack');if(attack.dataset.kind!==type.kind||attack.getAttribute('aria-label')!==type.aria){attack.dataset.kind=type.kind;attack.innerHTML=icon(type.kind)+'<span>'+type.caption+'</span><kbd>F</kbd>';attack.setAttribute('aria-label',type.aria);}attack.disabled=!snapshot.enabled;
  const jump=q('.cdv-jump');jump.disabled=!snapshot.enabled||snapshot.jumpRemaining===0;jump.querySelector('span').textContent=snapshot.airHover?.phase==='hover'?snapshot.airHover.remaining+'s':'Pular';jump.setAttribute('aria-label',snapshot.airHover?.phase==='hover'?'Levitação · '+snapshot.airHover.remaining+' segundos':Number.isInteger(snapshot.jumpRemaining)?'Pular · '+snapshot.jumpRemaining+' saltos disponíveis':'Pular');
  const object=q('.cdv-object'),act=Object.hasOwn(snapshot,'objectAction')?snapshot.objectAction:null;
  object.hidden=!act;object.disabled=!snapshot.enabled||!act?.ready;
  if(act?.kind!=='staff-forms'||object.disabled)familiarOpen=false;
  const chooser=q('.cdv-familiar-choice');chooser.hidden=!familiarOpen;object.setAttribute('aria-expanded',String(familiarOpen));
  for(const bt of chooser.querySelectorAll('[data-familiar]'))bt.disabled=!act?.choices?.find(c=>c.id===bt.dataset.familiar)?.ready;
  if(act){const kind=act.kind;const pictogram=kind==='leopard'?'carter-leopard':kind==='giant-kite'||kind==='staff-form-pending'?'giant-kite':kind==='wax-guardian'?'wax-guardian':kind==='chalk'?'chalk':'staff';if(object.dataset.action!==kind){object.dataset.action=kind;object.innerHTML=icon(pictogram)+'<kbd>R</kbd><span></span>';}object.setAttribute('aria-label',act.aria??act.caption??'Ação contextual');object.title=act.caption??act.aria??'Ação contextual';object.querySelector('span').textContent=kind==='staff-forms'||kind==='staff-form-pending'?'Familiar':kind==='leopard'?'Felino':kind==='giant-kite'?'Milhafre':kind==='wax-guardian'?'Guardião':kind==='chalk'?'Círculo':'Usar';}
  const interact=q('.cdv-interact'),ia=snapshot.interactAction;interact.hidden=!ia;interact.disabled=!snapshot.enabled||!ia?.ready;if(ia){interact.setAttribute('aria-label',ia.aria??ia.caption);interact.querySelector('span').textContent=ia.caption;}
  const shield=q('.cdv-shield');shield.disabled=!snapshot.enabled;shield.setAttribute('aria-disabled',String(!snapshot.enabled||!snapshot.wardReady));shield.classList.toggle('active',snapshot.wardActive===true);shield.setAttribute('aria-pressed',String(snapshot.wardActive===true));
  for(const ctrl of ['.cdv-book','.cdv-inv','.cdv-lock'])q(ctrl).disabled=!snapshot.enabled;
  q('.cdv-lock').setAttribute('aria-pressed',String(Boolean(snapshot.lock)));q('.cdv-lock').setAttribute('aria-label',snapshot.lock?'Câmera focada · Liberar (L)':'Câmera livre · Reenquadrar (L)');q('.cdv-lock').title=snapshot.lock?'Liberar câmera (L) · Q: próximo rival':'Reenquadrar alvo (L) · Q: próximo rival';root.dataset.cameraFree=String(!snapshot.lock);
  const marker=q('.cdv-target'),p=snapshot.targetScreen;marker.hidden=!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>1||p.y<0||p.y>1;marker.style.left=(p?.x??0)*100+'%';marker.style.top=(p?.y??0)*100+'%';
 }
 function feedback(message){const msg=typeof message==='string'?message.trim():'';if(!msg||msg===lastFeedback)return;lastFeedback=msg;const tip=q('.cdv-combat-feedback');tip.textContent=msg;tip.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>{tip.hidden=true;lastFeedback='';},2200);}
 function showResult(snapshot){if(!snapshot||!['victory','defeat','draw','interrupted'].includes(snapshot.outcome))return false;
 const labels={victory:'Vitória',defeat:'Derrota',draw:'Empate',interrupted:'Duelo encerrado'};result.dataset.outcome=snapshot.outcome;result.querySelector('h2').textContent=labels[snapshot.outcome];result.querySelector('.cdv-result-detail').textContent=String(snapshot.detail??'');if(modal)modal.close();releaseAllWards();modal=result;resetJoystick();onModal(true);result.showModal();return true;}
 return {update,showResult,feedback,openGrimoire,openInventory,get ids(){return ids.slice();},get catalog(){return catalog.slice();},destroy(){releaseAllWards();resetJoystick();clearTimeout(feedbackTimer);for(const f of cleanup)f();if(modal)modal.close();[root,grimoire,inventory,result].forEach(n=>n.remove());}};
}
