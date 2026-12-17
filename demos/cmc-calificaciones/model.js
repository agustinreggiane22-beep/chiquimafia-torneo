(function(root){
 'use strict';
 const source={white:['Gonza','AgusReggi','Valen','Lihuel','Diego','Nacho','Loria','Joaco','Maik'],black:['Nico','Axel','Lucho','Billo','Augusto','Kevin','Lauty','Matute','Elias']};
 const formations={8:[3,3,2]};
 const positions=['Sin definir','Polifuncional','Defensor','Volante','Delantero'];
 function players(size=8){if(!formations[size])throw Error('Formato inválido');return Object.entries(source).flatMap(([team,names])=>{let index=0;return formations[size].flatMap((count,line)=>Array.from({length:count},(_,col)=>{const i=index++;return{onField:true,played:true,id:team+'-'+i,name:names[i],team,role:'Sin definir',line,col,count,index:i}}))})}
 function teammates(roster,voter){const me=roster.find(p=>p.id===voter);return me?roster.filter(p=>p.team===me.team&&p.id!==me.id):[]}
 const validNote=value=>typeof value==='number'&&Number.isFinite(value)&&value>=1&&value<=10&&Number.isInteger(value*2);
 function validate(roster,voter,notes,mvp){
  const me=roster.find(p=>p.id===voter);if(!me)return{ok:false,error:'Elegí el jugador con el que querés probar.'};
  const others=teammates(roster,voter),ids=Object.keys(notes||{});
  if(ids.some(id=>!others.some(p=>p.id===id)))return{ok:false,error:'Solo podés calificar a tus compañeros, sin incluirte.'};
  if(others.some(p=>!validNote(notes?.[p.id])))return{ok:false,error:'Completá todas las notas de tus compañeros antes del MVP.'};
  if(!mvp||mvp===voter||!roster.some(p=>p.id===mvp))return{ok:false,error:'Elegí un MVP del partido. No podés elegirte a vos mismo.'};
  return{ok:true,ballot:{voter,notes:Object.fromEntries(others.map(p=>[p.id,notes[p.id]])),mvp}};
 }
 function baseNote(player){return {Loria:8.8,Diego:8.1,AgusReggi:6.7,Nacho:8.6,Valen:6.4,Gonza:6.3,Joaco:9.1,Lihuel:6.8,Maik:7,Augusto:6.9,Lauty:6.8,Kevin:7.4,Axel:6.1,Lucho:4.8,Nico:6.3,Matute:7.2,Billo:7.1,Elias:5.6}[player.name]}
 function aggregate(roster,ballots=[]){
  const seen=new Set(),result=Object.fromEntries(roster.map(p=>[p.id,{sum:baseNote(p)*5,count:5}]));
  for(const ballot of ballots){if(seen.has(ballot?.voter)||!validate(roster,ballot?.voter,ballot?.notes,ballot?.mvp).ok)continue;seen.add(ballot.voter);for(const [id,note]of Object.entries(ballot.notes)){result[id].sum+=note;result[id].count++}}
  return Object.fromEntries(Object.entries(result).map(([id,value])=>[id,{average:value.sum/value.count,count:value.count}]));
 }
 function average(values){return values.length?values.reduce((sum,n)=>sum+n,0)/values.length:null}
 function reserves(){return [{id:'reserve-maik',name:'Maik'},{id:'reserve-elias',name:'Elias'}]}
 function reserveEntry(value){if(typeof value==='string')return{team:['white','black'].includes(value)?value:'',mode:'rotation',replaces:''};return{team:['white','black'].includes(value?.team)?value.team:'',mode:value?.mode==='replacement'?'replacement':'rotation',replaces:typeof value?.replaces==='string'?value.replaces:''}}
 function participants(appearances={}){
  const starters=players(),added=[],replaced=new Set();
  for(const reserve of reserves()){const entry=reserveEntry(appearances[reserve.id]);if(!entry.team)continue;
   if(entry.mode==='replacement'){if(!entry.replaces)continue;const outgoing=starters.find(p=>p.id===entry.replaces&&p.team===entry.team);if(!outgoing||replaced.has(outgoing.id))throw Error('Elegí un reemplazo distinto y del mismo equipo.');replaced.add(outgoing.id);added.push({...outgoing,id:reserve.id,name:reserve.name,replaced:outgoing.id,played:true,onField:true});}
   else added.push({...reserve,team:entry.team,role:'Suplente',played:true,onField:false,index:8+added.length});
  }
  return starters.filter(p=>!replaced.has(p.id)).concat(added);
 }
 function chooseCaptains(roster,duel=null,random=Math.random){if(duel){for(const team of ['white','black'])if(!roster.some(p=>p.team===team&&p.id===duel[team]))throw Error('Cada capitán del duelo debe jugar en un equipo distinto.');return{white:duel.white,black:duel.black,source:'duel'}}const pair={source:'random'};for(const team of ['white','black']){const options=roster.filter(p=>p.team===team&&p.onField!==false);if(!options.length)throw Error('Falta un equipo.');pair[team]=options[Math.min(options.length-1,Math.floor(random()*options.length))].id}return pair}
 function withPositions(roster,preferences={}){return roster.map(p=>({...p,role:positions.includes(preferences[p.id])?preferences[p.id]:'Sin definir'}))}
 const api={positions,withPositions,reserveEntry,participants,reserves,chooseCaptains,players,teammates,validNote,validate,aggregate,average,formations};if(typeof module==='object'&&module.exports)module.exports=api;else root.CMCRatings=api;
})(typeof window!=='undefined'?window:globalThis);
