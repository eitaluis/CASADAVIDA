import {createCasaDaVidaDuelUi} from '../src/casadavida-duel-ui.mjs?v=cdv-unified-20261231-89';
// An authority must be ready already. The loader owns the actual runtime creation;
// this module intentionally cannot create demo stats or begin a match early.
export function mountHudLive({runtime,host=document.body,onExit=()=>{location.href='./selection.html?v=cdv-unified-20261231-89'},onRetry=()=>{location.reload()}}={}){
 if(!runtime?.profile||!Array.isArray(runtime.registered)||!Array.isArray(runtime.loadout))throw new Error('Autoridade de batalha não preparada');
 let activated=false,resolved=false;
 const ui=createCasaDaVidaDuelUi({host,profile:runtime.profile,registered:runtime.registered,loadout:runtime.loadout,itemCatalog:runtime.itemCatalog,
  onCommand(name,value){if(name==='exit'){onExit();return true;}if(name==='retry'){onRetry();return true;}return runtime.command(name,value)===true;},
  onLoadout:ids=>runtime.setLoadout(ids)===true,onModal:on=>runtime.setModal(on)});
 function refresh(snap=runtime.snapshot()){ui.update(snap);}
 function feedback(message){ui.feedback(message);}
 function result(snap){if(resolved)return false;resolved=ui.showResult(snap);return resolved;}
 return {ui,refresh,feedback,result,activate(){if(activated)return;if(runtime.start()!==true)throw new Error('Batalha não iniciada');activated=true;refresh();},destroy(){ui.destroy();runtime.dispose();}};
}
