// Temporary CasaDaVida-only availability gate. Re-enable by removing entries
// from these arrays. All saved profiles, spells, models and animations retain
// their original IDs and definitions; no migration or deletion is needed.
export const PAUSED_CLASSES=Object.freeze(['combat']);
export const PAUSED_ELEMENTS=Object.freeze([]);
const classes=['combat','elemental','divine-words','necromancy','amulet-maker','animal-charmer'];
const elements=['fire','earth','water','air'];
export const ENABLED_CLASSES=Object.freeze(classes.filter(x=>!PAUSED_CLASSES.includes(x)));
export const ENABLED_ELEMENTS=Object.freeze(elements.filter(x=>!PAUSED_ELEMENTS.includes(x)));
export const defaultClass=()=>ENABLED_CLASSES[0];
export const defaultElement=()=>ENABLED_ELEMENTS[0];
export const classAvailable=id=>ENABLED_CLASSES.includes(id);
export const elementAvailable=id=>ENABLED_ELEMENTS.includes(id);
export const profileAvailable=p=>!!p&&classAvailable(p.classId)&&(p.classId!=='elemental'||elementAvailable(p.elementId));
export const NPC_ROSTER=Object.freeze([
 {name:'Carter Kane',classId:'combat'}, {name:'Sadie Kane',classId:'divine-words'},
 {name:'Alyssa',classId:'elemental',elementId:'earth'}, {name:'Amos Kane',classId:'elemental',elementId:'air'},
 {name:'Mago de Combate',classId:'combat'}, {name:'Mago elemental',classId:'elemental',elementId:'fire'},
 {name:'Necromante',classId:'necromancy'}, {name:'Maga de Palavras Divinas',classId:'divine-words'},
 {name:'Mago da Água',classId:'elemental',elementId:'water'}, {name:'Artífice de Amuletos',classId:'amulet-maker'}, {name:'Encantador de Animais',classId:'animal-charmer'}
].map(Object.freeze));
export function randomRoster(random=Math.random){
 const roster=NPC_ROSTER.filter(profileAvailable);
 for(let i=roster.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[roster[i],roster[j]]=[roster[j],roster[i]];}
 return roster;
}
