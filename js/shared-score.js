(function(){
 'use strict';
 const $=s=>document.querySelector(s),PREFIX='chiquimafia_shared_score_v1:',esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let session=null,token='',pending=[],rejection='',callbacks={},busy=false,lastEvents='',generation=0,syncPromise=null,lastSynced=false,connectionError=false,reviewing=false;
 const id=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),active=()=>Boolean(session&&token),localKey=()=>PREFIX+token;
 const matchKey=match=>PREFIX+'match:'+match.number+':'+String(match.date).slice(0,10),hasAdmin=()=>!$('#adminPanel').hidden&&Boolean(sessionStorage.getItem('chiqui_admin_pin'));
 function cached(value){const raw=localStorage.getItem(PREFIX+value);if(!raw)return null;try{return JSON.parse(raw)}catch{throw Error('No se pudieron leer las anotaciones guardadas de este enlace. No se borró ningún dato.')}}
 function persist(){localStorage.setItem(localKey(),JSON.stringify({session,token,pending}));localStorage.setItem(matchKey({number:session.matchNumber,date:session.date}),token)}
 function optimistic(){
  if(!session)return null;const next=JSON.parse(JSON.stringify(session));if(next.closed)return next;
  for(const op of pending){if(op.type==='add'){if(!next.events.some(e=>e.id===op.event.id))next.events.push({...op.event,revision:0});continue}const index=next.events.findIndex(e=>e.id===op.eventId);if(index<0)continue;const goal=next.events[index];if(op.type==='remove')next.events.splice(index,1);else if(op.type==='assist')Object.assign(goal,{assist:op.player||null,assistDecision:op.player?'assigned':'none',revision:goal.revision+1});else if(op.type==='assign')Object.assign(goal,{player:op.player,assist:goal.assist===op.player?null:goal.assist,assistDecision:goal.assist===op.player?'pending':goal.assistDecision,revision:goal.revision+1})}return next;
 }
 function status(){
  if(!active())return;
  const text=rejection?'Cambio pendiente de revisión':!navigator.onLine?'Sin conexión · '+pending.length+' cambio(s) pendientes':pending.length?'Sincronizando · '+pending.length+' cambio(s) pendientes':busy?'Comprobando cambios…':connectionError||!lastSynced?'Falta comprobar la conexión · anotaciones conservadas':session.closed?'Resultado publicado · anotador cerrado':'Compartido · sincronizado';
  $('#sharedSyncStatus').textContent=text;$('#sharedResolve').hidden=!rejection;$('#sharedResolve').title=rejection;
  // The scoped link can be returned by the helper; it grants no publication rights.
  $('#sharedCopyLink').hidden=false;$('#sharedLink').hidden=false;$('#sharedAdminAccess').hidden=hasAdmin();callbacks.status?.(text);
 }
 function emit(force=false){const snapshot=optimistic(),signature=JSON.stringify([snapshot.events,snapshot.closed,snapshot.white,snapshot.black]);if(force||signature!==lastEvents){lastEvents=signature;callbacks.snapshot?.(snapshot)}status()}
 async function request(action,payload){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);try{const response=await fetch(window.CHIQUI_CONFIG.goalsApiUrl,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,...payload}),signal:controller.signal});if(!response.ok)throw Error('No se pudo conectar. Las anotaciones siguen guardadas en este celular.');const result=await response.json();if(result.ok===false){const error=Error(result.error||'No se pudo guardar el cambio.');error.rejected=true;throw error}if(!result.session||!Array.isArray(result.session.events))throw Error('No se recibió el partido compartido. Conservamos tus anotaciones.');return result}finally{clearTimeout(timer)}
 }
 function activate(sharedToken,remote,imports=[]){
  const saved=cached(sharedToken),old={session,token,pending};token=sharedToken;session=remote;pending=Array.isArray(saved?.pending)?saved.pending:[];
  const additions=imports.filter(e=>!pending.some(op=>op.type==='add'&&op.event.id===e.id));pending.push(...additions.map(event=>({id:id(),type:'add',event})));
  try{persist()}catch(error){({session,token,pending}=old);throw error}
  generation++;busy=false;syncPromise=null;rejection='';lastSynced=false;connectionError=false;$('#sharedSessionBar').hidden=false;$('#sharedLink').value=new URL('?anotar='+encodeURIComponent(token),location.href).href;$('#sharedReentry').hidden=false;emit(true);
 }
 const scores=events=>events.reduce((s,e)=>(s[e.team]++,s),{white:0,black:0}),scoreText=events=>{const s=scores(events);return s.white+'–'+s.black};
 const goalText=e=>(e.team==='white'?'Claro':'Oscuro')+' · '+(e.player||'Goleador pendiente')+(e.assist?' · Pase: '+e.assist:'');
 function backupDraft(draft){const k=PREFIX+'copia-local:'+draft.number+':'+Date.now()+':'+id();localStorage.setItem(k,JSON.stringify(draft));return k}
 async function reviewTransfer(remote,draft){
  const missing=draft.events.filter(e=>!remote.events.some(r=>r.id===e.id));if(!missing.length)return{kind:'remote',events:[]};
  backupDraft(draft);const dialog=$('#sharedTransferDialog');if(reviewing)throw Error('Terminá de revisar las anotaciones antes de abrir otro enlace.');reviewing=true;
  $('#sharedTransferSummary').textContent='Fecha '+remote.matchNumber+' · En este dispositivo: '+scoreText(draft.events)+' ('+draft.events.length+' goles). Compartido: '+scoreText(remote.events)+' ('+remote.events.length+' goles).';
  $('#sharedTransferGoals').innerHTML='<h3>Goles de este dispositivo que no aparecen en el compartido</h3>'+missing.map((e,i)=>`<label><input type="checkbox" data-transfer-goal="${i}"${!remote.events.length&&!remote.closed?' checked':''}${remote.closed?' disabled':''}><span>${esc(goalText(e))}</span></label>`).join('');
  $('#sharedTransferRemoteGoals').innerHTML=remote.events.map(e=>'<li>'+esc(goalText(e))+'</li>').join('')||'<li>No hay goles compartidos.</li>';
  const button=$('#sharedTransferImport'),refresh=()=>{const count=dialog.querySelectorAll('[data-transfer-goal]:checked').length;button.disabled=remote.closed||!count;button.textContent=remote.closed?'El partido ya está publicado':'Enviar '+count+' gol(es) seleccionados al compartido'};refresh();$('#sharedTransferGoals').onchange=refresh;
  $('#sharedTransferDownload').onclick=()=>{const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='anotaciones-fecha-'+draft.number+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  return new Promise(resolve=>{let result={kind:'cancel',events:[]};const finish=value=>{result=value;dialog.close()};button.onclick=()=>finish({kind:'import',events:[...dialog.querySelectorAll('[data-transfer-goal]:checked')].map(input=>missing[Number(input.dataset.transferGoal)])});$('#sharedTransferRemote').onclick=()=>finish({kind:'remote',events:[]});$('#sharedTransferCancel').onclick=()=>finish(result);dialog.addEventListener('close',()=>{reviewing=false;resolve(result)},{once:true});dialog.showModal()});
 }
 async function join(sharedToken){
  const joinRound=generation;const saved=cached(sharedToken);if(saved&&!navigator.onLine){activate(sharedToken,saved.session);return true}
  let result;try{result=await request('getLiveSession',{token:sharedToken})}catch(error){if(!saved)throw error;activate(sharedToken,saved.session);connectionError=true;status();callbacks.error?.('Se recuperaron las anotaciones guardadas. Falta conexión para sincronizar.');return true}
  if(generation!==joinRound)return false;
  const local=callbacks.localDraft?.(result.session);let decision={kind:'remote',events:[]};
  if(local?.events?.length&&!saved&&local.sharedSessionId!==result.session.id)decision=await reviewTransfer(result.session,local);
  if(decision.kind==='cancel'||generation!==joinRound)return false;activate(sharedToken,result.session,decision.events);await sync();return true;
 }
 async function create(match,draft){
  if(!hasAdmin())return false;const createRound=generation;backupDraft(draft);
  const result=await request('createLiveSession',{pin:sessionStorage.getItem('chiqui_admin_pin'),item:{matchNumber:match.number,events:draft.events}}),missing=draft.events.filter(e=>!result.session.events.some(r=>r.id===e.id));
  if(generation!==createRound)return false;
  const decision=missing.length?await reviewTransfer(result.session,draft):{kind:'remote',events:[]};if(decision.kind==='cancel'||generation!==createRound)return false;activate(result.token,result.session,decision.events);await sync();return true;
 }
 async function importDraft(draft){if(!active())throw Error('Abrí primero el anotador compartido.');const choice=await reviewTransfer(optimistic(),draft);if(choice.kind==='cancel')return false;if(choice.kind==='import'){backupDraft(draft);const ops=choice.events.map(event=>({type:'add',event,id:id()})),before=[...pending];pending.push(...ops);try{persist()}catch(error){pending=before;throw error}emit();await sync()}return true}
 function enqueue(operation){if(!active()||session.closed)throw Error('El anotador compartido ya está cerrado.');const op={...operation,id:id()};pending.push(op);try{persist()}catch(error){pending.pop();throw error}emit();sync()}
 function sync(){
  if(busy)return syncPromise||Promise.resolve(false);if(!active()||!navigator.onLine){status();return Promise.resolve(false)}
  const round=generation,scopedToken=token,current=()=>generation===round&&token===scopedToken;busy=true;status();
  syncPromise=(async()=>{try{
   if(rejection){const result=await request('getLiveSession',{token:scopedToken});if(!current())return false;session=result.session;persist();emit();return false}
   while(pending.length){const op=pending[0],result=await request('applyLiveOperation',{token:scopedToken,operation:op});if(!current())return false;session=result.session;pending.shift();persist();emit()}
   const result=await request('getLiveSession',{token:scopedToken});if(!current())return false;session=result.session;lastSynced=true;connectionError=false;persist();emit();return true;
  }catch(error){if(!current())return false;connectionError=true;lastSynced=false;if(error.rejected&&pending.length){rejection=error.message;callbacks.error?.(error.message+' El cambio sigue guardado para revisar.')}else if(error.rejected)callbacks.error?.(error.message);else callbacks.error?.('No se pudo sincronizar. Tus anotaciones siguen guardadas; se reintentará al recuperar conexión.');return false}finally{if(current()){busy=false;syncPromise=null;status()}}})();return syncPromise;
 }
 function canPublish(){return active()&&!pending.length&&!busy&&!rejection&&!session.closed&&navigator.onLine&&lastSynced&&!connectionError}
 function restore(match){if(active())return false;const savedToken=localStorage.getItem(matchKey(match));if(!savedToken)return false;const saved=cached(savedToken);if(!saved)return false;activate(savedToken,saved.session);sync();return true}
 function detach(){generation++;session=null;token='';pending=[];rejection='';lastEvents='';lastSynced=false;connectionError=false;busy=false;syncPromise=null;$('#sharedSessionBar').hidden=true;$('#sharedReentry').hidden=true}
 $('#sharedCopyLink').addEventListener('click',async()=>{
  const button=$('#sharedCopyLink'),field=$('#sharedLink');button.disabled=true;try{const ok=await sync();if(!ok||pending.length||rejection||busy){callbacks.error?.('Todavía hay cambios sin confirmar. Esperá a que diga Compartido · sincronizado antes de enviar el enlace.');return}try{await navigator.clipboard.writeText(field.value);$('#sharedSyncStatus').textContent='Enlace copiado · Fecha '+session.matchNumber+' · '+scoreText(session.events)+' sincronizado'}catch{field.hidden=false;field.focus();field.select();$('#sharedSyncStatus').textContent='Marcador '+scoreText(session.events)+' sincronizado. Seleccioná y copiá el enlace.'}}finally{button.disabled=false}
 });
 $('#sharedSync').addEventListener('click',sync);
 $('#sharedAdminAccess').addEventListener('click',()=>{$('#liveScoreDialog').close();window.ChiquiNavigation?.open('administracion');$('#adminPin').focus()});
 $('#sharedResolve').addEventListener('click',()=>{if(!rejection||!confirm(rejection+' ¿Aceptar la versión compartida para este cambio? Se conservará una copia del cambio rechazado en este celular.'))return;const backup=JSON.parse(localStorage.getItem(localKey()+':rechazados')||'[]');backup.push({operation:pending[0],reason:rejection});localStorage.setItem(localKey()+':rechazados',JSON.stringify(backup));pending.shift();rejection='';persist();emit();sync()});
 window.addEventListener('online',()=>{status();sync()});window.addEventListener('offline',status);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});setInterval(()=>{if(active()&&$('#liveScoreDialog').open&&document.visibilityState==='visible')sync()},4000);
 window.ChiquiSharedScore={active,create,join,importDraft,enqueue,sync,canPublish,restore,detach,updateStatus:status,snapshot:optimistic,pendingCount:()=>pending.length,closed:()=>Boolean(session?.closed),init:handlers=>{callbacks=handlers}};
})();
