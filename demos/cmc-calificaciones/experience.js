(function(root){
 'use strict';
 const fixtures=[
  {id:'demo-1',date:'2027-03-06',number:1,time:'17:00',played:true,white:12,black:9},
  {id:'demo-2',date:'2027-03-13',number:2,time:'17:00',played:true,white:14,black:20,current:true},
  {id:'demo-3',date:'2027-03-20',number:3,time:'17:00',played:false},
  {id:'demo-4',date:'2027-03-27',number:4,time:'17:00',played:false},
  {id:'demo-5',date:'2027-04-03',number:5,time:'17:00',played:false}
 ];
 const facts=[
  {title:'Tres estrellas, una misma pasión',text:'Argentina ganó las Copas del Mundo de 1978, 1986 y 2022.',tag:'Selección argentina',source:'https://www.fifa.com/tournaments/mens/worldcup'},
  {title:'Un gol directo desde la esquina',text:'Se llama gol olímpico al que se marca directamente desde un tiro de esquina.',tag:'El idioma del fútbol',source:'https://www.theifab.com/laws/latest/the-corner-kick/'},
  {title:'Todo empezó en Uruguay',text:'La primera Copa Mundial de la FIFA se disputó en Uruguay, en 1930.',tag:'Historia del fútbol',source:'https://www.fifa.com/tournaments/mens/worldcup'},
  {title:'Una final para siempre',text:'Argentina y Francia empataron 3–3 en la final de Qatar 2022. Argentina ganó la tanda de penales 4–2.',tag:'Qatar 2022',source:'https://www.fifa.com/tournaments/mens/worldcup/qatar2022'},
  {title:'Estar adelantado no alcanza',text:'La posición de fuera de juego, por sí sola, no constituye una infracción.',tag:'Regla 11',source:'https://www.theifab.com/laws/latest/offside/'}
 ];
 const clubs=['River Plate','Boca Juniors','Independiente','Racing Club','San Lorenzo','Vélez Sarsfield'];
 const opponents={'River Plate':'Racing Club','Boca Juniors':'Lanús',Independiente:'Argentinos Juniors','Racing Club':'River Plate','San Lorenzo':'Vélez Sarsfield','Vélez Sarsfield':'San Lorenzo'};
 function calendar(year,month){if(!Number.isInteger(year)||year<2000||year>2100||!Number.isInteger(month)||month<0||month>11)throw Error('Mes inválido');const days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;return{offset,days,cells:Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{const day=i-offset+1;return day<1||day>days?null:year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0')})}}
 function dateLabel(date,options={}){return new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'long',timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'))}
 function externalFixture(club){const home=clubs.includes(club)?club:clubs[0];return{home,away:opponents[home],date:'2027-03-20',time:'20:00',example:true}}
 function idealEight(roster,ratings){const shape=[1,3,2,2],selected=new Set(),sort=(a,b)=>(ratings[b.id]?.average||0)-(ratings[a.id]?.average||0)||a.name.localeCompare(b.name);return shape.flatMap((count,line)=>roster.filter(p=>p.played!==false&&p.line===line&&Number.isFinite(ratings[p.id]?.average)&&!selected.has(p.id)).sort(sort).slice(0,count).map((p,col)=>{selected.add(p.id);return{...p,idealLine:line,idealCol:col,idealCount:count}}))}
 const api={idealEight,fixtures,facts,clubs,calendar,dateLabel,externalFixture};if(typeof module==='object'&&module.exports)module.exports=api;else root.CMCExperience=api;
})(typeof window!=='undefined'?window:globalThis);
