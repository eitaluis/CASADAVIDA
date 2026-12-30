// Authentic OpenVFX author recipes, Zlib. Effects are presentation-only and
// follow the real world-space hit and advance events. The three-dimensional
// ice crystals and water body remain authoritative visual shapes: native
// planar silhouette parts are omitted, preserving mobile depth readability.
import {mountThree} from '../vendor/openvfx-hawi/hosts/three.js';
import {neon} from '../vendor/openvfx-hawi/themes/neon.js';
import shardVolley from '../vendor/openvfx-hawi/effects/ice/shard-volley.js';
import iceSpikes from '../vendor/openvfx-hawi/effects/ice/spikes.js';
import frostSpread from '../vendor/openvfx-hawi/effects/ice/frost-spread.js';
import tidalWave from '../vendor/openvfx-hawi/effects/water/tidal-wave.js';
import splash from '../vendor/openvfx-hawi/effects/water/splash.js';

const effects=[shardVolley,iceSpikes,frostSpread,tidalWave,splash],off={off:true},colors=['#b3e6ff','#459cc6','#f3fcff','#d6f6ff'],wet=['#b1eafa','#4095bb','#f2ffff','#e2faff'];
export function createWaterNativeSupport(T,{root,camera,renderer,mobile,enabled,floor=16.875,bounds}){
 const no=()=>{};if(!enabled)return {prepareGpu:async()=>true,launch:no,resolve:no,event:no,update:no,clear:no,dispose:no,inspect:()=>({active:0})};
 let host=null,serial=0;const items=new Map(),fields=new Map(),group=new T.Group();group.name='OpenVFX Water & Ice · native supporting effects';root.add(group);
 const limit=mobile?8:14;
 function setup(){if(!host)host=mountThree(T,{scene:group,camera,theme:neon,effects,quality:mobile?'lite':'mid',ground:'floor',groundPlane:{normal:[0,1,0],height:floor+.04},webgl:renderer,warm:!!renderer,lights:false,heatHaze:false,volumes:false,decals:false,contactShadows:false,renderOrder:70,budget:{effects:limit,volumes:0}});return host;}
 function clearOne(id){const r=items.get(id);r?.handle?.kill();items.delete(id);}
 function play(key,p,options,life=1.2,owner=null){if(!p?.isVector3)return null;setup();while(items.size>=limit)clearOne(items.keys().next().value);const id=++serial,handle=host.vfx.play(key,{x:p.x,y:p.y,z:p.z,backdrop:'light',colors,...options});if(!handle)return null;const rec={id,key,owner,handle,left:life};items.set(id,rec);return rec;}
 const atGround=p=>p.clone().setY(floor+.055);
 const inBounds=p=>!bounds||(p.x>=bounds.min.x+2.5&&p.x<=bounds.max.x-2.5&&p.z>=bounds.min.z+2.5&&p.z<=bounds.max.z-2.5);
 function patch(p,owner){if(inBounds(p))play('ice.frost-spread',atGround(p),{variant:'hoarfrost',params:{radius:3.1,branches:9,twigs:1.6,mist:mobile?7:14,spreadTime:.45},parts:{sheen:off,crystals:off,light:off}},2.35,owner);}
 function launch(id,p,dir){play('ice.shard-volley',p,{direction:dir.toArray(),params:{count:3,reach:2,fanWidth:.12,formTime:.08,shardSize:.36,mist:0,splinters:6},parts:{shards:off,frost:off,splinters:off,mist:off,light:off}},.17,'bolt'+id);}
 function resolve(id,kind,p){for(const [key,item] of items)if(item.owner==='bolt'+id)clearOne(key);if(kind==='impact'||kind==='blocked')play('ice.shard-volley',p,{target:p.toArray(),offset:.25,params:{count:3,reach:2,fanWidth:.10,formTime:.06,shardSize:.3,mist:mobile?6:10,splinters:mobile?9:15},parts:{shards:off,frost:off,light:off,glint:off}},.68,'contact'+id);}
 function event(phase,e){
  if(!e?.spell||e.id==null)return;const key=e.id,spell=e.spell;
  if(phase==='release'){
   const r={origin:e.origin.clone(),dir:e.forward.clone().setY(0).normalize(),last:0,phase:0,spell};fields.set(key,r);
   if(spell==='elemental-water-wave'){
    const a=atGround(e.origin);r.wake=play('water.tidal-wave',a,{colors:wet,direction:r.dir.toArray(),params:{height:2.6,width:3.4,distance:2.5,foam:1.7,spray:0,splash:0,slide:.4},parts:{wave:off,foamLip:off,spray:off,splash:off,light:off},speed:.72},2.2,key);
   }else if(spell==='elemental-ice-trail'){
    play('ice.spikes',atGround(e.origin),{direction:r.dir.toArray(),params:{length:3.6,height:1.85,count:5,mist:mobile?5:10,shards:mobile?6:11,hold:.25},parts:{spikes:off,glints:off,light:off},speed:1.6},.94,key);
   }else if(spell==='elemental-frost-field')patch(e.origin,key);
  }
  const r=fields.get(key);if(!r)return;
  if(phase==='progress'){
   if(spell==='elemental-water-wave'&&r.wake){const advance=Math.max(0,e.distance??0),u=Math.min(1,advance/18);const p=atGround(r.origin.clone().addScaledVector(r.dir,Math.max(0,advance-.45-2.5*u)));r.wake.handle.moveTo(p.x,p.y,p.z);}
   if(spell==='elemental-ice-trail')while(e.distance>=r.last+3.8){r.last+=3.8;const p=atGround(r.origin.clone().addScaledVector(r.dir,r.last));if(inBounds(p))play('ice.spikes',p,{direction:r.dir.toArray(),params:{length:3.6,height:1.85,count:5,mist:mobile?5:10,shards:mobile?6:11,hold:.25},parts:{spikes:off,glints:off,light:off},speed:1.6},.94,key);}
   if(spell==='elemental-frost-field'&&e.distance>3.2+r.last){r.last+=3.2;const n=mobile?2:3;for(let i=0;i<n;i++){const angle=r.phase+i*2.399963,p=r.origin.clone().add(new T.Vector3(Math.cos(angle)*r.last,0,Math.sin(angle)*r.last));patch(p,key);}r.phase+=.92;}
  }
  if(phase==='impact'||phase==='blocked'){
   if(spell==='elemental-water-wave'){if(r.wake)clearOne(r.wake.id);play('water.splash',atGround(e.point),{variant:'cannonball',colors:wet,params:{size:1.85,droplets:mobile?22:36,foam:mobile?10:24},parts:{crown:off,column:off}},1.25,key);}
   else if(spell==='elemental-ice-trail'){resolve(key,phase,e.point);if(phase==='impact'&&e.targetPoint)patch(e.targetPoint,key);}
  }
  if(phase==='cancel'||phase==='end'){fields.delete(key);if(phase==='cancel'||e.reason&&e.reason!=='complete')for(const [id,o] of items)if(o.owner===key)clearOne(id);}
 }
 return {async prepareGpu(){const h=setup();await h.warmed;return true;},launch,resolve,event,update(dt){if(!host||!items.size)return;for(const [id,r] of items){r.left-=dt;if(r.left<=0||r.handle.alive===false)clearOne(id);}host.update(dt);},clear(){for(const id of items.keys())clearOne(id);fields.clear();host?.vfx.clear();host?.sync();},dispose(){for(const id of items.keys())clearOne(id);fields.clear();host?.dispose();host=null;group.removeFromParent();},inspect:()=>({active:items.size,effects:[...items.values()].map(r=>r.key)})};
}
