import {readVisualMatch} from './cdv-match.mjs?v=cdv-unified-20261231-79';
import {createArenaLoading} from './arena-loading.mjs?v=cdv-unified-20261231-84';
const match=readVisualMatch();
const multiplayer=new URLSearchParams(location.search).has('multiplayer');
if(!match||multiplayer!==!!match.multiplayer){if(match?.multiplayer&&!multiplayer)sessionStorage.removeItem('casadavida.match.v1');location.replace(multiplayer?'../multiplayer/':'./selection.html?unavailable=1&v=cdv-unified-20261231-84');}
else{const loading=createArenaLoading({match,show:true});
try{
 const [module]=await Promise.all([loading.run('engine',()=>import('./arena-entry.mjs?v=cdv-unified-20261231-84')),loading.prepareAssets()]);
 const {bootArena}=module;
 const state=await bootArena({match,loading});
 await loading.finish(()=>state?.activate?.());
}catch(error){console.error('Arena boot:',error);loading.fail(error);}

}
