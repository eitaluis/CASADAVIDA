// OpenVFX Energy Bolt and Block, Zlib, original registry revision 52678d7a570a67ce.
// Native author recipes. Authority owns actual release, target, contact, miss and damage.
import {mountThree} from '../vendor/openvfx-hawi/hosts/three.js';
import {neon} from '../vendor/openvfx-hawi/themes/neon.js';
import bolt from '../vendor/openvfx-hawi/effects/projectile/bolt.js';
import block from '../vendor/openvfx-hawi/effects/impact/block.js';

const COLORS=['#ffe3a0','#e58b18','#fff5ce'];
const BOLT_PARAMS=Object.freeze({size:.16,embers:22,sparks:9,trail:.16,impact:.70});
const OFF={off:true};
const FLIGHT_ONLY={burst:OFF,ring:OFF,sparks:OFF};
const CONTACT_ONLY={launch:OFF,trail:OFF,head:OFF,embers:OFF,light:OFF};
// N’DAH owns the sole localized glass surface. Keep OpenVFX’s actual
// contact glint and sparks, not a second plate/wave or its floor dust.
const WARD_CONTACT_PARTS={plate:OFF,wave:OFF,dust:OFF};

export function createHawiPulseVfx({T,root,camera,mobile=false,renderer}){
  // Compatibility only: same conventional sRGB EOTF expected by the native renderer; no visual recipe changes.
  if(!T.ShaderChunk.colorspace_pars_fragment.includes('sRGBTransferEOTF(')){
    T.ShaderChunk.colorspace_pars_fragment+='\nvec4 sRGBTransferEOTF(in vec4 value){return vec4(mix(pow(value.rgb * .9478672986 + vec3(.0521327014),vec3(2.4)),value.rgb * .0773993808,vec3(lessThanEqual(value.rgb,vec3(.04045)))),value.a);}\n';
  }
  const limit=mobile?6:10,live=new Map(),group=new T.Group();
  group.name='HA-WI · Energy Bolt';root.add(group);
  let host=null,idle=true,highWater=0;
  const finite=p=>p?.isVector3&&[p.x,p.y,p.z].every(Number.isFinite);
  const position=p=>({x:p.x,y:p.y,z:p.z});
  const makeHost=()=>mountThree(T,{scene:group,camera,theme:neon,effects:[bolt,block],quality:'mid',webgl:renderer,
    lights:false,heatHaze:false,volumes:false,warm:!!renderer,renderOrder:66,
    budget:{effects:limit*2,volumes:0}});
  function prepare(){if(!host)host=makeHost();return host;}
  function kill(r){r.handle?.kill();r.contactHandle?.kill();live.delete(r.id);}
  function clear(){for(const r of live.values())kill(r);live.clear();if(host){host.vfx.clear();host.sync();}idle=true;}
  function release(){clear();host?.dispose();host=null;}
  function wardPoint(r){const p=r.wardContact?.();return finite(p)?p:r.end;}
  function event(phase,data){
    if(data?.id==null)return;
    if(phase==='launch'){
      if(!finite(data.origin)||!finite(data.point))return;
      prepare();const old=live.get(data.id);if(old)kill(old);
      if(live.size>=limit)kill(live.values().next().value);
      const tracked=data.worldTracked===true;
      const duration=tracked?1.5:Math.max(.10,Math.min(.78,data.duration||.4)),nativeFlight=Math.min(.70,duration);
      const r={id:data.id,origin:data.origin.clone(),end:data.point.clone(),direction:data.point.clone().sub(data.origin).normalize(),duration,tracked,current:data.origin.clone(),wardContact:data.wardContact,colors:data.colors??COLORS,backdrop:data.backdrop??(data.colors?'light':'dark'),phase:'flight',age:0};
      // Native two-dimensional target math cannot represent camera-depth travel.
      // In tracked mode the author recipe has no local travel; its actual world
      // anchor carries the head, native trail (anchor history) and embers.
      const target=r.tracked?r.current:wardPoint(r);
      r.handle=host.vfx.play('projectile.bolt',{...position(r.origin),target:target.toArray(),colors:r.colors,backdrop:r.backdrop,speed:nativeFlight/duration,params:{...BOLT_PARAMS,flight:nativeFlight},parts:FLIGHT_ONLY});
      live.set(r.id,r);highWater=Math.max(highWater,live.size);idle=false;
      return;
    }
    const r=live.get(data.id);if(!r||r.phase!=='flight'||!['impact','blocked','miss'].includes(phase))return;
    const p=finite(data.point)?data.point:r.end;
    r.phase=phase;r.age=0;r.contact=p.clone();
    if(r.tracked)r.handle?.kill();
    if(phase==='impact'){
      // The author recipe's exact landing burst, pre-rolled to its contact key. The flight recipe does not
      // pre-decide damage or landing visuals, so a dodge or real barrier cannot accidentally show a body hit.
      r.contactHandle=host.vfx.play('projectile.bolt',{...position(p),target:p.toArray(),colors:r.colors,backdrop:r.backdrop,offset:.10,
        params:{...BOLT_PARAMS,flight:.10},parts:CONTACT_ONLY});
    }else if(phase==='blocked'){
      r.handle?.kill();
      r.blockSurface=data.localizedWard===true?'localized-ward':'native-block';
      r.contactHandle=host.vfx.play('impact.block',{...position(p),direction:r.direction.toArray(),
        colors:r.colors,backdrop:r.backdrop,params:{plateSize:.7,sparks:12},...(data.localizedWard===true?{parts:WARD_CONTACT_PARTS}:{})});
    }else r.handle?.kill();
  }
  function move(id,p,d){
    const r=live.get(id);if(!r?.tracked||r.phase!=='flight'||!finite(p))return;
    r.current.copy(p);if(finite(d))r.direction.copy(d);
    r.handle?.moveTo(p.x,p.y,p.z);r.handle?.aim(p.x,p.y,p.z);
  }
  function update(dt,active=true,retain=false){
    if(!active&&!retain){release();return;}
    if(!host||live.size===0){if(host&&!idle){host.vfx.clear();host.sync();idle=true;}return;}
    const step=Math.max(0,Math.min(.12,dt));
    for(const r of live.values()){
      r.age+=step;
      if(r.phase==='flight'){
        if(!r.tracked){const end=wardPoint(r);r.handle?.aim(end.x,end.y,end.z);}
        if(r.age>r.duration+.65)kill(r);
      }else if(r.age>(r.phase==='miss'?.20:.68))kill(r);
    }
    host.update(step);
    if(!live.size){host.vfx.clear();host.sync();idle=true;}
  }
  return {prepare,async prepareGpu(){const h=prepare();await h.warmed;return group;},event,move,update,clear,release,
    snapshot:()=>({loaded:!!host,pool:highWater,limit,live:[...live.values()].map(r=>({id:r.id,phase:r.phase,age:r.age,duration:r.duration,
      blockSurface:r.blockSurface??null,projectileVisible:r.phase==='flight'&&!!r.handle?.alive,contactVisible:!!r.contactHandle?.alive,
      position:(r.phase==='flight'?(r.tracked?r.current:r.origin.clone().lerp(wardPoint(r),Math.min(1,r.age/r.duration))):r.contact).toArray(),worldTracked:r.tracked}))})};
}
