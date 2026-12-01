(function(){
 'use strict';const $=s=>document.querySelector(s);if(!$('#birthdayBanner'))return;let refreshing=false;
 const supported=()=>Boolean(ChiquiGoals.supportsBirthdays?.());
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
 function banner(){const box=$('#birthdayBanner'),state=ChiquiGoals.birthdayState(),names=supported()?state.today||[]:[];box.hidden=!names.length;greeting(box,names,state.serverDate);const notice=$('#birthdaySetupNotice');if(notice)notice.hidden=supported();}
 async function checkDay(){if(!supported()||refreshing||document.hidden)return;const parts=new Intl.DateTimeFormat('en',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ChiquiGoals.serverTime())),day=['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');if(day===ChiquiGoals.birthdayState().serverDate)return;refreshing=true;try{await ChiquiGoals.refreshBirthdayState();banner()}catch{}finally{refreshing=false}}
 document.addEventListener('visibilitychange',checkDay);setInterval(checkDay,60000);
 window.ChiquiBirthdays={render:banner};
 window.addEventListener('chiqui:roster-written',()=>{if(supported())ChiquiGoals.refreshBirthdayState().then(banner).catch(()=>{})});
 window.addEventListener('chiqui:state',banner);banner();
})();
