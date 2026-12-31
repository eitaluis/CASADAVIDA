import {readVisualMatch} from './cdv-match.mjs?v=cdv-unified-20261231-78';
import {createArenaLoading} from './arena-loading.mjs?v=cdv-unified-20261231-78';
const match=readVisualMatch();
if(!match){location.replace('./selection.html?unavailable=1');}
else{const loading=createArenaLoading({match,show:true});
try{
 const [module]=await Promise.all([loading.run('engine',()=>import('./arena-entry.mjs?v=cdv-unified-20261231-78')),loading.prepareAssets()]);
 const {bootArena}=module;
 const state=await bootArena({match,loading});
 await loading.finish(()=>state?.activate?.());
}catch(error){console.error('Arena boot:',error);loading.fail(error);}

}
