(function(root){
 'use strict';
 // Longitude/latitude sphere, UVs follow the equirectangular Earth texture.
 function buildSphere(segments=64,rings=40){
  const data=[];
  function point(i,j){const u=i/segments,v=j/rings,lon=u*Math.PI*2-Math.PI,lat=v*Math.PI-Math.PI/2,c=Math.cos(lat);return[c*Math.sin(lon),Math.sin(lat),c*Math.cos(lon),u,v]}
  function tri(a,b,c){data.push(...a,...b,...c)}
  for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){const a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1);if(j>0)tri(a,b,c);if(j<rings-1)tri(b,d,c)}
  return{data:new Float32Array(data),segments,rings,vertices:data.length/5};
 }
 const api={buildSphere};if(typeof module==='object'&&module.exports)module.exports=api;else root.ChiquiEarthGeometry=api;
})(typeof window!=='undefined'?window:globalThis);
