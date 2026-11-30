(function(){
 'use strict';const $=s=>document.querySelector(s),registration=$('#birthdayRegistration');if(!registration)return;let saving=false,refreshing=false,rosterReady=false,rosterLoading=false,activePlayers=[];
 const supported=()=>Boolean(ChiquiGoals.supportsBirthdays?.()),required=player=>Boolean(player&&supported()&&!(ChiquiGoals.birthdayState().registeredPlayers||[]).some(name=>ChiquiSheets.key(name)===ChiquiSheets.key(player)));
 function rosterStatus(){const player=$('#birthdayRosterPlayer').value,done=Boolean(player&&!required(player));$('#birthdayRosterPlayer').disabled=saving;$('#birthdayRosterSave').disabled=saving||!player||done;$('#birthdayRosterDay').disabled=saving||done;$('#birthdayRosterMonth').disabled=saving||done;if(done)$('#birthdayRosterMessage').textContent='Tu cumpleaños ya está guardado. No hace falta volver a cargarlo.'}
 async function loadRoster(){if(rosterLoading||!supported())return;rosterLoading=true;try{const players=(await ChiquiGoals.webPlayers()).filter(p=>p.status!=='deleted').sort((a,b)=>a.name.localeCompare(b.name)),select=$('#birthdayRosterPlayer'),previous=select.value,options=[new Option('Elegí tu nombre del plantel',''),...players.map(p=>new Option(p.name,p.name))];select.replaceChildren(...options);if(players.some(p=>p.name===previous))select.value=previous;activePlayers=players;rosterReady=true;rosterStatus();registrationVisibility()}catch{$('#birthdayRosterMessage').textContent='No se pudo cargar el plantel. Cerrá y volvé a abrir este recuadro para reintentar.'}finally{rosterLoading=false}}
 function registrationVisibility(){registration.hidden=!supported()||!rosterReady||!activePlayers.some(p=>required(p.name))}
 function greeting(box,names,serverDate){
  const signature=JSON.stringify([names,serverDate]);if(box.dataset.greeting===signature)return;box.dataset.greeting=signature;box.replaceChildren();if(!names.length)return;
  const element=(tag,className,text)=>{const node=document.createElement(tag);node.className=className;if(text)node.textContent=text;return node};
  const icon=element('span','birthday-emblem','🎂');icon.setAttribute('aria-hidden','true');
  const content=element('div','birthday-greeting'),label=element('span','birthday-eyebrow',names.length===1?'Hoy cumple años':'Hoy cumplen años'),people=element('strong','birthday-names',names.join(' · ')),wish=element('span','birthday-wish','¡Feliz cumpleaños, equipo!');content.append(label,people,wish);
  const date=element('time','birthday-today');if(/^\d{4}-\d{2}-\d{2}$/.test(serverDate||'')){const parts=serverDate.split('-');date.dateTime=serverDate;date.textContent=Number(parts[2])+' '+['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'][Number(parts[1])-1]}
  const sparks=element('span','birthday-sparks');sparks.setAttribute('aria-hidden','true');
  const svgNS='http://www.w3.org/2000/svg';
  for(let burst=0;burst<3;burst++){
   const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 96 96');svg.setAttribute('class','birthday-firework');svg.setAttribute('focusable','false');
   for(let ray=0;ray<12;ray++){
    const angle=ray*Math.PI/6,point=(radius,axis)=>48+(axis==='x'?Math.sin(angle):Math.cos(angle))*radius;
    const line=document.createElementNS(svgNS,'line');for(const [attr,value] of [['x1',point(22,'x')],['y1',point(22,'y')],['x2',point(34,'x')],['y2',point(34,'y')]])line.setAttribute(attr,String(value));svg.append(line);
    const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',String(point(41,'x')));dot.setAttribute('cy',String(point(41,'y')));dot.setAttribute('r',ray%2?1.2:1.8);svg.append(dot);
   }
   sparks.append(svg);
  }
  box.append(icon,content,date,sparks);
 }
 function banner(){const box=$('#birthdayBanner'),state=ChiquiGoals.birthdayState(),names=supported()?state.today||[]:[];box.hidden=!names.length;greeting(box,names,state.serverDate);const notice=$('#birthdaySetupNotice');if(notice)notice.hidden=supported();registrationVisibility();if(supported()&&!rosterReady)loadRoster()}
 function update(){rosterStatus()}
 $('#birthdayRegistration').addEventListener('toggle',()=>{if($('#birthdayRegistration').open)loadRoster()});$('#birthdayRosterPlayer').addEventListener('change',()=>{$('#birthdayRosterMessage').textContent='';$('#birthdayRosterDay').value='';$('#birthdayRosterMonth').value='';rosterStatus()});
 $('#birthdayRosterForm').addEventListener('submit',async event=>{event.preventDefault();const player=$('#birthdayRosterPlayer').value;if(saving||!player||!required(player))return;const day=Number($('#birthdayRosterDay').value),month=Number($('#birthdayRosterMonth').value),date=new Date(Date.UTC(2000,month-1,day));if(!Number.isInteger(day)||!Number.isInteger(month)||day<1||month<1||month>12||date.getUTCDate()!==day||date.getUTCMonth()!==month-1){$('#birthdayRosterMessage').textContent='Revisá el día y mes: esa fecha no existe.';return}saving=true;$('#birthdayRosterMessage').textContent='Guardando cumpleaños…';update();try{await ChiquiGoals.saveBirthday({player,day,month});$('#birthdayRosterMessage').textContent='Cumpleaños guardado. No necesitás votar ni haber jugado este partido.';banner()}catch(error){$('#birthdayRosterMessage').textContent=error.message||'No se pudo guardar. Podés reintentar.'}finally{saving=false;update()}});
 async function checkDay(){if(!supported()||refreshing||document.hidden)return;const parts=new Intl.DateTimeFormat('en',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ChiquiGoals.serverTime())),day=['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');if(day===ChiquiGoals.birthdayState().serverDate)return;refreshing=true;try{await ChiquiGoals.refreshBirthdayState();banner();update()}catch{}finally{refreshing=false}}
 document.addEventListener('visibilitychange',checkDay);setInterval(checkDay,60000);
 window.ChiquiBirthdays={render:()=>{banner();rosterStatus()}};
 window.addEventListener('chiqui:roster-written',()=>{rosterReady=false;banner();if(supported())ChiquiGoals.refreshBirthdayState().then(()=>{banner();rosterStatus()}).catch(()=>{})});
 window.addEventListener('chiqui:state',()=>{rosterReady=false;banner()});banner();
})();
