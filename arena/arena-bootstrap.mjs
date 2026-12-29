import {readVisualMatch} from './cdv-match.mjs?v=cdv-unified-20261229-27';
import {createArenaLoading} from './arena-loading.mjs?v=cdv-unified-20261229-27';
const match=readVisualMatch(),loading=createArenaLoading({match,show:true});
try{
 const [module]=await Promise.all([loading.run('engine',()=>import('./arena-entry.mjs?v=cdv-unified-20261229-27')),loading.prepareAssets()]);
 const {bootArena}=module;
 const state=await bootArena({match,loading});
 await loading.finish(()=>state?.activate?.());
}catch(error){console.error('Arena boot:',error);loading.fail(error);}
