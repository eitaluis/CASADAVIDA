// Pure selection and primary-control logic. Combat authority supplies every legal spell.
const PREPARED={
 fire:['a-max','fire-prison','fire-comet'],earth:['alyssa-earth','alyssa-quake','ha-di'],air:['amos-lightning','amos-storm','ha-di'],water:['elemental-water-wave','elemental-ice-trail','elemental-frost-field'],
 'amulet-maker':['sau-containment','sau-reflection','sau-chains'],
 'animal-charmer':['animal-cobra','animal-scarab-swarm','animal-crocodile'],
 necromancy:['necromancy-duat-portal','necromancy-shadow-prison','necromancy-life-drain'],combat:['horus-avatar','khefa','ha-di'],'divine-words':['hah-ri','tas','ha-tep']
};
export function validDuelLoadout(raw,catalog=[],profile={}){
 catalog=catalog.filter(s=>s.id!=='ndah');
 const data=new Map(catalog.map(s=>[s.id,s])),veil=data.has('l-mun'),key=(profile.classId==='elemental'?profile.elementId:profile.classId)??catalog.find(s=>s.elementId)?.elementId??catalog.find(s=>s.classId)?.classId,defaults=PREPARED[key]??catalog.map(s=>s.id),next=Array(4).fill(null),seen=new Set(veil?['l-mun']:[]);
 if(veil)next[3]='l-mun';const n=veil?3:4;
 if(Array.isArray(raw))for(let i=0;i<n;i++){const id=raw[i];if(data.has(id)&&!seen.has(id)){next[i]=id;seen.add(id);}}
 for(let i=0;i<n;i++)if(next[i]===null){const id=defaults.find(id=>data.has(id)&&!seen.has(id))??catalog.find(v=>!seen.has(v.id))?.id??null;next[i]=id;if(id)seen.add(id);}
 return next;
}
export function assignDuelSlot(slots,index,id,catalog=[],profile={}){const next=validDuelLoadout(slots,catalog,profile),data=new Map(catalog.map(s=>[s.id,s]));if(!Number.isInteger(index)||index<0||index>3||!data.has(id)||id==='ndah'||(data.has('l-mun')&&(index===3||id==='l-mun')))return next;const occupied=next.indexOf(id);if(occupied>=0)next[occupied]=next[index];next[index]=id;return next;}
export function duelPrimaryAction(equipped,primaryAttack,avatarActive=false){if(avatarActive)return equipped==='khopesh'?{kind:'sword',caption:'Atacar',aria:'Atacar com khopesh do avatar'}:{kind:'fist',caption:'Atacar',aria:'Atacar com punhos do avatar'};if(primaryAttack==='sau-basic'&&(equipped==null||equipped==='staff'))return {kind:'sau-basic',caption:'Atacar',aria:'Atacar com três projéteis rúnicos dourados'};if(primaryAttack==='animal-basic'&&(equipped==null||equipped==='staff'))return {kind:'animal-basic',caption:'Atacar',aria:'Atirar três amuletos de pedra explosivos'};if(primaryAttack==='water-basic'&&(equipped==null||equipped==='staff'))return {kind:'water-basic',caption:'Atacar',aria:'Atacar com três projéteis de gelo'};if(primaryAttack==='fire-basic')return {kind:'fire-basic',caption:'Atacar',aria:'Atacar com três labaredas de fogo'};if(primaryAttack==='necro-basic')return {kind:'necro-basic',caption:'Atacar',aria:'Atacar com três projéteis de energia roxa'};if(primaryAttack==='air-basic'&&(equipped==null||equipped==='staff'))return {kind:'air-basic',caption:'Atacar',aria:'Atacar com três rajadas de vento'};if(primaryAttack==='earth-basic'&&equipped==null)return {kind:'earth-basic',caption:'Atacar',aria:'Atacar com três fragmentos de terra'};return equipped==='staff'?{kind:'pulse',caption:'Atacar',aria:'Pulso mágico de ataque com cajado'}:equipped==='khopesh'?{kind:'sword',caption:'Atacar',aria:'Atacar com khopesh equipada'}:{kind:'fist',caption:'Atacar',aria:'Ataque corpo a corpo'};}
