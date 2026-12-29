// Pure selection and primary-control logic. Combat authority supplies every legal spell.
export function validDuelLoadout(raw,catalog=[]){
 const data=new Map(catalog.map(s=>[s.id,s])),defaults=catalog.slice(0,4).map(s=>s.id),next=Array(4).fill(null),seen=new Set();
 if(Array.isArray(raw))for(let i=0;i<4;i++){const id=raw[i];if(data.has(id)&&!seen.has(id)){next[i]=id;seen.add(id);}}
 for(let i=0;i<4;i++)if(next[i]===null){const id=defaults[i]&&!seen.has(defaults[i])?defaults[i]:catalog.find(v=>!seen.has(v.id))?.id??null;next[i]=id;if(id)seen.add(id);}
 return next;
}
export function assignDuelSlot(slots,index,id,catalog=[]){const next=validDuelLoadout(slots,catalog),data=new Map(catalog.map(s=>[s.id,s]));if(!Number.isInteger(index)||index<0||index>3||!data.has(id))return next;const occupied=next.indexOf(id);if(occupied>=0)next[occupied]=next[index];next[index]=id;return next;}
export function duelPrimaryAction(equipped,primaryAttack){if(primaryAttack==='earth-basic'&&equipped==null)return {kind:'earth-basic',caption:'Atacar',aria:'Atacar com três fragmentos de terra'};return equipped==='staff'?{kind:'pulse',caption:'Atacar',aria:'Pulso mágico de ataque com cajado'}:equipped==='khopesh'?{kind:'sword',caption:'Atacar',aria:'Atacar com khopesh equipada'}:{kind:'fist',caption:'Atacar',aria:'Ataque corpo a corpo'};}
