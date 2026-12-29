export const normAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const exp=(r,dt)=>1-Math.exp(-r*Math.max(0,dt));
// Full deflection is still full speed; small analog excursions are not max-speed commands.
export function analogMovement(x,y,dead=.10){
 const n=Math.hypot(x,y);if(n<=dead)return {x:0,y:0,strength:0};
 const strength=clamp((Math.min(1,n)-dead)/(1-dead),0,1);
 return {x:x/n*strength,y:y/n*strength,strength};
}
// Bounded angular acceleration keeps the actual body turn from snapping.
export function fluidYaw(current,target,velocity,dt,{maxTurn=8,response=18,gain=14}={}){
 const diff=normAngle(target-current);if(Math.abs(diff)<.001)return {yaw:current+diff,velocity:0};
 const desired=clamp(diff*gain,-maxTurn,maxTurn),next=velocity+(desired-velocity)*exp(response,dt),delta=next*dt;
 if(delta*diff>0&&Math.abs(delta)>=Math.abs(diff))return {yaw:current+diff,velocity:0};
 return {yaw:current+delta,velocity:next};
}
export function secondFlightPlan(height,velocity,gravity){
 const startHeight=Math.max(0,height),duration=(velocity+Math.sqrt(velocity*velocity+2*gravity*startHeight))/gravity;
 return {height:startHeight,velocity,gravity,duration};
}
export function secondFlightAt(plan,elapsed){
 const time=clamp(elapsed,0,plan.duration),landed=time>=plan.duration-1e-8;
 return {time,height:landed?0:Math.max(0,plan.height+plan.velocity*time-.5*plan.gravity*time*time),velocity:landed?0:plan.velocity-plan.gravity*time,landed};
}
// Native source passes upright at 82% and ends in the landing crouch. Delay
// that crossing to about 94% of ballistic flight, then complete at touchdown.
export function flipNativePhase(progress){
 const u=clamp(progress,0,1),k=.94,mid=.82,power=1.23;
 if(u<=k)return mid*Math.pow(u/k,power);
 const t=(u-k)/(1-k),m0=mid*power/k*(1-k),m1=.45*(1-k),t2=t*t,t3=t2*t;
 return clamp((2*t3-3*t2+1)*mid+(t3-2*t2+t)*m0+(-2*t3+3*t2)+(t3-t2)*m1,0,1);
}
