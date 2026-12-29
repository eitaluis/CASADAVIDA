// Interpolate azimuth and radius separately: rapid 180° drags still arc
// around the player instead of crossing through the avatar on a straight chord.
export function smoothDuelOrbit(out,dest,center,k){
 const ax=out.x-center.x,az=out.z-center.z,bx=dest.x-center.x,bz=dest.z-center.z,ar=Math.hypot(ax,az),br=Math.hypot(bx,bz);
 if(ar<.25||br<.25)return out.lerp(dest,k);
 const a=Math.atan2(ax,az),b=Math.atan2(bx,bz),d=Math.atan2(Math.sin(b-a),Math.cos(b-a)),yaw=a+d*k,r=ar+(br-ar)*k;
 out.x=center.x+Math.sin(yaw)*r;out.z=center.z+Math.cos(yaw)*r;out.y+=(dest.y-out.y)*k;return out;
}
// Camera-only orbit controller. Combat's selected target ID remains independent
// of whether the camera is attached to it. No input from HUD/joystick is captured.
export function createDuelCameraOrbit(T,{camera,canvas,getPose,getReady,setLocked,selectAt}){
 const UP=new T.Vector3(0,1,0),view=new T.Vector3();let free=null,pointer=null,dragAge=Infinity,centerAge=0,armed=false,locked=true;
 const NDC_IN={x:.24,y:.34},NDC_OUT={x:.44,y:.55};
 const capture=()=>{const p=getPose();if(!p?.player||!p.position||!p.look)return false;const air=Number(p.airFrame)||0,scale=1+air*1.05;free={offset:p.position.clone().sub(p.player).multiplyScalar(1/scale),look:p.look.clone().sub(p.player)};free.look.y+=2.15*air;dragAge=0;centerAge=0;armed=false;return true;};
 const project=target=>{if(!target)return null;const v=target.clone().sub(camera.position);camera.getWorldDirection(view);if(v.dot(view)<=.04)return null;const q=target.clone().project(camera);return Number.isFinite(q.x)&&Number.isFinite(q.y)?q:null;};
 const begin=e=>{if(pointer||!getReady()||!(e.pointerType==='touch'||e.button===0||e.button===2))return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};try{canvas.setPointerCapture?.(e.pointerId);}catch{}e.preventDefault();};
 const move=e=>{if(!pointer||pointer.id!==e.pointerId||!getReady())return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;pointer.dx+=dx;pointer.dy+=dy;if(!pointer.drag){if(Math.hypot(pointer.dx,pointer.dy)<6)return;pointer.drag=true;if(!free&&!capture())return;setLocked(false);locked=false;}
  if(!free)return;const x=pointer.dx,y=pointer.dy;pointer.dx=pointer.dy=0;const yaw=-x*.006;free.offset.applyAxisAngle(UP,yaw);free.look.applyAxisAngle(UP,yaw);const distance=Math.max(3,free.look.clone().sub(free.offset).length());free.look.y=T.MathUtils.clamp(free.look.y-y*distance*.0019,-2.4,Math.max(9,free.offset.y+5));dragAge=0;centerAge=0;e.preventDefault();};
 const end=e=>{if(!pointer||pointer.id!==e.pointerId)return;const tap=!pointer.drag&&e.type==='pointerup'&&getReady();pointer=null;if(tap)selectAt?.(e.clientX,e.clientY);try{if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);}catch{}};
 const menu=e=>e.preventDefault();canvas.style.touchAction='none';canvas.style.cursor='grab';canvas.addEventListener('pointerdown',begin);canvas.addEventListener('pointermove',move);for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,end);canvas.addEventListener('contextmenu',menu);
 function update({isLocked,player,target,dt,position,look}){
  if(isLocked){locked=true;free=null;centerAge=0;armed=false;return false;}
  locked=false;if(!free&&!capture())return false;dragAge+=Math.max(0,dt);
  const q=project(target),inside=q&&Math.abs(q.x)<NDC_IN.x&&Math.abs(q.y)<NDC_IN.y,far=!q||Math.abs(q.x)>NDC_OUT.x||Math.abs(q.y)>NDC_OUT.y;
  if(far)armed=true;if(!pointer&&armed&&dragAge>.28&&inside&&getReady())centerAge+=dt;else centerAge=0;
  // Positive forward half-plane + separate enter/exit gates + dwell prevents
  // instant re-lock, oscillation or camera grabbing the first frame of a drag.
  position.copy(player).add(free.offset);look.copy(player).add(free.look);
  if(centerAge>=.20&&setLocked(true)!==false){free=null;locked=true;armed=false;centerAge=0;}
  return true;
 }
 return {update,inspect:()=>({locked,dragging:!!pointer?.drag,armed,centerAge,dragAge,freeOffset:free?.offset.toArray()??null,freeLook:free?.look.toArray()??null}),dispose(){canvas.removeEventListener('pointerdown',begin);canvas.removeEventListener('pointermove',move);for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.removeEventListener(k,end);canvas.removeEventListener('contextmenu',menu);}};
}
