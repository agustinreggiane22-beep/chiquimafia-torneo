(function(){
 'use strict';
 const $=selector=>document.querySelector(selector),dialog=$('#liveScoreDialog');
 if(!dialog)return;
 const PREFIX='chiquimafia_live_score_v1:',esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
 let matches=[],current=null,draft=null,wakeLock=null,assistEvent=null,joining=false,ownsFullscreen=false,helperMode=false;
 const shared=window.ChiquiSharedScore;
 const adminAuthorized=()=>!$('#adminPanel').hidden&&Boolean(sessionStorage.getItem('chiqui_admin_pin'));
 const authorized=()=>adminAuthorized()||helperMode||Boolean(shared?.active());
 const key=match=>PREFIX+match.number+':'+String(match.date||'sin-fecha').slice(0,10);
 const score=value=>value.events.reduce((total,event)=>(total[event.team]++,total),{white:0,black:0});
 const message=(text,error=false)=>{const node=$('#liveScoreMessage');node.textContent=text;node.classList.toggle('error',error)};
 const event=(team,player='')=>({id:crypto.randomUUID?.()||Date.now()+'-'+Math.random(),team,player,assist:null,assistDecision:'pending',at:new Date().toISOString()});
 function fresh(match){
  const participantCorrectionId=window.ChiquiGoals?.savedParticipantCorrection?.(match.number)||null;
  const events=[];
  if(match.played){const ledger=window.ChiquiGoals?.savedGoalEvents?.(match.number);if(ledger){events.push(...ledger);return{version:1,participantCorrectionId,number:match.number,date:match.date,white:[...match.white],black:[...match.black],events,published:true,updatedAt:new Date().toISOString()}}const official=window.ChiquiGoals?.savedScorers?.(match.number);if(official&&['white','black'].every(team=>official.filter(x=>x.team===team).reduce((sum,x)=>sum+Number(x.goals||0),0)===Number(match[team+'Goals']||0))){official.forEach(x=>{for(let i=0;i<x.goals;i++)events.push(event(x.team,x.player))})}else for(const team of ['white','black'])for(let i=0;i<Number(match[team+'Goals']||0);i++)events.push(event(team));}
  return{version:1,participantCorrectionId,number:match.number,date:match.date,white:[...match.white],black:[...match.black],events,published:Boolean(match.played),updatedAt:new Date().toISOString()};
 }
 function read(match){
  const raw=localStorage.getItem(key(match));if(!raw)return null;
  const saved=JSON.parse(raw);
  if(saved.version!==1||Number(saved.number)!==match.number||!Array.isArray(saved.white)||!Array.isArray(saved.black)||!Array.isArray(saved.events)||!saved.white.every(p=>typeof p==='string')||!saved.black.every(p=>typeof p==='string')||!saved.events.every(e=>e&&['white','black'].includes(e.team)&&typeof e.player==='string'))throw new Error('Las anotaciones guardadas no se pudieron leer. Podés reiniciarlas desde “Opciones del partido”.');
  const correction=window.ChiquiGoals?.savedParticipantCorrection?.(match.number);
  if(match.played&&saved.published&&correction&&saved.participantCorrectionId!==correction){const official=fresh(match);localStorage.setItem(key(match),JSON.stringify(official));return official}
  if(!match.played&&(JSON.stringify(saved.white)!==JSON.stringify(match.white)||JSON.stringify(saved.black)!==JSON.stringify(match.black))){for(const event of saved.events){if(event.player&&!match[event.team].includes(event.player)||event.assist&&!match[event.team].includes(event.assist))throw new Error('Hay goles o asistencias de un jugador que cambió. Revisá su autoría antes de modificar los participantes.')}saved.white=[...match.white];saved.black=[...match.black];localStorage.setItem(key(match),JSON.stringify(saved))}
  return saved;
 }
 function save(next){next.updatedAt=new Date().toISOString();localStorage.setItem(key(current),JSON.stringify(next));draft=next;}
 function errorText(error){return error instanceof SyntaxError?'Las anotaciones guardadas no se pudieron leer. Podés reiniciarlas desde “Opciones del partido”.':error.message?.startsWith('Las anotaciones')?error.message:'No se pudo guardar en este celular. El gol no se agregó. Revisá que el navegador permita guardar datos e intentá de nuevo.';}
 function render(){
  const available=Boolean(draft),totals=available?score(draft):{white:0,black:0};
  $('#liveWhiteScore').textContent=totals.white;$('#liveBlackScore').textContent=totals.black;
  $('#liveUndo').disabled=!available||!draft.events.length||draft.published;
  $('#liveReview').hidden=!adminAuthorized();$('#liveReview').disabled=!available;$('#liveReopen').hidden=!draft?.published||Boolean(shared?.active());
  $('#liveReset').hidden=Boolean(shared?.active());$('#liveMatchSelect').disabled=Boolean(shared?.active())&&!adminAuthorized();
  $('#exportLocalScore').hidden=!available;
  $('#shareLiveScore').hidden=!adminAuthorized()||draft?.published||Boolean(shared?.active())||!ChiquiGoals.supportsSharedLive?.();
  $('#liveScoreSaveStatus').textContent=available?(draft.published?'Resultado publicado · anotaciones guardadas':(navigator.onLine?'':'Sin conexión · ')+'Guardado en este celular'):'Sin anotaciones disponibles';
  for(const team of ['white','black']){
   const list=available?draft[team]:[],counts=available?draft.events.filter(e=>e.team===team).reduce((map,e)=>(map[e.player]=(map[e.player]||0)+1,map),{}):{};
   const playerList=$('#live'+(team==='white'?'White':'Black')+'Players'),scroll=playerList.scrollTop;
   playerList.innerHTML=list.map((player,index)=>`<button type="button" class="live-player" data-team="${team}" data-index="${index}"${draft.published?' disabled':''}><span>${esc(player)}</span><b>${counts[player]||0}</b><i aria-hidden="true">+1</i></button>`).join('')+(available?`<button type="button" class="live-unknown" data-team="${team}" data-unknown="true"${draft.published?' disabled':''}>Gol sin identificar <b>${counts['']||0}</b></button>`:'');
   playerList.scrollTop=scroll;
  }
  if(shared?.active())shared.updateStatus();
  const last=draft?.events.at(-1);$('#liveLastGoal').textContent=last?`Último gol: ${last.player||'sin identificar'} · ${last.team==='white'?'Claro':'Oscuro'}${last.assist?' · Pase: '+last.assist:''}`:'Tocá al jugador que hizo el gol.';
  $('#liveGoalHistory').innerHTML=draft?.events.length?[...draft.events].reverse().map((e,i)=>`<li><span>${draft.events.length-i}. ${esc(e.player||'Sin identificar')} · ${e.team==='white'?'Claro':'Oscuro'}${ChiquiGoals.supportsAssists()?`<small>Pase: ${esc(e.assist||(e.assistDecision==='none'?'Sin asistencia registrada':'No identificada'))}</small>`:''}</span>${e.player&&!draft.published&&(ChiquiGoals.supportsAssists())?`<button type="button" data-assist-event="${esc(e.id)}">${e.assist||e.assistDecision==='none'?'Editar pase':'Agregar pase'}</button>`:''}${!draft.published&&ChiquiGoals.supportsVoting()?`<select class="live-goal-assignment" data-assign-event="${esc(e.id)}" aria-label="${e.player?'Corregir goleador del':'Asignar jugador al'} gol ${draft.events.length-i}"><option value="">${e.player?'Cambiar goleador':'Asignar goleador'}</option>${draft[e.team].map((p,index)=>`<option value="${index}"${p===e.player?' selected':''}>${esc(p)}</option>`).join('')}</select>`:''}${!draft.published?`<button type="button" class="live-remove-goal" data-remove-event="${esc(e.id)}" aria-label="Eliminar gol ${draft.events.length-i} de ${esc(e.player||'sin identificar')}">Eliminar gol</button>`:''}</li>`).join(''):'<li>Todavía no se anotaron goles.</li>';
 }
 function loadSelected(){
  assistEvent=null;$('#liveAssistPanel').hidden=true;
  current=matches.find(m=>String(m.number)===$('#liveMatchSelect').value);draft=null;
  if(!current){render();return}
  if(shared?.active()){
   if(shared.snapshot().matchNumber===current.number&&!(shared.closed()&&current.played&&adminAuthorized())){applySharedSnapshot(shared.snapshot());shared.sync();return}
   shared.detach();
  }
  if(!shared?.active())shared?.detach();
  if(!current.played&&shared?.restore(current))return;
  try{
   draft=read(current);if(!draft)save(fresh(current));
   const changed=JSON.stringify(draft.white)!==JSON.stringify(current.white)||JSON.stringify(draft.black)!==JSON.stringify(current.black);
   const totals=score(draft),officialChanged=current.played&&(totals.white!==Number(current.whiteGoals)||totals.black!==Number(current.blackGoals));
   message(changed?'Los equipos cambiaron. Se conservan los jugadores y goles de tus anotaciones; para usar los equipos nuevos, reiniciá desde “Opciones del partido”.':officialChanged?'El resultado oficial es distinto de estas anotaciones. Se conserva tu registro local; revisalo antes de volver a publicar.':current.played&&!draft.published?'Este partido ya tiene un resultado oficial. Revisá tus anotaciones antes de volver a publicarlo.':'');
  }catch(error){message(errorText(error),true)}
  render();
 }
 function setMatches(items){
  const previous=$('#liveMatchSelect').value;
  matches=items.filter(m=>Number.isInteger(Number(m.number))&&Number(m.number)>0&&m.white?.length&&m.black?.length).map(m=>({...m,number:Number(m.number),white:[...m.white],black:[...m.black]})).sort((a,b)=>a.number-b.number);
  $('#liveMatchSelect').innerHTML=matches.map(m=>`<option value="${m.number}">Fecha ${m.number}${m.played?' · Resultado publicado':' · A disputar'}</option>`).join('');
  const fallback=matches.find(m=>!m.played)||matches.at(-1);
  $('#liveMatchSelect').value=matches.some(m=>String(m.number)===previous)?previous:String(fallback?.number||'');
  $('#openLiveScore').disabled=!matches.length;$('#liveScoreAvailability').hidden=Boolean(matches.length);
  if(dialog.open)loadSelected();
  const joinToken=new URLSearchParams(location.search).get('anotar');
  if(joinToken&&!shared.active()&&!joining)joinFromLink(joinToken);
 }
 async function keepAwake(){
  if(!dialog.open||document.visibilityState!=='visible'||!navigator.wakeLock?.request||wakeLock)return;
  try{const lock=await navigator.wakeLock.request('screen');if(!dialog.open){await lock.release();return}wakeLock=lock;lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null})}catch{}
 }
 function updateFullscreen(){const button=$('#liveFullscreen');button.hidden=!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=='function';const label=document.fullscreenElement?'Salir de pantalla completa':'Usar pantalla completa';button.setAttribute('aria-label',label);button.title=label;if(!document.fullscreenElement)ownsFullscreen=false}
 async function toggleFullscreen(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();ownsFullscreen=true}}catch{message('El navegador no permite ocultar sus barras. El anotador sigue ocupando todo el espacio disponible.',true)}
  updateFullscreen();
 }
 $('#liveFullscreen').addEventListener('click',toggleFullscreen);
 document.addEventListener('fullscreenchange',updateFullscreen);
 function joinFromLink(value){if(joining)return;joining=true;$('#sharedReentry').hidden=false;$('#reopenSharedScore').textContent='Abriendo partido…';$('#sharedJoinError').textContent='Consultando las anotaciones del enlace…';shared.join(value).then(joined=>{if(!joined){$('#sharedJoinError').textContent='No se abrió el compartido. Tus anotaciones locales se conservaron.';return}$('#sharedJoinError').textContent='';open()}).catch(error=>{$('#sharedJoinError').textContent=error.message+' No se abrió un marcador vacío.'}).finally(()=>{joining=false;$('#reopenSharedScore').textContent=shared.active()?'Abrir marcador':'Reintentar conexión'})}
 function open(){const linkToken=new URLSearchParams(location.search).get('anotar');if(linkToken&&!shared?.active()){joinFromLink(linkToken);return}if(!authorized()||!matches.length)return;loadSelected();if(!dialog.open)dialog.showModal();document.body.classList.add('live-score-open');updateFullscreen();keepAwake();}
 function close(){if(dialog.open)dialog.close();}
 function chooseAssist(id){
  if(!authorized()||!draft||draft.published||!ChiquiGoals.supportsAssists())return;
  const goal=draft.events.find(e=>e.id===id);if(!goal?.player)return;assistEvent=id;
  $('#liveAssistTitle').textContent='Gol de '+goal.player+' · ¿Quién dio el pase?';
  $('#liveAssistChoices').innerHTML=draft[goal.team].filter(p=>ChiquiSheets.key(p)!==ChiquiSheets.key(goal.player)).map((p,index)=>`<button type="button" data-assist-index="${index}" aria-pressed="${p===goal.assist}">${esc(p)}</button>`).join('');
  $('#liveAssistPanel').hidden=false;$('#liveAssistPanel').scrollIntoView({block:'nearest'});
 }
 function assignAssist(player,decision='none'){
  if(!authorized()||!draft||draft.published||!assistEvent)return;
  try{const latest=read(current)||draft,goal=latest.events.find(e=>e.id===assistEvent);if(!goal||latest.published)return;
   if(player&&(!latest[goal.team].includes(player)||ChiquiSheets.key(player)===ChiquiSheets.key(goal.player)))throw new Error('Pase inválido');
   if(shared?.active())shared.enqueue({type:'assist',eventId:goal.id,expectedRevision:goal.revision,player:player||null});
   else save({...latest,events:latest.events.map(e=>e.id===goal.id?{...e,assist:player||null,assistDecision:player?'assigned':decision}:e)});
   assistEvent=null;$('#liveAssistPanel').hidden=true;render();message(player?'Pase de '+player+' guardado.':decision==='pending'?'Gol guardado sin asignar asistencia. Podés publicarlo así o completar el pase después.':'Gol guardado sin asistencia.');
  }catch(error){message(errorText(error),true)}
 }
 function add(team,player){
  if(!authorized()||!draft||draft.published)return;
  try{const latest=read(current)||draft;if(latest.published){draft=latest;render();return}if(player&&!latest[team].includes(player))throw new Error('Jugador inválido');const goal=event(team,player);if(shared?.active())shared.enqueue({type:'add',event:goal});else save({...latest,events:[...latest.events,goal]});message('Gol guardado.');render();chooseAssist(goal.id)}catch(error){message(errorText(error),true)}
 }
 function undo(){
  if(!authorized()||!draft||draft.published)return;
  try{const latest=read(current)||draft;if(!latest.events.length||latest.published)return;if(shared?.active()){const goal=latest.events.at(-1);shared.enqueue({type:'remove',eventId:goal.id,expectedRevision:goal.revision})}else save({...latest,events:latest.events.slice(0,-1)});assistEvent=null;$('#liveAssistPanel').hidden=true;message('Último gol y su pase deshechos.');render()}catch(error){message(errorText(error),true)}
 }
 function renderReview(saved){
  const totals=score(saved),goals=saved.events.reduce((map,e)=>{const id=e.team+'\u0000'+e.player;const row=map.get(id)||{team:e.team,player:e.player,count:0};row.count++;map.set(id,row);return map},new Map());
  $('#liveScoreReview').hidden=false;$('#liveScoreReview p').textContent=ChiquiGoals.supportsVoting()?'Al publicar se actualizan los goles'+(ChiquiGoals.supportsAssists()?' y las asistencias. Los máximos goleadores y asistidores reciben cada uno un premio total de 0,5, dividido si hay empate. Los pases pendientes no cuentan.':'. El goleador recibe 0,5, dividido si hay empate.')+' Los jugadores solo votan al MVP.':'Estas anotaciones se guardan en este celular. Los goles de las estadísticas y los votos MVP se revisan en las declaraciones del partido.';
  if(shared?.active())$('#liveScoreReview p').textContent+=' Antes de publicar, confirmá con la otra persona que también terminó de sincronizar sus anotaciones.';
  $('#liveScoreReviewTitle').textContent=`Anotaciones de la fecha ${saved.number} · Claro ${totals.white}–${totals.black} Oscuro`;
  $('#liveScoreReviewPlayers').innerHTML=[...goals.values()].map(row=>`<li><span>${esc(row.player||'Sin identificar')} · ${row.team==='white'?'Claro':'Oscuro'}</span><b>${row.count}</b></li>`).join('')||'<li>Sin goles anotados.</li>';
 }
 async function review(){
  if(!adminAuthorized()||!draft)return;
  if(shared?.active()){await shared.sync();if(!shared.canPublish()){message('Esperá a que se sincronicen todos los cambios de ambos celulares antes de publicar. Revisá también que la otra persona no tenga anotaciones pendientes sin conexión.',true);return}}
  if(ChiquiGoals.supportsVoting()&&draft.events.some(e=>!e.player)){message('Hay goles sin identificar. Abrí “Opciones del partido” y asigná el goleador a cada gol antes de publicar.',true);$('#liveGoalHistory').closest('details').open=true;$('#liveGoalHistory').scrollIntoView({block:'nearest'});return}
  const totals=score(draft);
  $('#resultMatch').value=draft.number;$('#resultWhite').value=totals.white;$('#resultBlack').value=totals.black;
  renderReview(draft);close();
  $('#resultMessage').className='form-message';$('#resultMessage').textContent='Marcador cargado desde tus anotaciones. Revisalo y tocá “Publicar resultado” para confirmarlo.';
  $('#resultForm').scrollIntoView({behavior:'smooth',block:'center'});$('#resultWhite').focus({preventScroll:true});
 }
 function restart(){
  if(shared?.active()){message('El partido está compartido. Corregí los goles con Deshacer; no se reinician las anotaciones de la otra persona.',true);return}
  if(!authorized()||!current||!confirm('¿Borrar las anotaciones de este partido en este celular y empezar de cero? El resultado oficial no se modifica.'))return;
  try{save({...fresh({...current,played:false}),published:false});assistEvent=null;$('#liveAssistPanel').hidden=true;message('Anotaciones reiniciadas.');render()}catch(error){message(errorText(error),true)}
 }
 function reopen(){
  if(!authorized()||!draft||!confirm('¿Volver a editar estas anotaciones? Después deberás revisar y publicar el resultado para cambiar el marcador oficial.'))return;
  try{save({...draft,published:false});message('Podés volver a anotar o deshacer goles.');render()}catch(error){message(errorText(error),true)}
 }
 function noteOfficialResult(match){
  const found=matches.find(m=>Number(m.number)===Number(match.matchNumber));if(!found)return;
  try{const saved=read(found);if(!saved)return;const totals=score(saved);if(totals.white!==Number(match.whiteGoals)||totals.black!==Number(match.blackGoals))return;const next={...saved,published:true,updatedAt:new Date().toISOString()};localStorage.setItem(key(found),JSON.stringify(next));if(current&&key(found)===key(current)){draft=next;render()}renderReview(next)}catch{}
 }
 $('#openLiveScore').addEventListener('click',open);$('#closeLiveScore').addEventListener('click',close);
 $('#liveMatchSelect').addEventListener('change',loadSelected);$('#liveUndo').addEventListener('click',undo);$('#liveReview').addEventListener('click',review);$('#liveReset').addEventListener('click',restart);$('#liveReopen').addEventListener('click',reopen);
 $('#livePlayers').addEventListener('click',e=>{const button=e.target.closest('button[data-team]');if(!button||button.disabled||!draft)return;const team=button.dataset.team,player=button.dataset.unknown?'':draft[team][Number(button.dataset.index)];if(typeof player==='string')add(team,player)});
 dialog.addEventListener('close',()=>{if(ownsFullscreen&&document.fullscreenElement){ownsFullscreen=false;document.exitFullscreen().catch(()=>{})}document.body.classList.remove('live-score-open');const lock=wakeLock;wakeLock=null;lock?.release().catch(()=>{})});
 document.addEventListener('visibilitychange',keepAwake);
 window.addEventListener('storage',e=>{if(dialog.open&&current&&e.key===key(current))loadSelected()});
 new MutationObserver(()=>{if(!authorized())close();else if(dialog.open)render()}).observe($('#adminPanel'),{attributes:true,attributeFilter:['hidden']});
 function scorersForResult(match,whiteGoals,blackGoals){
  const saved=read(match);if(!saved)return null;
  if(saved.events.some(e=>!e.player))throw new Error('Hay goles sin identificar. Asigná cada goleador desde Opciones del partido.');
  const totals=score(saved);if(totals.white!==whiteGoals||totals.black!==blackGoals)throw new Error('El resultado no coincide con tus anotaciones. Corregí los goles desde el marcador en vivo y volvé a revisar.');
  const rows=new Map();saved.events.forEach(e=>{const id=e.team+'\u0000'+ChiquiSheets.key(e.player),row=rows.get(id)||{player:e.player,team:e.team,goals:0};row.goals++;rows.set(id,row)});return [...rows.values()];
 }
 $('#liveGoalHistory').addEventListener('change',e=>{const select=e.target.closest('select[data-assign-event]');if(!select||!authorized()||!draft||draft.published||select.value==='')return;try{const latest=read(current)||draft,goal=latest.events.find(x=>x.id===select.dataset.assignEvent);if(!goal||latest.published)return;const player=latest[goal.team][Number(select.value)];if(!player)return;if(shared?.active())shared.enqueue({type:'assign',eventId:goal.id,expectedRevision:goal.revision,player});else save({...latest,events:latest.events.map(x=>x.id===goal.id?{...x,player,assist:x.assist===player?null:x.assist,assistDecision:x.assist===player?'pending':x.assistDecision}:x)});assistEvent=null;$('#liveAssistPanel').hidden=true;message('Goleador asignado y guardado.');render()}catch(error){message(errorText(error),true)}});
 function goalEventsForResult(match,whiteGoals,blackGoals){
  if(!ChiquiGoals.supportsAssists())return null;
  scorersForResult(match,whiteGoals,blackGoals);const saved=read(match);return saved?JSON.parse(JSON.stringify(saved.events)):null;
 }
 $('#liveAssistChoices').addEventListener('click',e=>{const button=e.target.closest('[data-assist-index]'),goal=draft?.events.find(x=>x.id===assistEvent);if(!button||!goal)return;const candidates=draft[goal.team].filter(p=>ChiquiSheets.key(p)!==ChiquiSheets.key(goal.player));assignAssist(candidates[Number(button.dataset.assistIndex)])});
 $('#liveSoloGoal').addEventListener('click',()=>assignAssist(null));
 $('#liveAssistLater').addEventListener('click',()=>assignAssist(null,'pending'));
 $('#liveAssistCancel').addEventListener('click',()=>{assistEvent=null;$('#liveAssistPanel').hidden=true;message('El gol sigue guardado. La asistencia no se modificó.')});
 $('#liveGoalHistory').addEventListener('click',e=>{
  const remove=e.target.closest('[data-remove-event]');if(remove){
   if(!authorized()||!draft||draft.published)return;
   try{const latest=read(current)||draft,goal=latest.events.find(item=>item.id===remove.dataset.removeEvent);if(!goal||latest.published)return;
    if(!confirm('¿Eliminar este gol de '+(goal.player||'sin identificar')+' y su asistencia?'))return;
    if(shared?.active())shared.enqueue({type:'remove',eventId:goal.id,expectedRevision:goal.revision});else save({...latest,events:latest.events.filter(item=>item.id!==goal.id)});
    if(assistEvent===goal.id){assistEvent=null;$('#liveAssistPanel').hidden=true}render();message('Gol y asistencia eliminados de las anotaciones.');
   }catch(error){message(errorText(error),true)}return;
  }
  const button=e.target.closest('[data-assist-event]');if(button)chooseAssist(button.dataset.assistEvent);
 });
 window.addEventListener('online',render);window.addEventListener('offline',render);
 function applySharedSnapshot(snapshot){
  current=matches.find(m=>m.number===snapshot.matchNumber)||{number:snapshot.matchNumber,date:snapshot.date,white:snapshot.white,black:snapshot.black,played:false};
  if(!matches.some(m=>m.number===snapshot.matchNumber))matches.push(current);
  if(![...$('#liveMatchSelect').options].some(o=>o.value===String(snapshot.matchNumber))){const option=document.createElement('option');option.value=String(snapshot.matchNumber);option.textContent='Fecha '+snapshot.matchNumber+' · Compartida';$('#liveMatchSelect').appendChild(option)}
  $('#liveMatchSelect').value=String(snapshot.matchNumber);
  save({version:1,sharedSessionId:snapshot.id,number:current.number,date:current.date,white:[...snapshot.white],black:[...snapshot.black],events:snapshot.events,published:snapshot.closed});
  if(snapshot.closed){assistEvent=null;$('#liveAssistPanel').hidden=true}
  render();
 }
 shared?.init({localDraft:snapshot=>{const match=matches.find(m=>m.number===snapshot.matchNumber)||{number:snapshot.matchNumber,date:snapshot.date,white:snapshot.white,black:snapshot.black};return read(match)},snapshot:applySharedSnapshot,status:text=>{$('#liveScoreSaveStatus').textContent=text},error:text=>message(text,true)});
 $('#shareLiveScore').addEventListener('click',async()=>{
  if(!adminAuthorized()||!current||!draft)return;
  const button=$('#shareLiveScore');button.disabled=true;
  try{const created=await shared.create(current,draft);if(!created){message('No se cambió el marcador. Las anotaciones de este dispositivo siguen guardadas.');return}message('Compartí el enlace solo con quien te ayudará. Ambos pueden anotar: coordinen quién registra cada gol. Antes de publicar, los dos deben terminar de sincronizar.')}catch(error){message(error.message,true)}finally{button.disabled=false}
 });
 $('#reopenSharedScore').addEventListener('click',open);
 $('#openHelperScore').addEventListener('click',event=>{event.preventDefault();if(!matches.length){alert('Todavía no hay equipos cargados para anotar.');return}if(shared.active()&&shared.pendingCount()){alert('Primero sincronizá las anotaciones pendientes del partido compartido.');return}shared.detach();const localUrl=new URL(location.href);localUrl.searchParams.delete('anotar');history.replaceState(null,'',localUrl);const more=$('#appMoreDialog');if(more.open)more.close();helperMode=true;const next=matches.find(m=>!m.played);if(next)$('#liveMatchSelect').value=String(next.number);open();message('Modo ayudante: las anotaciones quedan en este dispositivo. Al terminar, tocá Enviar anotaciones y mandá el archivo al organizador. No podés publicar resultados sin su PIN.')});
 $('#exportLocalScore').addEventListener('click',async()=>{if(!authorized()||!draft)return;try{const payload=ChiquiScoreHandoff.pack(draft,ChiquiTournamentExtras.iso(draft.date)),file=new File([JSON.stringify(payload,null,2)],'anotaciones-fecha-'+draft.number+'.json',{type:'application/json'});if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Anotaciones de la fecha '+draft.number});message('Archivo compartido. El organizador debe cargarlo en Recibir anotaciones y revisar antes de publicar.')}else{const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Archivo descargado. Mandalo por WhatsApp o correo como archivo al organizador. Él lo carga desde Administración → Recibir anotaciones de otro celular.')}}catch(error){if(error.name!=='AbortError')message(error.message,true)}});
 $('#receiveScoreFile').addEventListener('click',()=>{if(adminAuthorized())$('#scoreFileInput').click()});
 let incomingFile=null,incomingMatch=null;
 $('#scoreFileInput').addEventListener('change',async event=>{const input=event.target,file=input.files[0],status=$('#scoreFileMessage');if(!file||!adminAuthorized())return;try{if(file.size>200000)throw Error('El archivo es demasiado grande. Pedile al ayudante el archivo de anotaciones .json.');const value=ChiquiScoreHandoff.unpack(await file.text()),match=matches.find(m=>m.number===value.number);if(!match)throw Error('Primero cargá los equipos de esa fecha en la web.');if(match.played)throw Error('Este partido ya tiene resultado publicado. Revisá sus anotaciones oficiales antes de corregirlo.');incomingFile=ChiquiScoreHandoff.validate(value,{...match,date:ChiquiTournamentExtras.iso(match.date)});incomingMatch=match;const old=read(match),totals=score(incomingFile),oldTotals=old?score(old):{white:0,black:0};$('#scoreFileReviewSummary').textContent='Fecha '+match.number+' · '+incomingFile.date+' · Archivo: Claro '+totals.white+'–'+totals.black+' Oscuro ('+incomingFile.events.length+' goles). En este dispositivo: '+oldTotals.white+'–'+oldTotals.black+'.';$('#scoreFileReviewGoals').innerHTML=incomingFile.events.map(e=>'<li>'+esc((e.team==='white'?'Claro':'Oscuro')+' · '+(e.player||'Goleador pendiente')+(e.assist?' · Pase: '+e.assist:''))+'</li>').join('')||'<li>Sin goles</li>';$('#scoreFileConfirm').checked=false;$('#scoreFileAccept').disabled=true;status.textContent='';$('#scoreFileReviewDialog').showModal()}catch(error){status.textContent=error.message;status.className='form-message error'}finally{input.value=''}});
 $('#scoreFileConfirm').onchange=()=>$('#scoreFileAccept').disabled=!$('#scoreFileConfirm').checked;
 $('#scoreFileCancel').onclick=()=>$('#scoreFileReviewDialog').close();
 $('#scoreFileAccept').onclick=async()=>{if(!adminAuthorized()||!incomingFile||!incomingMatch||!$('#scoreFileConfirm').checked)return;const button=$('#scoreFileAccept');button.disabled=true;try{const match=incomingMatch,value=incomingFile,old=read(match);if(old)localStorage.setItem(PREFIX+'copia-recibida:'+match.number+':'+Date.now(),JSON.stringify(old));$('#scoreFileReviewDialog').close();if(!shared.active())shared.restore(match);if(shared.active()&&Number(shared.snapshot().matchNumber)===match.number){if(!await shared.importDraft(value))return}else{shared.detach();const localUrl=new URL(location.href);localUrl.searchParams.delete('anotar');history.replaceState(null,'',localUrl);current=match;$('#liveMatchSelect').value=String(match.number);save({...value,date:match.date,published:false})}open();message('Anotaciones recibidas. Revisá el marcador y los goleadores; después tocá Revisar y publicar. Todavía no se publicó el resultado.')}catch(error){$('#scoreFileMessage').textContent=error.message;$('#scoreFileMessage').className='form-message error'}finally{button.disabled=false}};

 window.ChiquiLiveScore={goalEventsForResult,scorersForResult,setMatches,noteOfficialResult};
})();
