// One class attack identity, regardless of empty hand or equipped staff.
// Physical fallback is intentional for classes without an approved projectile.
export const CLASS_BASIC_BY_ELEMENT=Object.freeze({fire:'fire-basic',earth:'earth-basic',air:'air-basic',water:'water-basic'});
export function classBasicId(profile,gear,{avatar=false,silenced=false}={}){
 if(avatar||silenced||![null,'staff'].includes(gear??null))return null;
 if(profile.classId==='elemental')return CLASS_BASIC_BY_ELEMENT[profile.elementId]??null;
 if(profile.classId==='amulet-maker')return 'sau-basic';
 if(profile.classId==='necromancy')return 'necro-basic';
 if(profile.classId==='divine-words')return 'divine-basic';
 return null;
}
