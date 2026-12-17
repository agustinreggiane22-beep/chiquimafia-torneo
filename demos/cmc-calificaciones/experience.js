(function(root){
 'use strict';
 const fixtures=[
  {id:'demo-1',date:'2027-03-06',number:1,time:'17:00',played:true,white:12,black:9,mvp:'Nacho',scorers:[{name:'Loria',goals:5}],assists:[{name:'Diego',assists:3}]},
  {id:'demo-2',date:'2027-03-13',number:2,time:'17:00',played:true,white:14,black:20,current:true,mvp:null,scorers:[{name:'Loria',goals:5}],assists:[{name:'Diego',assists:3}]},
  {id:'demo-3',date:'2027-03-20',number:3,time:'17:00',played:false},
  {id:'demo-4',date:'2027-03-27',number:4,time:'17:00',played:false},
  {id:'demo-5',date:'2027-04-03',number:5,time:'17:00',played:false}
 ];
 const clubs=['River Plate','Boca Juniors','Independiente','Racing Club','San Lorenzo','Vélez Sarsfield','Barcelona','Real Madrid'];
 const opponents={'River Plate':'Racing Club','Boca Juniors':'Lanús',Independiente:'Argentinos Juniors','Racing Club':'River Plate','San Lorenzo':'Vélez Sarsfield','Vélez Sarsfield':'San Lorenzo',Barcelona:'Valencia','Real Madrid':'Sevilla'};
 function calendar(year,month){if(!Number.isInteger(year)||year<2000||year>2100||!Number.isInteger(month)||month<0||month>11)throw Error('Mes inválido');const days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;return{offset,days,cells:Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{const day=i-offset+1;return day<1||day>days?null:year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0')})}}
 function dateLabel(date,options={}){return new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'long',timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'))}
 function externalFixture(club){const home=clubs.includes(club)?club:clubs[0];return{home,away:opponents[home],date:'2027-03-20',time:'20:00',example:true}}
 function idealEight(roster,ratings){const shape=[3,3,2],roles=['Defensor','Volante','Delantero'],ranked=roster.filter(p=>p.played!==false&&Number.isFinite(ratings[p.id]?.average)).slice().sort((a,b)=>ratings[b.id].average-ratings[a.id].average||a.name.localeCompare(b.name)).slice(0,8),used=new Set(),rows=shape.map((count,line)=>{const row=ranked.filter(p=>p.role===roles[line]&&!used.has(p.id)).slice(0,count);row.forEach(p=>used.add(p.id));return row});for(let line=0;line<shape.length;line++)for(const p of ranked)if(rows[line].length<shape[line]&&!used.has(p.id)){rows[line].push(p);used.add(p.id)}return rows.flatMap((row,line)=>row.map((p,col)=>({...p,idealLine:line,idealCol:col,idealCount:shape[line]})))}

 const clubColors={'Independiente':['#c82135','#600d20'],'Barcelona':['#792444','#12366a'],'River Plate':['#df343d','#26242e'],'Boca Juniors':['#16469d','#98741c'],'Racing Club':['#57aacc','#234a6d'],'San Lorenzo':['#234287','#7c263b'],'Vélez Sarsfield':['#396caa','#202e46'],'Real Madrid':['#bbb5a6','#574580']};
 function following(value,fallback){const input=Array.isArray(value)?value:typeof fallback==='string'?[fallback]:['Independiente','Barcelona'];return [...new Set(input.filter(club=>clubs.includes(club)))]}
 function resultTheme(white,black){const difference=Math.abs(white-black);return{effect:difference>=5?'ice':difference>0&&difference<=2?'rock':difference===0?'draw':'win',winner:white>black?'white':black>white?'black':'draw'}}
 function seasonProgress(regularPlayed=0,playoffPlayed=0){const clamp=(v,max)=>Math.min(max,Math.max(0,Math.floor(Number(v)||0))),regular=clamp(regularPlayed,18),playoffs=regular===18?clamp(playoffPlayed,7):0,played=regular+playoffs;return{played,total:25,remaining:25-played,regular,playoffs,phase:regular<18?'Fase regular':playoffs<4?'Cuartos de final':playoffs<6?'Semifinales':playoffs<7?'Final':'Torneo finalizado'}}
 function standingsAtRound(players,round=2){const rounds=Math.min(2,Math.max(0,Math.floor(Number(round)||0)));return players.map((p,index)=>{const played=p.played===false?0:rounds,wins=played?Number(index%2===0)+(played===2?Number(p.team==='black'):0):0,losses=played-wins,presence=played,mvp=played&&p.name==='Nacho'?1:0,scorer=played&&p.name==='Loria'?played*.5:0,assister=played&&p.name==='Diego'?played*.5:0;return{...p,played,wins,draws:0,losses,presence,mvp,scorer,assister,points:wins*2+presence+mvp+scorer+assister}}).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name))}
 function standings(players){return standingsAtRound(players,2)}
 function rankHistory(players){return [1,2].map(round=>({round,rows:standingsAtRound(players,round).map((p,i)=>({...p,rank:i+1}))}))}

 function featuredMatch(matches){const upcoming=matches.filter(f=>!f.played).slice().sort((a,b)=>a.number-b.number),played=matches.filter(f=>f.played).slice().sort((a,b)=>b.number-a.number);return{next:upcoming[0]||null,last:played[0]||null,featured:upcoming[0]||played[0]||null}}
 function resultPresentation(fixture,preview=null,streak=false){const presets={ice:[14,20],'ice-white':[20,14],rock:[18,20],draw:[20,20]},scores=Object.hasOwn(presets,preview)?presets[preview]:[Number(fixture.white)||0,Number(fixture.black)||0],theme=resultTheme(...scores),onFire=Boolean(streak)&&theme.winner!=='draw';return{white:scores[0],black:scores[1],...theme,onFire,visualEffect:onFire?'fire':theme.effect}}
 const api={resultPresentation,featuredMatch,standingsAtRound,rankHistory,standings,seasonProgress,following,resultTheme,clubColors,idealEight,fixtures,clubs,calendar,dateLabel,externalFixture};if(typeof module==='object'&&module.exports)module.exports=api;else root.CMCExperience=api;
})(typeof window!=='undefined'?window:globalThis);
