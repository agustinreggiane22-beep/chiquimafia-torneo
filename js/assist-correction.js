/* Reassign existing passes only; never fabricate a scorer ledger. */
(function(root){'use strict';
const key=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,''),list=v=>Array.isArray(v)?v:JSON.parse(v||'[]');
function context(state,number){
 if(!state||state.ok===false)throw Error('No se pudo leer el partido de la planilla.');
 const lineup=state.lineups?.find(r=>Number(r.matchNumber)===Number(number)),result=state.results?.find(r=>Number(r.matchNumber)===Number(number)&&String(r.played)!=='false'),record=state.matchRecords?.find(r=>Number(r.matchNumber)===Number(number));
 if(!lineup||!result||!record||!Array.isArray(record.goalEvents)||!Array.isArray(record.scorers))throw Error('Este partido no tiene el detalle de goles necesario. Revisalo desde el marcador.');
 if(state.deletedDates?.some(r=>Number(r.matchNumber)===Number(number)))throw Error('Esta fecha está eliminada.');
 return {lineup:{...lineup,white:list(lineup.white),black:list(lineup.black)},result,record};
}
function prepare(state,number,from,to,count){
 const c=context(state,number),events=c.record.goalEvents,affected=events.filter(e=>key(e.assist)===key(from));
 if(!key(from)||!key(to)||key(from)===key(to))throw Error('Elegí dos jugadores distintos.');
 if(!Number.isInteger(count)||count<1||affected.length!==count)throw Error(`Hay ${affected.length} asistencias de ${from}; la cantidad debe coincidir antes de guardar.`);
 const replacements=new Map();
 for(const event of affected){const target=c.lineup[event.team]?.find(p=>key(p)===key(to));if(!target||!c.lineup[event.team].some(p=>key(p)===key(from)))throw Error('Las asistencias solo se pueden pasar a un compañero del mismo equipo.');if(key(target)===key(event.player))throw Error('Uno de los goles lo hizo el destinatario: no puede asistirse a sí mismo. Revisá esa jugada en el marcador.');replacements.set(event.id,target)}
 const goalEvents=events.map(e=>replacements.has(e.id)?{...e,assist:replacements.get(e.id),assistDecision:'assigned'}:{...e});
 return {matchNumber:Number(number),whiteGoals:Number(c.result.whiteGoals),blackGoals:Number(c.result.blackGoals),scorers:c.record.scorers,goalEvents};
}
function signature(state,number){const c=context(state,number);return JSON.stringify([c.lineup,c.result,c.record.goalEvents,c.record.scorers])}
const model={context,prepare,signature,key};
if(typeof module!=='undefined'&&module.exports)module.exports=model;
if(!root.document)return;
const $=s=>document.querySelector(s),tool=$('#assistCorrectionTool');if(!tool)return;
let state=null,busy=false,generation=0;
const authorized=()=>!$('#adminPanel').hidden&&Boolean(sessionStorage.getItem('chiqui_admin_pin'));
function message(text,error=false){$('#assistCorrectionMessage').textContent=text;$('#assistCorrectionMessage').className='form-message '+(error?'error':'success')}
function option(value,text){return new Option(text,value)}
function update(){
 $('#assistCorrectionSave').disabled=true;
 for(const id of ['assistCorrectionMatch','assistCorrectionFrom','assistCorrectionTo','assistCorrectionCount','assistCorrectionConfirm'])$('#'+id).disabled=busy;
 if(!state||busy||!authorized())return;
 try{const number=Number($('#assistCorrectionMatch').value),from=$('#assistCorrectionFrom').value,to=$('#assistCorrectionTo').value,count=Number($('#assistCorrectionCount').value),item=prepare(state,number,from,to,count),c=context(state,number);
 $('#assistCorrectionPreview').textContent=`Fecha ${number} · ${String(c.lineup.date).slice(0,10)} · Claro ${item.whiteGoals}–${item.blackGoals} Oscuro. Se pasan ${count} asistencias de ${from} a ${to}. Los goles, el resultado y los votos de MVP se conservan. Se recalculan las estadísticas y el premio por asistencias.`;
 $('#assistCorrectionSave').disabled=!$('#assistCorrectionConfirm').checked;
 }catch(error){$('#assistCorrectionPreview').textContent=error.message}
}
function select(){
 $('#assistCorrectionConfirm').checked=false;message('');
 const from=$('#assistCorrectionFrom'),to=$('#assistCorrectionTo');from.replaceChildren(option('','Elegí a quién se anotaron'));to.replaceChildren(option('','Elegí al autor real'));
 try{const c=context(state,Number($('#assistCorrectionMatch').value)),players=[...c.lineup.white,...c.lineup.black];for(const player of players){const n=c.record.goalEvents.filter(e=>key(e.assist)===key(player)).length;if(n)from.add(option(player,`${player} · ${n} asistencias`));to.add(option(player,player))}
 const params=new URLSearchParams(location.search);if(params.get('corregirAsistencias')==='loria-lihuel'){from.value=players.find(p=>key(p)==='LORIA')||'';to.value=players.find(p=>key(p)==='LIHUEL')||'';$('#assistCorrectionCount').value='10'}
 }catch(error){message(error.message,true)}update();
}
async function read(){const snapshot=await ChiquiSheets.readState();if(snapshot?.ok===false)throw Error(snapshot.error||'No se pudo leer la planilla.');return snapshot}
async function load(){if(!authorized()||busy)return;const version=++generation;busy=true;state=null;update();message('Consultando partidos publicados…');try{const snapshot=await read();if(version!==generation||!authorized())return;state=snapshot;const matches=(state.results||[]).filter(r=>String(r.played)!=='false'&&!state.deletedDates?.some(d=>Number(d.matchNumber)===Number(r.matchNumber))).sort((a,b)=>Number(b.matchNumber)-Number(a.matchNumber)),selectMatch=$('#assistCorrectionMatch');selectMatch.replaceChildren(...matches.map(r=>option(String(r.matchNumber),`Fecha ${r.matchNumber} · Claro ${r.whiteGoals}–${r.blackGoals} Oscuro`)));select()}catch(error){message(error.message,true)}finally{if(version===generation){busy=false;update()}}}
tool.addEventListener('toggle',()=>{if(tool.open)load()});$('#assistCorrectionMatch').onchange=select;
for(const id of ['assistCorrectionFrom','assistCorrectionTo','assistCorrectionCount','assistCorrectionConfirm'])$('#'+id).addEventListener('input',()=>{if(id!=='assistCorrectionConfirm')$('#assistCorrectionConfirm').checked=false;update()});
$('#assistCorrectionForm').onsubmit=async event=>{
 event.preventDefault();if(busy||!authorized()||$('#assistCorrectionSave').disabled)return;
 const number=Number($('#assistCorrectionMatch').value),from=$('#assistCorrectionFrom').value,to=$('#assistCorrectionTo').value,count=Number($('#assistCorrectionCount').value),before=state,version=generation;busy=true;update();message('Revisando el partido antes de guardar…');
 try{const fresh=await read();if(version!==generation||!authorized())return;if(signature(fresh,number)!==signature(before,number))throw Error('El partido cambió mientras lo revisabas. Cerrá y abrí esta herramienta para cargarlo de nuevo.');const item=prepare(fresh,number,from,to,count);await ChiquiGoals.saveResult(item,sessionStorage.getItem('chiqui_admin_pin'));const verified=await read(),after=context(verified,number);if(after.result.whiteGoals!=item.whiteGoals||after.result.blackGoals!=item.blackGoals||JSON.stringify(after.record.goalEvents)!==JSON.stringify(item.goalEvents))throw Error('La solicitud se envió, pero falta confirmar el registro. Cerrá y volvé a abrir la herramienta antes de reintentar.');ChiquiGoals.seedState(verified);state=verified;message(`✓ Fecha ${number}: ${count} asistencias pasadas de ${from} a ${to}. Actualizando la página…`);sessionStorage.setItem('chiqui_assist_correction_notice',`Fecha ${number}: ${count} asistencias pasadas de ${from} a ${to}.`);location.reload();
 }catch(error){$('#assistCorrectionConfirm').checked=false;message(error.message,true)}finally{busy=false;update()}
};
new MutationObserver(()=>{if(!authorized()){generation++;busy=false;state=null;tool.open=false;$('#assistCorrectionConfirm').checked=false;update()}else if(new URLSearchParams(location.search).has('corregirAsistencias')){tool.open=true;tool.scrollIntoView({block:'start'})}}).observe($('#adminPanel'),{attributes:true,attributeFilter:['hidden']});
try{const notice=sessionStorage.getItem('chiqui_assist_correction_notice');if(notice){message('✓ '+notice);sessionStorage.removeItem('chiqui_assist_correction_notice')}}catch{}
})(typeof window==='undefined'?globalThis:window);
