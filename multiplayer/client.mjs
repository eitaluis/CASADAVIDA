// Ordered simulation transport. Cloudflare live arenas use one reliable duplex
// WebSocket; the original Node host remains compatible with SSE + POST.
export function createMultiplayerClient(meta,{onEnd=()=>{}}={}){
 const saved=JSON.parse(sessionStorage.getItem('casadavida.multiplayer.session')||'null');
 if(!saved||saved.id!==meta.localId||saved.room!==meta.room)throw Error('Abra o duelo pelo convite multiplayer.');
 const localId=saved.id,isHost=localId==='player',token=saved.token,duplex=saved.transport==='websocket';
 let started=false,ended=false,complete=false,lastTick=0,seq=0,lastSent=0,inFlight=false,stateFlight=false,queued=[],frames=[],lastState=null,resolveStart,rejectStart;
 const startPromise=new Promise((ok,no)=>{resolveStart=ok;rejectStart=no;});
 const endpoint=new URL(duplex?'/api/socket':'/api/events',location.href);endpoint.searchParams.set('token',token);if(duplex)endpoint.protocol=endpoint.protocol==='https:'?'wss:':'ws:';
 const events=duplex?new WebSocket(endpoint):new EventSource(endpoint);
 let resolveOpen;const openPromise=new Promise(ok=>resolveOpen=ok);let errors=0;
 function close(){try{events.close();}catch{}}
 function end(msg){if(ended||complete)return;ended=true;close();clearTimeout(timeout);rejectStart(Error(msg));onEnd(msg);}
 function receive(type,data){
  if(ended)return;
  if(type==='start'){started=true;resolveStart();}
  if(type==='tick'){const tick=data;if(!Number.isInteger(tick.tick)||tick.tick!==lastTick+1){end('A conexão perdeu a sincronização. Crie outra sala.');return;}lastTick=tick.tick;frames.push(tick);if(frames.length>140)end('A conexão ficou lenta demais. Crie outra sala.');}
  if(type==='state'){if(!lastState||data.tick>=lastState.tick||data.phase==='resolved')lastState=data;if(data.phase==='resolved'){complete=true;close();}}
  if(type==='complete'){complete=true;close();}
  if(type==='end')end(data.reason);
 }
 if(duplex){
  events.onmessage=e=>{try{const msg=JSON.parse(e.data);receive(msg.type,msg.data);}catch{}};
  events.onclose=()=>{resolveOpen();if(!complete&&!ended)end('Conexão com a sala perdida.');};
  events.onerror=()=>{resolveOpen();if(!complete&&!ended)end('Conexão com a sala perdida.');};
 }else{
  for(const type of ['start','tick','state','end'])events.addEventListener(type,e=>receive(type,JSON.parse(e.data)));
  events.onerror=()=>{if(!complete&&++errors>=2)end('Conexão com a sala perdida.');};
 }
 events.onopen=()=>{errors=0;resolveOpen();};
 async function api(path,data){const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,...data})});if(!r.ok)throw Error('Servidor de duelos indisponível');return r.json();}
 function send(type,data){if(events.readyState!==WebSocket.OPEN||events.bufferedAmount>131072)return false;events.send(JSON.stringify({type,...data}));return true;}
 const timeout=setTimeout(()=>end('Os outros jogadores não terminaram de carregar a arena.'),120000);
 async function ready(){if(duplex){await openPromise;if(!send('ready',{}))throw Error('Conexão com a sala indisponível.');}else await api('ready',{});await startPromise;clearTimeout(timeout);}
 function enqueue(name,value,target){if(ended||complete||!started)return false;if(queued.length>=16)return false;queued.push({name,value,target});return true;}
 function sendInput(move,force=false){if(ended||complete||!started||inFlight)return;const now=performance.now();if(!force&&now-lastSent<45&&!queued.length)return;if(duplex&&(events.readyState!==WebSocket.OPEN||events.bufferedAmount>131072))return;lastSent=now;const commands=queued.splice(0,8),payload={seq:++seq,move,commands};if(duplex){send('input',payload);return;}inFlight=true;api('input',payload).catch(()=>{if(!complete)end('Falha ao enviar controles do duelo.');}).finally(()=>inFlight=false);}
 function state(s){if(ended||complete||!isHost||!started)return;if(duplex){send('state',{state:s});return;}if(stateFlight)return;stateFlight=true;api('state',{state:s}).then(r=>{if(r.ok&&s.phase==='resolved'){complete=true;close();}}).catch(()=>{}).finally(()=>stateFlight=false);}
 function drain(max=5){return frames.splice(0,max);}
 function readState(tick){if(lastState&&lastState.tick<=tick){const s=lastState;lastState=null;return s;}return null;}
 function leave(){if(duplex&&!complete)send('leave',{});ended=true;close();clearTimeout(timeout);if(!duplex)fetch('/api/leave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),keepalive:true}).catch(()=>{});}
 return {localId,isHost,ready,enqueue,sendInput,state,drain,readState,leave,get ended(){return ended},get started(){return started}};
}
