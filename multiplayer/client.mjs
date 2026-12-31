// One shared authoritative room tick stream. Inputs never specify damage, mana,
// positions or other actors. Local render consumes the same ordered events.
export function createMultiplayerClient(meta,{onEnd=()=>{}}={}){
 const saved=JSON.parse(sessionStorage.getItem('casadavida.multiplayer.session')||'null');
 if(!saved||saved.id!==meta.localId||saved.room!==meta.room)throw Error('Abra o duelo pelo convite multiplayer.');
 const localId=saved.id,isHost=localId==='player',token=saved.token;
 let started=false,ended=false,complete=false,lastTick=0,seq=0,lastSent=0,inFlight=false,queued=[],frames=[],lastState=null,resolveStart,rejectStart;
 const startPromise=new Promise((ok,no)=>{resolveStart=ok;rejectStart=no;});
 const events=new EventSource('/api/events?token='+token);
 function end(msg){if(ended)return;ended=true;events.close();clearTimeout(timeout);rejectStart(Error(msg));onEnd(msg);}
 events.addEventListener('start',()=>{started=true;resolveStart();});
 events.addEventListener('tick',e=>{if(ended)return;const tick=JSON.parse(e.data);if(!Number.isInteger(tick.tick)||tick.tick!==lastTick+1){end('A conexão perdeu a sincronização. Crie outra sala.');return;}lastTick=tick.tick;frames.push(tick);if(frames.length>140)end('A conexão ficou lenta demais. Crie outra sala.');});
 events.addEventListener('state',e=>{lastState=JSON.parse(e.data);if(lastState.phase==='resolved'){complete=true;events.close();}});
 events.addEventListener('end',e=>end(JSON.parse(e.data).reason));
 let errors=0;events.onerror=()=>{if(!complete&&++errors>=2)end('Conexão com a sala perdida.');};events.onopen=()=>{errors=0;};
 async function api(path,data){const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,...data})});if(!r.ok)throw Error('Servidor de duelos indisponível');return r.json();}
 const timeout=setTimeout(()=>end('Os outros jogadores não terminaram de carregar a arena.'),120000);
 async function ready(){await api('ready',{});await startPromise;clearTimeout(timeout);}
 function enqueue(name,value,target){if(ended||complete||!started)return false;if(queued.length>=16)return false;queued.push({name,value,target});return true;}
 function sendInput(move,force=false){if(ended||complete||!started||inFlight)return;const now=performance.now();if(!force&&now-lastSent<45&&!queued.length)return;lastSent=now;const commands=queued.splice(0,8);inFlight=true;api('input',{seq:++seq,move,commands}).catch(()=>{if(!complete)end('Falha ao enviar controles do duelo.');}).finally(()=>inFlight=false);}
 function state(s){if(ended||complete||!isHost||!started)return;api('state',{state:s}).then(r=>{if(r.ok&&s.phase==='resolved'){complete=true;events.close();}}).catch(()=>{});}
 function drain(max=5){return frames.splice(0,max);}
 function readState(tick){if(lastState&&lastState.tick<=tick){const s=lastState;lastState=null;return s;}return null;}
 function leave(){events.close();ended=true;clearTimeout(timeout);fetch('/api/leave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),keepalive:true}).catch(()=>{});}
 return {localId,isHost,ready,enqueue,sendInput,state,drain,readState,leave,get ended(){return ended},get started(){return started}};
}
