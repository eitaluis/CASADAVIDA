import {SAU_SPELLS} from './sau-authority.mjs?v=cdv-unified-20261231-84';
import {ANIMAL_SPELLS} from './animal-charmer-authority.mjs?v=cdv-unified-20261231-89';
import {DUAT_PORTAL} from './duat-portal.mjs?v=cdv-unified-20261231-79';
import {ELEMENTAL_SPELLS} from './elemental-specials.mjs?v=cdv-unified-20261231-79';
import {FIRE_SPECIALS} from './fire-specials.mjs?v=cdv-unified-20261231-89';
import {HA_DI} from './hadi-impact.mjs?v=cdv-unified-20261231-84';
// Original Casa Brooklyn gameplay values; new class adaptations are explicitly marked.
export const CORE_SPELLS=Object.freeze({
 'ha-wi':{id:'ha-wi',name:'HA-WI',desc:'Pulso único',cost:4,damage:6,range:20,cooldown:.42,staff:true,kind:'pulse',theme:'ward'},
 'ha-di':{id:'ha-di',name:'HA-DI',desc:'Explosão anunciada de 1,15 s · gesto da mão esquerda',cost:HA_DI.cost,damage:28,range:HA_DI.maxRange,cooldown:HA_DI.recover,staff:false,kind:'hadi',classId:'divine-words',theme:'gold'},
 'a-max':{id:'a-max',name:'A’MAX',desc:'Bola de fogo · cajado segurado com as duas mãos',cost:17,damage:24,range:20,cooldown:2.1,staff:true,kind:'amax',classId:'elemental',elementId:'fire',theme:'fire'},
 ndah:{id:'ndah',name:'N’DAH',desc:'Segure para manter · 8 de magia + 12/s · proteção localizada ou cúpula contra áreas',cost:8,duration:.82,cooldown:.30,kind:'ward',theme:'ward'},
 'l-mun':{id:'l-mun',name:'L’MUN',desc:'Ocultar por 10 s · mãos livres',cost:14,duration:10,cooldown:18,kind:'veil',theme:'veil'},
 'basic-heal':{id:'basic-heal',name:'CURA BÁSICA',desc:'Recuperar até 10 de vida',cost:16,heal:10,cooldown:8,kind:'heal',theme:'ward'},
 'hah-ri':{id:'hah-ri',name:'HAH-RI',desc:'Silenciar',cost:13,range:8,duration:2.2,cooldown:5.0,kind:'silence',classId:'divine-words',theme:'ward'},
 'tas':{id:'tas',name:'TAS',desc:'Atar',cost:16,range:9,duration:2.2,cooldown:5.2,kind:'bind',classId:'divine-words',theme:'gold'},
 'ha-tep':{id:'ha-tep',name:'HA-TEP',desc:'Impede atacar; não prende movimento',cost:12,range:7,duration:4.1,cooldown:5,kind:'pacify',classId:'divine-words',theme:'gold'},
 'hi-nehm':{id:'hi-nehm',name:'HI-NEHM',desc:'Recompor os fragmentos de Shabti destruído',cost:16,range:4.5,cooldown:2.4,kind:'repair',classId:'divine-words',theme:'gold'},
 tyet:{id:'tyet',name:'TYET',desc:'Nó de Ísis · protege raio de 5,7 m contra investidas dos Shabtis',cost:22,duration:5,cooldown:7,kind:'sanctuary',classId:'divine-words',theme:'ward'},
 'horus-avatar':{id:'horus-avatar',name:'AVATAR',desc:'Avatar de Hórus',cost:38,duration:18,cooldown:54,kind:'avatar',classId:'combat',theme:'gold'},
 khefa:{id:'khefa',name:'KHEFA',desc:'Dois punhos dourados · ataque corpo a corpo por 12s',cost:25,range:2.35,damage:18,duration:12,cooldown:16,kind:'fist',classId:'combat',theme:'ward'},
 'necromancy-duat-portal':DUAT_PORTAL,
 'necromancy-skeletons':{id:'necromancy-skeletons',name:'INVOCAR ESQUELETOS',desc:'Três aliados',cost:32,kind:'skeletons',classId:'necromancy',theme:'bone'}
});
const ELEMENTS={alyssa:'earth',amos:'air',water:'water'};
export const ALL_CDV_SPELLS=Object.freeze({...CORE_SPELLS,...SAU_SPELLS,...ANIMAL_SPELLS,...Object.fromEntries(Object.entries(ELEMENTAL_SPELLS).map(([id,s])=>[id,{...s,desc:s.short,classId:'elemental',elementId:ELEMENTS[s.actor],kind:'elemental',theme:s.actor==='alyssa'?'gold':'ward'}])),...Object.fromEntries(Object.entries(FIRE_SPECIALS).map(([id,s])=>[id,{...s,desc:id==='fire-comet'?'Esfera suprema · área, cratera e dano intenso':'Parede de fogo',kind:'fire',theme:'fire'}]))});
export const CDV_PENDING=Object.freeze(['ha-tep','hi-nehm','tyet','horus-avatar','khefa','necromancy-skeletons','staff-leopard','wax-guardian','necromancy-shadow-prison','necromancy-shadow-clones','necromancy-life-drain','w-peh']);
export function classLegal(profile,s){return !!profile&&(!s.classId||profile.classId===s.classId)&&(!s.elementId||profile.elementId===s.elementId);}
export function allowedGear(profile,id){return id==null||id==='staff'||id==='wax_lump'||id==='chalk'||id==='khopesh'&&profile.classId==='combat';}
export function castCatalog(profile,capabilities){return Object.values(ALL_CDV_SPELLS).filter(s=>s.id!=='ha-wi'&&classLegal(profile,s)&&capabilities.has(s.id));}
