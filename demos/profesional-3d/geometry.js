(function(root){
 'use strict';
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/Math.hypot(...a)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
 function build(divisions=3){
  const p=(1+Math.sqrt(5))/2,vertices=[[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]].map(unit),triangles=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],neighbors=vertices.map(()=>new Set());
  triangles.forEach(f=>f.forEach((a,i)=>{neighbors[a].add(f[(i+1)%3]);neighbors[a].add(f[(i+2)%3])}));
  const near=(a,b)=>unit(mix(vertices[a],vertices[b],1/3)),panels=[];
  vertices.forEach((normal,i)=>{const points=[...neighbors[i]].map(j=>near(i,j)),center=unit(points.reduce(add,[0,0,0])),axis=unit(sub(points[0],mul(center,dot(points[0],center)))),other=cross(center,axis);points.sort((a,b)=>Math.atan2(dot(a,other),dot(a,axis))-Math.atan2(dot(b,other),dot(b,axis)));panels.push({points,dark:true})});
  triangles.forEach(([a,b,c])=>panels.push({points:[near(a,b),near(b,a),near(b,c),near(c,b),near(c,a),near(a,c)],dark:false}));
  const output=[],gold=[.54,.40,.18],ivory=[.94,.93,.87],navy=[.035,.055,.085];
  function triangle(a,b,c,color,radius){
   const point=(i,j)=>unit(add(add(mul(a,1-(i+j)/divisions),mul(b,i/divisions)),mul(c,j/divisions)));
   function emit(v){output.push(...mul(v,radius),...color)}
   for(let i=0;i<divisions;i++)for(let j=0;j<divisions-i;j++){const p0=point(i,j),p1=point(i+1,j),p2=point(i,j+1);emit(p0);emit(p1);emit(p2);if(i+j<divisions-1){emit(p1);emit(point(i+1,j+1));emit(p2)}}
  }
  for(const panel of panels){let points=panel.points;const center=unit(points.reduce(add,[0,0,0]));if(dot(cross(sub(points[1],points[0]),sub(points[2],points[0])),center)<0)points=points.slice().reverse();for(let i=0;i<points.length;i++){triangle(center,points[i],points[(i+1)%points.length],gold,1);triangle(center,unit(mix(center,points[i],.955)),unit(mix(center,points[(i+1)%points.length],.955)),panel.dark?navy:ivory,1.002)}}
  return{data:new Float32Array(output),panels:panels.length,pentagons:12,hexagons:20};
 }
 const api={build};if(typeof module==='object'&&module.exports)module.exports=api;else root.ChiquiBallGeometry=api;
})(typeof window!=='undefined'?window:globalThis);
