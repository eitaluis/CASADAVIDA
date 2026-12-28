// Original courtyard: a Luxor-inspired courtyard, not a reconstruction
// of the graphic novel. Uses native geometry/materials, no imported imagery.
import {createStaticArenaVisibility} from "./arena-visibility.mjs?v=cdv-visibility-20261228-1";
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
export function duelTeamCircles(){const [p,r]=Object.values(FIRST_NOME.rings);return [{...p,team:'ally'},{...r,team:'rival'}];}
export function duelStages(mode){const [p,r]=duelTeamCircles();if(mode!=='2v2')return [p,r];const spawn=(ring,side)=>({...ring,circleCenter:ring.center,center:{...ring.center,x:ring.center.x+side*1.35}});return [spawn(p,-1),spawn(r,-1),spawn(p,1),spawn(r,1)];}
export function firstNomeContains(p,r=0){const [l,h,b,t]=FIRST_NOME.playBounds;return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&p.x-r>l&&p.x+r<h&&p.z-r>b&&p.z+r<t;}
export function buildFirstNomeArena(T,{root,colliders=[],groundSurfaces=[],walkablePlatforms=[],stoneMap=null,floorMap=null,optimize=true}={}){
  const G=new T.Group();G.name='Primeiro Nomo — pátio de duelo';root.add(G);
  const [cx,fy,cz]=FIRST_NOME.center;
  const material=(c,roughness=.92,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness});
  const sand=material(0xe5caa7),edge=material(0xc9ad8c),bright=material(0xecd5b1),old=material(0xb69b7d);const dressedStone=material(0xe3cba9);if(stoneMap)dressedStone.map=stoneMap;
  const bases=[material(0xd8c3a5),material(0xd1bc9b),material(0xd7b994),material(0xe1c8a4),material(0xdcc1a1)];
  const turquoise=material(0x477f80), gold=material(0xb79553,.6,.12),blue=material(0x426377),dark=material(0x5b4937),relief=material(0xc29c72);if(floorMap){for(const m of bases)m.map=floorMap;}
  const boxGeom=new T.BoxGeometry(1,1,1), cylinderGeom=new T.CylinderGeometry(1,1,1,24);
  const lodSpecs=new Map(),occluders=[],radialGeometryCache=new Map();
  const geos=new Set([boxGeom,cylinderGeom]),mats=new Set([sand,edge,bright,old,dressedStone,...bases,turquoise,gold,blue,dark,relief]);
  const at=(p)=>[cx+p[0],fy+p[1],cz+p[2]];
  function mesh(name,geo,mat,pos,scale=[1,1,1],yaw=0){
    const m=new T.Mesh(geo,mat);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.rotation.y=yaw;
    m.castShadow=true;m.receiveShadow=true;G.add(m);return m;
  }
  function box(name,pos,size,mat=sand,blocking=false,yaw=0){
    const m=mesh(name,boxGeom,mat,at(pos),size,yaw);
    if(blocking){const [x,y,z]=m.position.toArray();colliders.push({minX:x-size[0]/2,maxX:x+size[0]/2,minY:y-size[1]/2,maxY:y+size[1]/2,minZ:z-size[2]/2,maxZ:z+size[2]/2});
      if(yaw===0&&/Muralha lateral|Limite sul|Limite norte|Montante esquerdo|Montante direito/.test(name)){
        m.userData.visibilityOccluder=true;occluders.push(new T.Box3(new T.Vector3(x-size[0]/2,y-size[1]/2,z-size[2]/2),new T.Vector3(x+size[0]/2,y+size[1]/2,z+size[2]/2)));
      }
    }return m;
  }
  function shape(name,top,bottom,h,pos,mat=sand){
    const key=[top,bottom,h,20].join('|');let geom=optimize?radialGeometryCache.get(key):null;
    if(!geom){geom=new T.CylinderGeometry(top,bottom,h,20);geos.add(geom);if(optimize)radialGeometryCache.set(key,geom);}
    const m=mesh(name,geom,mat,at(pos));
    if(optimize&&Math.max(top,bottom)>.24){
      const variants=[geom];for(const segments of [12,8]){const k=[top,bottom,h,segments].join('|');let g=radialGeometryCache.get(k);if(!g){g=new T.CylinderGeometry(top,bottom,h,segments);radialGeometryCache.set(k,g);geos.add(g);}variants.push(g);}
      lodSpecs.set(m,{key,radius:Math.max(top,bottom),segments:[20,12,8],thresholds:[42,75],variants});
    }
    return m;
  }
  // Original geometric relief decoration. No inscription is claimed as a
  // transcription of a particular historic or copyrighted work.
  function reliefStroke(name,a,b,width,mat=relief){
    const A=new T.Vector3(...at(a)),B=new T.Vector3(...at(b)),d=B.clone().sub(A),m=mesh(name,boxGeom,mat,A.clone().add(B).multiplyScalar(.5).toArray(),[width,d.length(),width]);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
  }
  const ringGeom=new T.TorusGeometry(1,.025,5,20);geos.add(ringGeom);
  function reliefCircle(name,x,y,z,r,mat=relief){return mesh(name,ringGeom,mat,at([x,y,z]),[r,r,r]);}
  function papyrusPetals(x,z,y){
    const petals=10;
    for(let k=0;k<petals;k++){
      const a=k*Math.PI*2/petals,rx=Math.cos(a),rz=Math.sin(a);
      reliefStroke('Nervura dourada do papiro',[x+1.32*rx,y-.76,z+1.32*rz],[x+1.91*rx,y+.56,z+1.91*rz],.085,gold);
    }
  }
  // Stone foundation and block paving, one stable ground mesh for collision/fractures.
  const floor=box('Pavimento estrutural de arenito',[0,-.35,0],[60,.70,70],sand);
  groundSurfaces.push(floor);walkablePlatforms.push({minX:cx-30,maxX:cx+30,minZ:cz-35,maxZ:cz+35,height:fy});
  const counts=Array(5).fill(0),tiles=[];
  for(let z=-34;z<34;z+=2.2)for(let x=-29;x<29;x+=2.25){
    const shade=(Math.abs(Math.round(x*13+z*7)))%5;tiles.push({shade,x,z});counts[shade]++;
  }
  const obj=new T.Object3D();
  if(optimize){
    // Single material with original linear tile colors as per-instance colors,
    // spatial batches instead of five globally bounded meshes. Ground collision
    // remains the untouched structural floor mesh.
    const tileMaterial=bases[0].clone();tileMaterial.color.set(0xffffff);mats.add(tileMaterial);
    const tileCells=new Map();for(const tile of tiles){const key=Math.floor((tile.x+29)/18)+':'+Math.floor((tile.z+34)/18);if(!tileCells.has(key))tileCells.set(key,[]);tileCells.get(key).push(tile);}
    for(const [key,group] of tileCells){
      const inst=new T.InstancedMesh(boxGeom,tileMaterial,group.length);inst.name='Pavimento instanciado '+key;
      group.forEach((tile,i)=>{obj.position.set(...at([tile.x+.8,.012,tile.z+1]));obj.scale.set(2.222,.022,2.172);obj.updateMatrix();inst.setMatrixAt(i,obj.matrix);inst.setColorAt(i,bases[tile.shade].color);});
      inst.receiveShadow=true;inst.castShadow=false;inst.computeBoundingBox();inst.computeBoundingSphere();G.add(inst);
    }
  }else for(let n=0;n<5;n++){
    const inst=new T.InstancedMesh(boxGeom,bases[n],counts[n]);let i=0;
    for(const tile of tiles.filter(v=>v.shade===n)){
      obj.position.set(...at([tile.x+.8,.012,tile.z+1]));obj.scale.set(2.222,.022,2.172);obj.updateMatrix();inst.setMatrixAt(i++,obj.matrix);
    }inst.receiveShadow=true;G.add(inst);
  }
  // Raised sandstone plinth and boundary: a broad central lane always remains clear.
  for(const side of [-1,1]){
    box('Faixa de borda',[side*28.65,.075,0],[2.4,.15,69],old);
    box('Muralha lateral de proteção visual',[side*30.25,4.0,0],[1.8,8,71],sand,true);
    box('Cornija lateral',[side*30.25,8.1,0],[2.2,.55,71],bright);box('Friso teal lateral',[side*29.32,7.6,0],[.12,.56,70],turquoise);for(let y=1.8;y<7.2;y+=1.8)box('Assentamento lateral',[side*29.33,y,0],[.04,.047,70],edge);box('Linha ouro lateral',[side*29.25,7.25,0],[.10,.07,70],gold);
    for(let z=-30;z<=30;z+=5){
      box('Pilastra lateral',[side*29.1,4.15,z],[.95,8.3,1.25],edge);
      box('Painel alto de calcário',[side*29.7,6.4,z+1.9],[.09,1.55,3.1],relief);
    }
  }
  // Measured papyrus-form columns, not a copy of a modern or illustrated model.
  for(const side of [-1,1])for(let z=-29;z<=29;z+=9.6666666667){
    const x=side*24.05,h=(z>8&&z<12&&side===1)?7.2:14.6;
    box('Plinto de coluna',[x,.32,z],[3.65,.70,3.65],edge,true);
    shape('Toro inferior',1.65,1.84,.54,[x,.88,z],bright);
    shape('Shaft papyrus',1.26,1.46,h-2.25,[x,(h-2.25)/2+1.15,z],dressedStone);
    for(let n=1;n<=3;n++)shape('Banda policromada',1.44-n*.015,1.44-n*.015,.18,[x,1.20+n*.23,z],n===2?turquoise:gold);
    if(h>10){
      shape('Capitel papirus aberto',1.94,1.30,1.75,[x,h-.38,z],turquoise);papyrusPetals(x,z,h-.38);
      shape('Banda do capitel',1.96,1.94,.19,[x,h+.45,z],gold);
      box('Ábaco da coluna',[x,h+.78,z],[4.15,.52,4.15],bright);
    }else{
      shape('Ruptura antiga de coluna',1.35,1.25,.44,[x,h-.65,z],old);
      box('Fragmento monumental',[x-side*.7,.32,z+1.3],[1.2,.65,1.4],sand);
    }
    if(z<28 && h>10){box('Friso da colunata',[x,15.75,z+4.8],[3.7,1.15,9.7],edge);box('Faixa teal da colunata',[x-side*1.87,15.5,z+4.8],[.07,.35,9.7],turquoise);}
  }
  // Far gateway: two sloped masses and dark, walkable doorway against the light.
  const pylonGeom=new T.CylinderGeometry(1,1.16,1,4,1,false,Math.PI/4);geos.add(pylonGeom);
  for(const s of [-1,1]){
    const tower=mesh('Torre do pilono',pylonGeom,sand,at([s*14,9,-34.3]),[14,18,7.5]);
    // Square-frustum pylon: a guaranteed inscribed opaque rectangular core
    // uses the smaller top section (not the loose outer AABB).
    tower.userData.visibilityOccluder=true;const [px,py,pz]=tower.position.toArray(),hx=14*Math.SQRT1_2,hz=7.5*Math.SQRT1_2;
    occluders.push(new T.Box3(new T.Vector3(px-hx,py-9,pz-hz),new T.Vector3(px+hx,py+9,pz+hz)));
    box('Cimalha do pilono',[s*14,17.9,-34.3],[16.1,.85,10.5],bright);for(let i=1;i<=7;i++){const y=i*2.2+.18,z=-34.3+(1.16-.16*y/18)*7.5*Math.SQRT1_2+.01;box('Junção de blocos do pilono',[s*14,y,z],[15.0-.10*y,.042,.04],edge);}
    box('Faixa cerimonial',[s*14,16.4,-29.2],[13.7,.52,.15],blue);
    for(let k=0;k<4;k++)box('Relevo geométrico',[s*14-4.1+k*2.25,10.9,-30.1],[.34,6.3,.13],relief);
    // Stylized standing deity silhouette in a shallow framed panel.
    const q=s*14,zz=-26.95;box('Painel de relevo destacado',[q,8.65,-27.80],[9.05,11.7,1.6],bright);
    for(const dx of [-4.35,4.35])reliefStroke('Moldura vertical do painel',[q+dx,3,zz],[q+dx,14.5,zz],.12,turquoise);
    for(const y of [3,14.5])reliefStroke('Moldura horizontal do painel',[q-4.35,y,zz],[q+4.35,y,zz],.12,turquoise);
    reliefCircle('Disco solar do painel',q,12.5,zz,1.0,gold);
    const bust=shape('Relevo torso',1.12,.78,3.15,[q,9.1,zz],relief);bust.scale.z=.08;
    const head=shape('Relevo cabeça',.54,.52,.95,[q,11.25,zz],relief);head.scale.z=.15;
    for(const ds of [-1,1]){
      reliefStroke('Relevo braço',[q+ds*.8,10.3,zz],[q+ds*1.75,8.4,zz],.24,relief);
      reliefStroke('Relevo perna',[q+ds*.31,6.9,zz],[q+ds*.52,4.0,zz],.52,relief);
    }
    const skirt=shape('Relevo saiote',.68,1.20,1.8,[q,7.13,zz],turquoise);skirt.scale.z=.08;
    reliefStroke('Relevo bastão',[q+2.05,4.12,zz],[q+2.05,11.1,zz],.11,gold);
    for(let i=0;i<4;i++)reliefCircle('Marca decorativa',q+s*3.5,5.3+i*1.9,zz,.22,relief);
    box('Obelisco pedestal',[s*7.5,.62,-27.0],[2.5,1.24,2.5],edge,true);
    const ob=new T.CylinderGeometry(.55,1.03,10.0,4,1,false,Math.PI/4);geos.add(ob);
    mesh('Obelisco',ob,bright,at([s*7.5,6.24,-27.0]));
    shape('Piramidion',0,.78,1.5,[s*7.5,12,-27.0],gold);
  }
  box('Lintel do portal',[0,12.45,-33.3],[12.6,1.82,4.65],bright);
  box('Friso dourado do portal',[0,12.68,-31],[12,.21,.13],gold);
  box('Montante esquerdo',[-6.4,6,-33],[1.8,12,3.75],sand,true);
  box('Montante direito',[6.4,6,-33],[1.8,12,3.75],sand,true);for(const z of [-31.1,-29.05]){for(const s of [-1,1])box('Faixa teal do portal',[s*6,6.1,z],[.62,11.8,.10],turquoise);}
  
  box('Limite sul do recinto',[0,2,35],[60,4,.8],edge,true);
  for(const s of [-1,1])box('Limite norte lateral',[s*18.9,2,-35],[22.2,4,.8],edge,true);
  // Steps visually lead beyond the far portal. Outside playBounds.
  for(let i=0;i<5;i++)box('Escadaria cerimonial',[0,.13*(i+1),-29.0-i*1.10],[12.6,.26*(i+1),1.3],bright);
  for(const s of [-1,1])for(let k=0;k<4;k++){
    const z=-43-k*8.9,x=s*7.2;
    shape('Coluna afastada do portal',.82,1.02,11.1,[x,5.55,z],sand);
    shape('Capitel afastado',1.3,.87,1.0,[x,11.3,z],turquoise);
    box('Ábaco afastado',[x,12.05,z],[2.8,.4,2.8],bright);
  }
  box('Passagem para pátio exterior',[0,-.36,-49],[15,.65,34],sand);
  // Subtle inlaid bronze framing, leaving both actual engine duel circles intact.
  for(const s of [-1,1]){box('Filete do eixo',[s*10.2,.028,0],[.065,.018,49],gold);box('Piso de eixo',[s*10.8,.025,0],[1.05,.014,49],turquoise);}
  // Ancient fallen statue/fragments, peripheral and outside combat.
  for(const s of [-1,1]){
    const x=s*17.2,z=-25;
    box('Soco da estátua',[x,.55,z],[3.05,1.1,2.7],edge,true);
    shape('Estátua: tronco de pedra',.80,1.12,3.2,[x,2.7,z],bright);
    shape('Estátua: colar',1.06,.83,.45,[x,4.45,z],gold);
    if(s<0){const head=new T.SphereGeometry(.72,16,12);geos.add(head);mesh('Cabeça em pedra',head,bright,at([x,5.15,z]),[.9,1.2,.85]);mesh('Nemes',cylinderGeom,blue,at([x,5.68,z]),[.77,.4,.78]);}
    else {box('Fragmento de estátua',[x+.4,.4,z+2.1],[1.5,.76,1.2],old);}
  }
  // Fragment clusters, sand banks and distant palms reinforce landscape scale
  // while keeping the whole 44×52m combat envelope clear.
  const rubbleGeom=new T.IcosahedronGeometry(1,0);geos.add(rubbleGeom);const sharedLeaf=optimize?new T.ConeGeometry(.42,4.2,5):null;if(sharedLeaf)geos.add(sharedLeaf);
  const palmMat=material(0x667f69),trunk=material(0x9a7956);mats.add(palmMat);mats.add(trunk);
  for(const side of [-1,1]){
    for(let k=0;k<12;k++){
      const z=-30+k*5.5,x=side*(26.0+(k%3)*.6),r=.45+(k%4)*.13;
      mesh('Fragmentos de arenito',rubbleGeom,k%3?edge:old,at([x,r*.43,z]),[r*1.25,r*.6,r],k*.72);
    }
    for(let i=0;i<4;i++){
      const x=side*(32.9+i*1.1),z=-31+i*18.4,h=10.6+i*.7;
      shape('Tronco de palmeira',.26,.37,h,[x,h/2,z],trunk);
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4,leaf=sharedLeaf??new T.ConeGeometry(.42,4.2,5);geos.add(leaf);
        const m=mesh('Folha de palmeira',leaf,palmMat,at([x+1.45*Math.cos(a),h+.35,z+1.45*Math.sin(a)]),[.82,1,.28]);
        m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a),-.2,Math.sin(a)).normalize());
      }
    }
  }
  const duneGeom=new T.IcosahedronGeometry(1,0);geos.add(duneGeom);
  const dune=material(0xdac8ae);mats.add(dune);
  for(let i=0;i<5;i++){mesh('Montanhas distantes estilizadas',duneGeom,dune,at([-55+i*25,6,-85-(i%2)*11]),[22+i*2,15+(i%3)*4,12]);}
  const visibility=optimize?createStaticArenaVisibility(T,{root:G,occluders,exclude:[floor],lodSpecs,geometries:geos,floorY:fy}):null;
  return {root:G,floorMesh:floor,visibility,geometryCount:geos.size,dispose(){root.remove(G);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}};
}
