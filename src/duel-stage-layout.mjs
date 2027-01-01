export const DUEL_RING_RADIUS=5.6;
export const DUEL_RING_PROTECTION_RADIUS=DUEL_RING_RADIUS+.08;
export const FIRST_NOME=Object.freeze({
  center:Object.freeze([-26.05,16.875,0.10]),width:60,length:70,
  playBounds:Object.freeze([-48.05,-4.05,-26,26]),
  rings:Object.freeze({
    carter:Object.freeze({center:Object.freeze({x:-26.05,y:16.875,z:9.10}),radius:DUEL_RING_RADIUS}),
    npc:Object.freeze({center:Object.freeze({x:-26.05,y:16.875,z:-8.90}),radius:DUEL_RING_RADIUS})
  })
});
// Two real circles, one per side in either duel mode. Each mage's spawn is
// independent of the shared protection center. Team partners stand 2.7m apart.
export function duelTeamCircles(mode){if(mode==='ffa3')return [[-26.05,12.1],[-37.8,-8.2],[-14.3,-8.2]].map(([x,z],i)=>({center:{x,y:16.875,z},radius:DUEL_RING_RADIUS,team:['player','rival1','rival2'][i]}));const [p,r]=Object.values(FIRST_NOME.rings);return [{...p,team:'ally'},{...r,team:'rival'}];}
export function duelStages(mode){const circles=duelTeamCircles(mode),[p,r]=circles;if(mode!=='2v2')return circles;const spawn=(ring,side)=>({...ring,circleCenter:ring.center,center:{...ring.center,x:ring.center.x+side*1.35}});return [spawn(p,-1),spawn(r,-1),spawn(p,1),spawn(r,1)];}
