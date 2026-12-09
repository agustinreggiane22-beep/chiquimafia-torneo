(function(){
 'use strict';
 const root=document.documentElement,start=Date.parse('2026-12-01T03:00:00Z'),end=Date.parse('2027-01-02T03:00:00Z');let timer;
 // These UTC instants are midnight in Argentina, including all of January 1.
 function refresh(){
  clearTimeout(timer);
  const now=Number(window.ChiquiGoals?.serverTime?.()??Date.now()),active=now>=start&&now<end;
  const changed=root.hasAttribute('data-christmas')!==active;root.toggleAttribute('data-christmas',active);
  if(changed)window.dispatchEvent?.(new Event('chiqui:christmas'));
  if(!document.hidden&&now<end){const boundary=now<start?start:end;timer=setTimeout(refresh,Math.min(60000,Math.max(1,boundary-now)))}
 }
 window.ChiquiChristmas={refresh,active:()=>root.hasAttribute('data-christmas')};
 window.addEventListener('chiqui:state',refresh);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);refresh();
})();
