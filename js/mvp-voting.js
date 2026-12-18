(function(){
 'use strict';
 const $=selector=>document.querySelector(selector),esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
 let matches=[],records=[],current=null,voter='',candidate='',submitted=false,sending=false,timer=null,sequence=0,refreshing=false,notes={},ratingsStep='notes',ratingsSignature='';
 const key=name=>ChiquiSheets.key(name),localKey=()=>`${ChiquiGoals.isPreview?.()?'chiquimafia_mvp_preview:'+window.ChiquiRatingsPreview.session+':':'chiquimafia_mvp_identity:'}${current?.number}:${String(current?.date).slice(0,10)}`;
 const record=()=>records.find(r=>Number(r.matchNumber)===current?.number),now=()=>ChiquiGoals.serverTime();
 const phase=()=>{const r=record();return !r?'unavailable':r.closed||now()>=Date.parse(r.closesAt)?'closed':now()<Date.parse(r.opensAt)?'scheduled':'open'};
 const date=value=>new Date(value).toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23',day:'numeric',month:'short'});
 function message(text,error=false){$('#mvpVoteMessage').textContent=text;$('#mvpVoteMessage').className='form-message'+(error?' error':' success')}
 function remember(){try{localStorage.setItem(localKey(),JSON.stringify({voter,submitted,candidate:submitted?candidate:''}))}catch{}}
 function restore(){voter='';candidate='';submitted=false;try{const saved=JSON.parse(localStorage.getItem(localKey())||'null');if(saved&&[...current.white,...current.black].some(p=>key(p)===key(saved.voter))){voter=saved.voter;submitted=Boolean(saved.submitted);candidate=submitted?saved.candidate:''}}catch{}}
 const requiresRatings=()=>Boolean(record()?.requiresRatings);
 const teammates=()=>!current||!voter?[]:(current.white.some(p=>key(p)===key(voter))?current.white:current.black).filter(p=>key(p)!==key(voter));
 const validNote=value=>typeof value==='number'&&Number.isFinite(value)&&value>=1&&value<=10&&Number.isInteger(value*2);
 const allRated=()=>teammates().length>0&&teammates().every(p=>validNote(notes[key(p)]));
 const ratingsKey=()=>localKey()+':ratings:'+key(voter);
 function rememberRatings(){if(!voter)return;try{localStorage.setItem(ratingsKey(),JSON.stringify(notes))}catch{}}
 function restoreRatings(){notes={};ratingsStep='notes';ratingsSignature='';if(!voter)return;try{const saved=JSON.parse(localStorage.getItem(ratingsKey())||'{}');for(const p of teammates())if(validNote(saved[key(p)]))notes[key(p)]=saved[key(p)]}catch{}}
 function renderRatings(){
  const panel=$('#mvpRatings');if(!panel)return;const needed=requiresRatings(),open=phase()==='open';panel.hidden=!needed||!open||submitted||ratingsStep==='mvp';$('#mvpRatingsStepTwo').hidden=!needed||!open||submitted||ratingsStep!=='mvp';$('#mvpCandidateTeams').hidden=needed&&open&&!submitted&&ratingsStep!=='mvp';
  const availability=$('#mvpRatingsAvailability');availability.hidden=needed;availability.textContent=ChiquiGoals.matchRatingsEnabled?.()?'Esta votación conserva su modalidad original. Las calificaciones se exigen en las fechas habilitadas.':'Las calificaciones de compañeros están pendientes de activación. Por ahora, esta votación sigue siendo solo de MVP.';
  const others=teammates(),count=others.filter(p=>validNote(notes[key(p)])).length;$('#mvpRatingsCount').textContent=count+' / '+others.length;$('#mvpRatingsHelp').textContent=!voter?'Elegí tu nombre para ver a tus compañeros.':`Calificás a ${others.length} compañeros del mismo equipo. Vos y los rivales no aparecen. Ninguna nota viene elegida.`;
  const signature=JSON.stringify([current?.number,current?.date,voter,others]);if(signature!==ratingsSignature){$('#mvpRatingsList').innerHTML=others.map((player,i)=>`<article class="match-rating-row"><div><label for="match-rating-${i}">${esc(player)}</label><output data-note-output="${i}" for="match-rating-${i}">—</output></div><div class="match-rating-control"><span>1</span><input id="match-rating-${i}" type="range" min="1" max="10" step="0.5" value="5" data-note-index="${i}" aria-label="Nota de ${esc(player)}"><span>10</span></div></article>`).join('');ratingsSignature=signature}
  others.forEach((player,i)=>{const value=notes[key(player)],input=$('#match-rating-'+i),out=panel.querySelector('[data-note-output="'+i+'"]');if(!input||!out)return;const rated=validNote(value);input.disabled=sending||submitted||!open;input.setAttribute('aria-valuetext',rated?String(value).replace('.',','):'Sin calificar');if(document.activeElement!==input)input.value=rated?value:5;out.textContent=rated?String(value).replace('.',','):'—';out.classList.toggle('has-note',rated);input.closest('article').classList.toggle('is-rated',rated)});
  $('#mvpContinueToVote').disabled=!allRated()||sending;$('#mvpContinueToVote').textContent=allRated()?'Continuar y elegir MVP':'Completá las '+others.length+' notas para elegir MVP';
 }
 function renderAverageRanking(){window.dispatchEvent(new CustomEvent('chiqui:ratings-updated',{detail:records}));const rows=ChiquiRatingsMath.aggregate(records,key),target=$('#averageRanking');if(!target)return;target.innerHTML=rows.length?rows.slice(0,5).map(p=>`<div class="average-rank-row"><b>${p.rank}</b><button type="button" data-player-profile="${esc(key(p.player))}">${esc(p.player)}<small>${p.games} partido${p.games===1?'':'s'} con notas${p.provisional?' · Provisorio':''}</small></button><strong>${p.average.toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1})}</strong></div>`).join(''):'<p>El Top 5 se completa con las primeras calificaciones. No se inventan notas de fechas anteriores.</p>'}
 function confirmedTeams(){return records.filter(r=>r.closed===true&&ChiquiRatingsMath.ideal(r.ratings||[],[],key).length===8).sort((a,b)=>b.matchNumber-a.matchNumber)}
 function renderPublicRatings(){renderAverageRanking();renderHomeResultProgress();const available=confirmedTeams(),select=$('#ratingsMatchSelect'),previous=select.value;select.closest('label').hidden=!available.length;select.innerHTML=available.map(r=>`<option value="${Number(r.matchNumber)}">Fecha ${Number(r.matchNumber)}</option>`).join('');if(available.some(r=>String(r.matchNumber)===previous))select.value=previous;const match=available.find(r=>String(r.matchNumber)===select.value);renderTeamOfWeek(match?.ratings||[],match);const lastPlayed=matches.filter(m=>m.played).sort((a,b)=>b.number-a.number)[0],latest=available.find(r=>Number(r.matchNumber)===Number(lastPlayed?.number)),home=$('#homeTeamOfWeekCard');if(home){home.hidden=!latest||Boolean(window.ChiquiRatingsPreview?.enhancedHome&&ChiquiRatingsPreview.scene()==='equipos');if(latest){$('#homeTeamOfWeekStatus').textContent='Fecha '+latest.matchNumber+' · Votación cerrada';$('#homeTeamOfWeek').innerHTML=teamMarkup(latest.ratings);$('#homeTeamOfWeekAwards').innerHTML=homeAwards(latest)}}}
 function homeAwards(match){
  const top=(items,field)=>{const map=new Map();for(const row of items||[]){const id=key(row.player),amount=Number(row[field]);if(!id||!Number.isFinite(amount)||amount<=0)continue;const p=map.get(id)||{player:row.player,value:0};p.value+=amount;map.set(id,p)}const max=Math.max(0,...[...map.values()].map(p=>p.value));return max?[...map.values()].filter(p=>p.value===max).map(p=>p.player).join(' y ')+' · '+max:'Sin registrar'};
  const award=(icon,title,value)=>`<div><span aria-hidden="true">${icon}</span><small>${title}</small><strong>${esc(value)}</strong></div>`;
  return award('⭐','MVP',(match.mvpAwards||[]).map(p=>p.player).join(' y ')||'Sin votos')+award('⚽','Goles',top(match.scorers,'goals'))+award('🤝','Asistencias',top(match.assists,'assists'));
 }
 function renderHomeResultProgress(){
  const card=$('#recentResultCard');if(!card)return;card.querySelector('.recent-mvp-progress')?.remove();const result=card.querySelector('.recent-result-link'),heading=card.querySelector(':scope>span');if(result)result.hidden=false;if(heading)heading.textContent='ÚLTIMO PARTIDO';card.classList.remove('is-mvp-voting');card.setAttribute('aria-label','Último partido');const last=matches.find(m=>m.played&&Number(m.number)===Number(card.dataset.matchNumber)),r=last&&records.find(item=>Number(item.matchNumber)===Number(last.number));if(!r||r.closed)return;if(result)result.hidden=true;if(heading)heading.textContent='VOTACIÓN MVP';card.classList.add('is-mvp-voting');card.setAttribute('aria-label','Votación del MVP de la fecha '+last.number);
  if(window.ChiquiRatingsPreview?.enhancedHome){renderDemoTopThree(card,r,last);return}
  const node=document.createElement('div');node.className='recent-mvp-progress';let title='MVP parcial',label='',share=null;
  if(now()<Date.parse(r.opensAt)){title='Votación MVP';label='Todavía no abrió'}
  else if(now()>=Date.parse(r.closesAt)){title='Votación MVP';label='Actualizando cierre…'}
  else{const eligible=new Set([...last.white,...last.black].map(key)),totals=new Map();for(const row of r.voteProgress||[]){const value=Number(row.share),id=key(row.player);if(!eligible.has(id)||!Number.isFinite(value)||value<=0||value>1)continue;const found=totals.get(id)||{player:row.player,value:0};found.value+=value;totals.set(id,found)}const all=[...totals.values()],sum=all.reduce((n,p)=>n+p.value,0),max=Math.max(0,...all.map(p=>p.value));if(sum){share=max/sum;const leaders=all.filter(p=>Math.abs(p.value-max)<1e-9);label=leaders.map(p=>p.player).join(' y ')+' · '+(share*100).toLocaleString('es-AR',{maximumFractionDigits:1})+' %';if(leaders.length>1)title='MVP parcial · Empate'}else{title='Votación MVP';label=Array.isArray(r.voteProgress)?'Todavía sin votos':'Avance no disponible'}}
  node.innerHTML=`<small>${title}</small><strong>${esc(label)}</strong>${share===null?'':`<span class="recent-vote-track" aria-hidden="true"><i style="width:${share*100}%"></i></span><span class="recent-vote-caption">De los votos recibidos</span>`}`;card.appendChild(node);
 }
 function renderDemoTopThree(card,r,last){
  const eligible=new Set([...last.white,...last.black].map(key)),map=new Map();for(const row of r.voteProgress||[]){const value=Number(row.share),id=key(row.player);if(!eligible.has(id)||!Number.isFinite(value)||value<=0||value>1)continue;const p=map.get(id)||{player:row.player,share:0};p.share+=value;map.set(id,p)}const top=[...map.values()].sort((a,b)=>b.share-a.share||a.player.localeCompare(b.player,'es')).slice(0,3),best=ChiquiRatingsMath.ideal(r.ratings||[],ChiquiRatingsMath.aggregate(records,key),key)[0],node=document.createElement('div');node.className='recent-mvp-progress recent-mvp-top3';node.innerHTML='<small>Top 3 · MVP</small>'+ (top.length?'<ol>'+top.map((p,i)=>`<li><strong>${esc(p.player)}</strong><span class="demo-mvp-bar" aria-hidden="true"><i style="width:${Math.min(1,p.share/(top[0]?.share||1))*100}%"></i></span></li>`).join('')+'</ol>':'<p>Todavía sin votos</p>')+`<div class="demo-best-rated"><small>Mejor calificado</small>${best?`<strong>${esc(best.player)} <b>${Number(best.average).toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1})}</b></strong>`:'<span>Esperando notas</span>'}</div>`;card.appendChild(node);
 }
 window.addEventListener('chiqui:recent-result-rendered',renderHomeResultProgress);
 function teamMarkup(rows){const team=ChiquiRatingsMath.ideal(rows,ChiquiRatingsMath.aggregate(records,key),key);return team.map((p,i)=>{const line=i<3?0:i<6?1:2,count=line===2?2:3,col=line===0?i:line===1?i-3:i-6;return`<button type="button" data-player-profile="${esc(key(p.player))}" class="${window.ChiquiRatingsPreview?.enhancedHome&&i===0?'demo-best-player':''}" style="--x:${count===2?30+40*col:17+33*col}%;--y:${19+32*line}%" aria-label="Ver ficha de ${esc(p.player)}, nota ${Number(p.average).toFixed(1)}">${window.ChiquiRatingsPreview?.enhancedHome&&i===0?'<em class="demo-best-badge">Mejor nota</em>':''}<span>${esc(p.player.slice(0,2))}</span><b>${Number(p.average).toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1})}</b><strong>${esc(p.player)}</strong></button>`}).join('')}
 function renderTeamOfWeek(rows,match){const field=$('#webTeamOfWeek');if(!field)return;$('#webTeamOfWeekStatus').textContent=match?'Fecha '+match.matchNumber+' · Votación cerrada':'El equipo de la fecha aparecerá al cerrar la votación y tener ocho jugadores con notas.';field.hidden=!match;field.innerHTML=match?teamMarkup(rows):''}
 function privateRatings(vote){let rows;try{rows=JSON.parse(vote.ratings||'[]')}catch{return''}return Array.isArray(rows)&&rows.length?'<small class="admin-private-ratings">'+rows.map(r=>esc(r.player)+': '+esc(r.note)).join(' · ')+'</small>':''}
 $('#mvpRatingsList')?.addEventListener('input',event=>{const input=event.target;if(!input.matches('[data-note-index]')||sending||submitted||phase()!=='open')return;const player=teammates()[Number(input.dataset.noteIndex)];if(player){notes[key(player)]=Number(input.value);rememberRatings();render()}});
 $('#mvpContinueToVote')?.addEventListener('click',()=>{if(!allRated()||sending)return;ratingsStep='mvp';render();$('#mvpCandidateTeams').scrollIntoView({block:'nearest',behavior:'instant'})});
 $('#mvpEditRatings')?.addEventListener('click',()=>{if(submitted||sending)return;ratingsStep='notes';render()});$('#ratingsMatchSelect')?.addEventListener('change',renderPublicRatings);
 function teamColumns(identity=false){
  if(!current)return '<p>No hay equipos disponibles.</p>';
  return ['white','black'].map(team=>`<section class="mvp-team ${team==='black'?'mvp-team-dark':''}"><h4>${team==='white'?'⚪ Equipo Blanco':'⚫ Equipo Negro'}</h4><div>${current[team].map((player,index)=>{
   const selected=key(player)===key(candidate),own=voter&&key(player)===key(voter),disabled=!identity&&(own||phase()!=='open'||submitted||sending||requiresRatings()&&(!allRated()||ratingsStep!=='mvp'));
   return `<button type="button" style="--player-order:${index}" class="mvp-player${selected&&!identity?' selected':''}" data-team="${team}" data-index="${index}"${disabled?' disabled':''}${!identity?` aria-label="Elegir a ${esc(player)} como MVP" aria-pressed="${Boolean(selected)}"`:''}><strong>${esc(player)}</strong><span>${identity?'Soy yo':own?'Vos':selected?'✓':'+'}</span></button>`;
  }).join('')}</div></section>`).join('');
 }
 let rosterSignature='';
 function renderTeams(){
  const node=$('#mvpCandidateTeams'),signature=JSON.stringify(current&&[current.number,current.date,current.white,current.black]);
  if(signature!==rosterSignature){node.innerHTML=teamColumns();rosterSignature=signature}
  const progress=new Map((record()?.voteProgress||[]).map(row=>[key(row.player),Number(row.share)]));
  node.querySelectorAll('button[data-team]').forEach(button=>{
   const player=current[button.dataset.team][Number(button.dataset.index)],selected=key(player)===key(candidate),own=voter&&key(player)===key(voter),share=Math.max(0,Math.min(1,progress.get(key(player))||0));
   button.classList.toggle('selected',selected);button.classList.toggle('has-vote-progress',share>0);button.style.setProperty('--vote-share',`${share*100}%`);
   button.disabled=Boolean(own||phase()!=='open'||submitted||sending||requiresRatings()&&(!allRated()||ratingsStep!=='mvp'));button.setAttribute('aria-pressed',String(selected));button.querySelector('span').textContent=own?'Vos':selected?'✓':'+';
  });
 }
 const awardsSignature=()=>JSON.stringify(records.map(r=>[r.matchNumber,r.closed,r.mvpAwards,r.scorerAwards]));
 function ratingsPanelVisible(){const panel=$('#webTeamOfWeekCard');if(!panel||panel.hidden)return false;const box=panel.getBoundingClientRect();return box.bottom>0&&box.top<innerHeight}
 function homeVotingVisible(){const section=$('#inicio');return section&&!section.hidden&&section.getClientRects().length>0&&records.some(r=>!r.closed)}
 function panelVisible(){const box=$('#mvpVotingPanel').getBoundingClientRect();return box.bottom>0&&box.top<innerHeight}
 function clock(){
  const r=record(),state=phase(),node=$('#mvpWindowStatus');
  node.dataset.phase=state;$('#mvpVotingDialog').dataset.phase=state;
  if(!r){node.textContent='La votación estará disponible cuando se publique el partido.';return}
  if(state==='scheduled')node.textContent=`Abre ${date(r.opensAt)} · Hora de Argentina`;
  else if(state==='closed')node.textContent=r.closed?`Votación cerrada · ${date(r.closesAt)}`:'Votación cerrada · Actualizando el resultado…';
  else {const diff=Date.parse(r.closesAt)-now(),hours=Math.floor(diff/3600000),minutes=Math.floor(diff%3600000/60000);node.textContent=`Votación abierta · Quedan ${hours} h ${minutes} min · Cierra ${date(r.closesAt)}`}
 }
 function render(){
  clock();renderTeams();renderRatings();renderPublicRatings();$('#mvpVoterName').textContent=voter?`Votás como ${voter}`:'Elegí tu nombre para votar';
  $('#mvpChooseVoter').textContent=voter?'Cambiar nombre':'Soy…';$('#mvpChooseVoter').disabled=!current||phase()!=='open'||sending;
  
  const showConfirm=Boolean(candidate&&!submitted&&phase()==='open'&&(!requiresRatings()||allRated()&&ratingsStep==='mvp'));$('#mvpConfirmation').hidden=!showConfirm;$('#mvpTapHint').hidden=showConfirm||submitted||phase()==='closed';
  $('#mvpTapHint').textContent=requiresRatings()&&ratingsStep!=='mvp'?'Primero calificá a todos tus compañeros.':'Tocá el + del jugador que elegís.';
  $('#mvpConfirmTitle').textContent=`¿Confirmás tu voto por ${candidate}?`;
  $('#mvpMatchSelect').disabled=sending;$('#mvpConfirmVote').disabled=!voter||sending||requiresRatings()&&(!allRated()||ratingsStep!=='mvp');$('#mvpChangeChoice').disabled=sending;
  const r=record(),closed=phase()==='closed'&&r?.closed;$('#mvpClosedResult').hidden=!closed;
  if(closed){const awards=r.mvpAwards||[];$('#mvpClosedResult').innerHTML='<h4>MVP del partido</h4>'+(awards.length?awards.map(a=>`<div><strong>${esc(a.player)}</strong><b>+${Number(a.points).toLocaleString('es-AR',{maximumFractionDigits:3})} ${a.points===1?'punto':'puntos'}</b></div>`).join(''):'<p>No hubo votos dentro del plazo. Esta fecha queda sin premio de MVP.</p>')+(r.mvpAdminDecision?'<p>MVP confirmado por el administrador · Resultado publicado</p>':`<p>${Number(r.voteCount||0)} votos recibidos · Resultado publicado</p>`)}
  if(submitted)message(ChiquiGoals.isPreview?.()?`✓ Prueba completada: elegiste a ${candidate}. No se envió ningún voto real.`:`✓ Tu voto por ${candidate} ya está registrado. No necesita aprobación.`);
 }
 async function loadSelected(){
  current=matches.find(m=>String(m.number)===$('#mvpMatchSelect').value)||null;candidate='';submitted=false;voter='';if(current)restore();restoreRatings();message('');render();$('#mvpCandidateTeams').classList.add('mvp-enter');setTimeout(()=>$('#mvpCandidateTeams').classList.remove('mvp-enter'),700);
 }
 async function refresh(){
  if(refreshing||sending||document.hidden)return;refreshing=true;
  try{const previous=awardsSignature();records=await ChiquiGoals.matchRecords(true);render();if(previous!==awardsSignature())window.dispatchEvent(new Event('chiqui:voting-updated'));if(!$('#adminPanel').hidden)await renderAdmin()}catch{if(phase()==='closed')message('No se pudo consultar el resultado. Se actualizará cuando vuelva la conexión.',true)}finally{refreshing=false}
 }
 window.addEventListener('chiqui:section-changed',event=>{if(event.detail?.id==='inicio'&&matches.length)refresh()});
 async function init(items){
  if(!ChiquiGoals.supportsVoting())return;if($('#ratingsSetupNotice'))$('#ratingsSetupNotice').hidden=Boolean(ChiquiGoals.matchRatingsEnabled?.());
  $('#legacyGoalSubmission').hidden=true;$('#mvpVotingPanel').hidden=false;$('#votingNav').textContent='Votación de MVP';$('#votingTitle').textContent='Votación de MVP';$('#votingEyebrow').textContent='ELEGÍ AL MEJOR DEL PARTIDO';
  matches=items.filter(m=>m.white?.length&&m.black?.length).map(m=>({...m})).sort((a,b)=>b.number-a.number);
  const previous=$('#mvpMatchSelect').value;records=await ChiquiGoals.matchRecords();if($('#ratingsSetupNotice'))$('#ratingsSetupNotice').hidden=Boolean(ChiquiGoals.matchRatingsEnabled?.());
  $('#mvpMatchSelect').innerHTML=matches.map(m=>`<option value="${m.number}">Fecha ${m.number}</option>`).join('');
  const open=matches.find(m=>{const r=records.find(r=>Number(r.matchNumber)===m.number);return r&&!r.closed&&now()<Date.parse(r.closesAt)}),fallback=open||matches.find(m=>m.played)||matches[0];
  $('#mvpMatchSelect').value=matches.some(m=>String(m.number)===previous)?previous:String(fallback?.number||'');await loadSelected();
  if(timer)clearInterval(timer);timer=setInterval(()=>{const old=$('#mvpWindowStatus').dataset.phase;clock();if(old!==phase())render();if(old!=='closed'&&phase()==='closed')refresh();else if(panelVisible()||ratingsPanelVisible()||homeVotingVisible()||!$('#adminPanel').hidden)refresh()},30000);
 }
 async function confirmVote(){
  if(sending||!voter||!candidate||submitted||phase()!=='open'||requiresRatings()&&(!allRated()||ratingsStep!=='mvp'))return;
  sending=true;render();message('Registrando tu voto…');
  try{const saved=await ChiquiGoals.voteMvp({matchNumber:current.number,player:voter,candidate,...(requiresRatings()?{ratings:teammates().map(player=>({player,note:notes[key(player)]}))}:{})});submitted=true;candidate=saved.candidate||candidate;remember();rememberRatings();message(ChiquiGoals.isPreview?.()?`✓ Prueba completada: elegiste a ${candidate}. No se envió ningún voto real.`:`✓ Tu voto por ${candidate} ya está registrado. No necesita aprobación.`);try{records=await ChiquiGoals.matchRecords(true)}catch{}if(!$('#adminPanel').hidden)await renderAdmin()}
  catch(error){message(error.message,true)}finally{sending=false;render();}
 }
 let adminSequence=0;
 async function renderAdmin(){
  const token=++adminSequence,pin=sessionStorage.getItem('chiqui_admin_pin');if(!pin||$('#adminPanel').hidden)return;
  const [rows,all,legacy,awards]=await Promise.all([ChiquiGoals.matchRecords(),ChiquiGoals.mvpVotes(pin),ChiquiGoals.list(),ChiquiGoals.mvpAwards()]);if(token!==adminSequence)return;
  const select=$('#voteMatch'),previous=select.value,rounds=[...new Set([...matches.map(m=>m.number),...rows.map(r=>Number(r.matchNumber))])].sort((a,b)=>b-a);
  select.innerHTML=rounds.map(n=>`<option value="${n}">Fecha ${n}</option>`).join('');select.value=rounds.includes(Number(previous))?previous:String(rows.find(r=>!r.closed)?.matchNumber||rounds[0]||'');
  const r=rows.find(r=>Number(r.matchNumber)===Number(select.value)),votes=r?all.filter(v=>Number(v.matchNumber)===Number(select.value)):legacy.filter(v=>Number(v.matchNumber)===Number(select.value)&&v.mvpVote&&v.status!=='rejected').map(v=>({player:v.player,candidate:v.mvpVote})),totals=new Map();votes.forEach(v=>{const id=key(v.candidate),row=totals.get(id)||{player:v.candidate,count:0};row.count++;totals.set(id,row)});
  $('#pendingCount').textContent='Votos registrados automáticamente';$('#voteDateSummary').textContent=r?`Fecha ${r.matchNumber} · ${votes.length} votos · ${r.closed?'Cerrada':'Cierra '+date(r.closesAt)}`:'Esta fecha conserva sus votos anteriores; no tiene una votación automática.';
  $('#mvpVoteResults').innerHTML=(!ChiquiGoals.automationReady()?'<p class="form-message error">Falta activar el cierre automático: ejecutá setupTournamentAutomation en Apps Script.</p>':'')+(!r&&awards.some(a=>Number(a.matchNumber)===Number(select.value))?'<div class="official-mvp">MVP histórico: '+awards.filter(a=>Number(a.matchNumber)===Number(select.value)).map(a=>esc(a.player)).join(' y ')+'</div>':'')+(r?.closed?'<div class="official-mvp">'+((r.mvpAwards||[]).map(a=>`<span>MVP: <strong>${esc(a.player)}</strong> · +${Number(a.points).toLocaleString('es-AR',{maximumFractionDigits:3})} pts</span>`).join('')||'Sin votos: no se asignó un MVP.')+'</div>':'')+([...totals.values()].sort((a,b)=>b.count-a.count).map((row,i)=>`<div class="vote-row"><span>${i+1}</span><strong>${esc(row.player)}</strong><b>${row.count} ${row.count===1?'voto':'votos'}</b></div>`).join('')||'<p class="empty-state">Todavía no hay votos para esta fecha.</p>')+`<details class="mvp-private-votes"><summary>Ver quién votó a quién (${votes.length})</summary>${votes.map(v=>`<p><strong>${esc(v.player)}</strong> → ${esc(v.candidate)}${privateRatings(v)}</p>`).join('')}</details>`+(r?`<p class="admin-help">Goleador: ${(r.scorerAwards||[]).map(a=>`${esc(a.player)} (+${Number(a.points).toLocaleString('es-AR',{maximumFractionDigits:3})} pts)`).join(' · ')||'Sin premio de goleador'}</p>`:'');
  const section=$('.admin-voting');[...section.children].filter(e=>e!==section.querySelector('.vote-summary')).forEach(e=>e.hidden=true);select.onchange=()=>renderAdmin().catch(error=>{$('#voteDateSummary').textContent=error.message});
 }
 $('#mvpMatchSelect').addEventListener('change',()=>{if(!sending)loadSelected()});
 $('#mvpCandidateTeams').addEventListener('click',e=>{const button=e.target.closest('button[data-team]');if(!button||button.disabled||sending)return;candidate=current[button.dataset.team][Number(button.dataset.index)];message(voter?'':'Elegí tu nombre para confirmar el voto.');render();});
 $('#mvpChooseVoter').addEventListener('click',()=>{if(!current)return;$('#mvpVoterTeams').innerHTML=teamColumns(true);$('#mvpVoterDialog').hidden=false;$('#mvpVoterDialog').scrollIntoView({behavior:'smooth',block:'nearest'})});
 $('#mvpVoterTeams').addEventListener('click',e=>{const button=e.target.closest('button[data-team]');if(!button)return;voter=current[button.dataset.team][Number(button.dataset.index)];submitted=false;restoreRatings();if(key(voter)===key(candidate))candidate='';remember();$('#mvpVoterDialog').hidden=true;message('');render()});
 $('#mvpCloseVoter').addEventListener('click',()=>$('#mvpVoterDialog').hidden=true);$('#mvpChangeChoice').addEventListener('click',()=>{candidate='';render()});$('#mvpConfirmVote').addEventListener('click',confirmVote);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&current&&(panelVisible()||phase()==='closed'&&!record()?.closed))refresh()});
 window.addEventListener('chiqui:section-changed',event=>{if(current&&event.detail?.id==='estadisticas')refresh()});
 window.ChiquiVoting={init,renderAdmin,refresh};
})();
