(function(root){
 'use strict';
 const fixtures=[
  {id:'demo-1',date:'2027-03-06',number:1,time:'17:00',played:true,white:12,black:9,mvp:'Nacho',scorers:[{name:'Loria',goals:5}],assists:[{name:'Diego',assists:3}]},
  {id:'demo-2',date:'2027-03-13',number:2,time:'17:00',played:true,white:14,black:20,current:true,mvp:null,scorers:[{name:'Loria',goals:5}],assists:[{name:'Diego',assists:3}]},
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
 const clubs=['River Plate','Boca Juniors','Independiente','Racing Club','San Lorenzo','Vélez Sarsfield','Barcelona','Real Madrid'];
 const opponents={'River Plate':'Racing Club','Boca Juniors':'Lanús',Independiente:'Argentinos Juniors','Racing Club':'River Plate','San Lorenzo':'Vélez Sarsfield','Vélez Sarsfield':'San Lorenzo',Barcelona:'Valencia','Real Madrid':'Sevilla'};
 function calendar(year,month){if(!Number.isInteger(year)||year<2000||year>2100||!Number.isInteger(month)||month<0||month>11)throw Error('Mes inválido');const days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;return{offset,days,cells:Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{const day=i-offset+1;return day<1||day>days?null:year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0')})}}
 function dateLabel(date,options={}){return new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'long',timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'))}
 function externalFixture(club){const home=clubs.includes(club)?club:clubs[0];return{home,away:opponents[home],date:'2027-03-20',time:'20:00',example:true}}
 function idealEight(roster,ratings){const shape=[1,3,2,2],selected=new Set(),sort=(a,b)=>(ratings[b.id]?.average||0)-(ratings[a.id]?.average||0)||a.name.localeCompare(b.name);return shape.flatMap((count,line)=>roster.filter(p=>p.played!==false&&p.line===line&&Number.isFinite(ratings[p.id]?.average)&&!selected.has(p.id)).sort(sort).slice(0,count).map((p,col)=>{selected.add(p.id);return{...p,idealLine:line,idealCol:col,idealCount:count}}))}
 const clubColors={'Independiente':['#c82135','#600d20'],'Barcelona':['#792444','#12366a'],'River Plate':['#df343d','#26242e'],'Boca Juniors':['#16469d','#98741c'],'Racing Club':['#57aacc','#234a6d'],'San Lorenzo':['#234287','#7c263b'],'Vélez Sarsfield':['#396caa','#202e46'],'Real Madrid':['#bbb5a6','#574580']};
 function following(value,fallback){const input=Array.isArray(value)?value:typeof fallback==='string'?[fallback]:['Independiente','Barcelona'];return [...new Set(input.filter(club=>clubs.includes(club)))]}
 function resultTheme(white,black){const difference=Math.abs(white-black);return{effect:difference>=5?'ice':difference>0&&difference<=2?'rock':difference===0?'draw':'win',winner:white>black?'white':black>white?'black':'draw'}}
 function seasonProgress(regularPlayed=0,playoffPlayed=0){const clamp=(v,max)=>Math.min(max,Math.max(0,Math.floor(Number(v)||0))),regular=clamp(regularPlayed,18),playoffs=regular===18?clamp(playoffPlayed,7):0,played=regular+playoffs;return{played,total:25,remaining:25-played,regular,playoffs,phase:regular<18?'Fase regular':playoffs<4?'Cuartos de final':playoffs<6?'Semifinales':playoffs<7?'Final':'Torneo finalizado'}}
 function standingsAtRound(players,round=2){const rounds=Math.min(2,Math.max(0,Math.floor(Number(round)||0)));return players.map((p,index)=>{const played=p.played===false?0:rounds,wins=played?Number(index%2===0)+(played===2?Number(p.team==='black'):0):0,losses=played-wins,presence=played,mvp=played&&p.name==='Nacho'?1:0,scorer=played&&p.name==='Loria'?played*.5:0,assister=played&&p.name==='Diego'?played*.5:0;return{...p,played,wins,draws:0,losses,presence,mvp,scorer,assister,points:wins*2+presence+mvp+scorer+assister}}).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name))}
 function standings(players){return standingsAtRound(players,2)}
 function rankHistory(players){return [1,2].map(round=>({round,rows:standingsAtRound(players,round).map((p,i)=>({...p,rank:i+1}))}))}

 function featuredMatch(matches){const upcoming=matches.filter(f=>!f.played).slice().sort((a,b)=>a.number-b.number),played=matches.filter(f=>f.played).slice().sort((a,b)=>b.number-a.number);return{next:upcoming[0]||null,last:played[0]||null,featured:upcoming[0]||played[0]||null}}
 const api={featuredMatch,standingsAtRound,rankHistory,standings,seasonProgress,following,resultTheme,clubColors,idealEight,fixtures,facts,clubs,calendar,dateLabel,externalFixture};if(typeof module==='object'&&module.exports)module.exports=api;else root.CMCExperience=api;
})(typeof window!=='undefined'?window:globalThis);
