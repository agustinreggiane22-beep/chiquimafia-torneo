/* Shared, decorative result effects. Scores, voting and links remain real HTML. */
(function(root){'use strict';
function select(match){if(!match?.played||!Number.isFinite(match.whiteGoals)||!Number.isFinite(match.blackGoals))return null;const difference=Math.abs(match.whiteGoals-match.blackGoals);return difference===0?'smoke':difference<=2?'fire':'ice'}
if(typeof module==='object'&&module.exports){module.exports={select};return}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),controllers=new Map();let frame=0,last=0,time=0;
const random=n=>{const a=Math.sin(n*131.27+18.34)*7231.83;return a-Math.floor(a)},dots=Array.from({length:42},(_,i)=>({x:random(i+1),y:random(i+37),r:random(i+83)+.6,phase:random(i+127)*6.28}));
function clear(card){const old=controllers.get(card);if(old){old.resize.disconnect();old.observer.disconnect();controllers.delete(card)}card?.querySelectorAll(':scope>.match-element-canvas,:scope>.match-edge-flow').forEach(e=>e.remove());card?.querySelectorAll('.match-element-button').forEach(e=>e.classList.remove('match-element-button'));if(card){card.classList.remove('match-element-card');delete card.dataset.matchEffect;delete card.dataset.effectPaused}}
function measure(c){const r=c.card.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);c.w=Math.max(1,r.width);c.h=Math.max(1,r.height);c.canvas.width=Math.ceil(c.w*dpr);c.canvas.height=Math.ceil(c.h*dpr);c.ctx.setTransform(dpr,0,0,dpr,0,0);const link=c.card.querySelector('.match-element-button');if(link){const b=link.getBoundingClientRect();c.button=b.width>0&&b.height>0?{x:b.x-r.x,y:b.y-r.y,w:b.width,h:b.height}:null}else c.button=null;paint(c)}
function smoke(ctx,x,y,r,alpha){const cloud=ctx.createRadialGradient(x,y,r*.05,x,y,r);cloud.addColorStop(0,`rgba(230,239,246,${alpha})`);cloud.addColorStop(.42,`rgba(203,218,231,${alpha*.4})`);cloud.addColorStop(1,'rgba(190,213,230,0)');ctx.fillStyle=cloud;ctx.fillRect(x-r,y-r,r*2,r*2)}
function ringPoint(rect,phase){const a=phase*Math.PI*2;return{x:rect.x+rect.w/2+Math.cos(a)*(rect.w/2+3),y:rect.y+rect.h/2+Math.sin(a)*(rect.h/2+2)}}
function paint(c){const {ctx,w,h,theme,button}=c;ctx.clearRect(0,0,w,h);const unit=Math.max(.5,w/520);
 for(let i=0;i<dots.length;i++){const p=dots[i],progress=(p.y+time*(theme==='smoke'?.014:.027))%1,edge=p.x<.5?p.x*.17:1-(1-p.x)*.17,x=w*edge+Math.sin(time*.65+p.phase)*5*unit,y=h*(theme==='ice'?progress:1-progress);
  if(theme==='smoke'){if(i<22)smoke(ctx,x,y,(18+p.r*23)*unit,.045+.018*Math.sin(time+p.phase))}
  else if(theme==='fire'){ctx.fillStyle=`rgba(255,${Math.round(125+p.x*100)},49,${Math.sin(progress*Math.PI)*.72})`;ctx.beginPath();ctx.ellipse(x,y,p.r*unit,p.r*2*unit,.25,0,Math.PI*2);ctx.fill()}
  else{ctx.fillStyle=`rgba(250,255,255,${.2+Math.sin(progress*Math.PI)*.6})`;ctx.beginPath();ctx.arc((p.x*w+Math.sin(time*.3+p.phase)*9+w)%w,y,p.r*unit,0,Math.PI*2);ctx.fill()}
 }
 if(button){ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.roundRect(button.x+3,button.y+3,Math.max(1,button.w-6),Math.max(1,button.h-6),Math.max(1,button.h/2-3));ctx.clip('evenodd');
  for(let i=0;i<26;i++){const phase=(i/26+time*(theme==='smoke'?.016:.025))%1,p=ringPoint(button,phase),beat=.5+.5*Math.sin(time*1.9+i*1.7);
   if(theme==='smoke')smoke(ctx,p.x+Math.sin(time*.4+i)*4,p.y-5-beat*6,(12+beat*12)*unit,.13);
   else if(theme==='fire'){const r=(7+beat*7)*unit,g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y-r*.3,r);g.addColorStop(0,'#fff0aeb3');g.addColorStop(.27,'#ff9a2a9c');g.addColorStop(1,'#ff4e0000');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r*1.3,r*2,r*2.4)}
   else if(i%2===0){ctx.strokeStyle='#e9ffffc4';ctx.lineWidth=1*unit;ctx.beginPath();ctx.moveTo(p.x-3*unit,p.y);ctx.lineTo(p.x,p.y+(4+beat*5)*unit);ctx.lineTo(p.x+2*unit,p.y);ctx.stroke()}
  }ctx.restore();
 }
}
function tick(stamp){frame=0;const animate=!document.hidden;if(!last||stamp-last>=1000/24){if(last)time+=Math.min((stamp-last)/1000,.1);last=stamp;for(const [card,c]of controllers){if(!card.isConnected){clear(card);continue}if(animate&&c.visible&&!c.paused&&!reduced.matches&&!card.hidden&&card.getClientRects().length)paint(c)}}if(animate&&[...controllers.values()].some(c=>c.visible&&!c.paused&&!reduced.matches))frame=requestAnimationFrame(tick)}
function resume(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(!document.hidden&&[...controllers.values()].some(c=>c.visible&&!c.paused&&!reduced.matches))frame=requestAnimationFrame(tick)}
function apply(card,theme,options={}){if(!card)return;const old=controllers.get(card);if(!['fire','ice','smoke'].includes(theme)){clear(card);return}if(old&&old.theme===theme&&old.canvas.parentElement===card){measure(old);return}clear(card);card.classList.add('match-element-card');card.dataset.matchEffect=theme;card.dataset.effectPaused=String(Boolean(options.paused));const flow=document.createElement('div');flow.className='match-edge-flow';flow.setAttribute('aria-hidden','true');const canvas=document.createElement('canvas');canvas.className='match-element-canvas';canvas.setAttribute('aria-hidden','true');card.append(flow,canvas);card.querySelectorAll('.featured-button,.match-link,.mini-match-link,.recent-match-link-label').forEach(link=>link.classList.add('match-element-button'));const c={card,canvas,ctx:canvas.getContext('2d'),theme,w:1,h:1,button:null,visible:true,paused:Boolean(options.paused)};c.resize=new ResizeObserver(()=>measure(c));c.observer=new IntersectionObserver(([e])=>{c.visible=e.isIntersecting;resume()},{rootMargin:'80px'});controllers.set(card,c);c.resize.observe(card);c.observer.observe(card);measure(c);resume()}
function pause(card,value){const c=controllers.get(card);if(!c)return;c.paused=value;card.dataset.effectPaused=String(value);resume()}
reduced.addEventListener('change',()=>{for(const c of controllers.values())paint(c);resume()});document.addEventListener('visibilitychange',resume);root.ChiquiMatchEffects={apply,clear,pause,select};
})(typeof window!=='undefined'?window:globalThis);
