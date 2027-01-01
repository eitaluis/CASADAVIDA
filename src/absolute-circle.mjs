// Pure circle geometry. Incoming hostile contacts always terminate on the
// exterior cylinder, including attacks whose AoE was initially aimed inside.
export function outsideCirclePoint(T,center,source,radius=5.6,margin=.18, y=source?.y??center.y){
 const d=new T.Vector3((source?.x??center.x)-center.x,0,(source?.z??center.z)-center.z);
 if(d.lengthSq()<1e-8)d.set(0,0,1);
 return new T.Vector3(center.x,y,center.z).addScaledVector(d.normalize(),radius+margin);
}
export function circleSegmentEnters(from,to,center,radius){
 const dx=to.x-from.x,dz=to.z-from.z,den=dx*dx+dz*dz;
 const t=den>1e-9?Math.max(0,Math.min(1,((center.x-from.x)*dx+(center.z-from.z)*dz)/den)):0;
 return Math.hypot(from.x+dx*t-center.x,from.z+dz*t-center.z)<radius-1e-6;
}
export function circleContactKey(req,clock){
 // Same area strike/tick cannot consume two charges or penetrate the breaking
 // hit against the other member of a shared circle.
 const strike=['fire-comet','alyssa-quake','elemental-frost-field'].includes(req.spell)?0:(req.strike??0);
 return req.castId==null?null:[clock,req.owner??req.actor,req.spell??req.kind,req.castId,strike].join('|');
}
