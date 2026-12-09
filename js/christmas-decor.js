(function(){
 'use strict';
 const root=document.documentElement,cards=[...document.querySelectorAll('#seasonStatusCard,#featuredMatch,#recentResultCard,.home-info-grid .fund-card')];
 const observer=new MutationObserver(decorate);let watching=false;
 function decorate(){
  if(!root.hasAttribute('data-christmas'))return;
  for(const card of cards){
   if([...card.children].some(child=>child.classList.contains('christmas-card-decor')))continue;
   const layer=document.createElement('div');layer.className='christmas-card-decor';layer.setAttribute('aria-hidden','true');
   const kinds=card.id==='recentResultCard'?['gloves']:card.classList.contains('fund-card')?['boots']:['baubles','ball'];
   for(const kind of kinds){const ornament=document.createElement('span');ornament.className='christmas-ornament';ornament.dataset.kind=kind;layer.append(ornament)}
   card.append(layer);
  }
 }
 function refresh(){
  if(root.hasAttribute('data-christmas')){decorate();if(!watching){cards.forEach(card=>observer.observe(card,{childList:true}));watching=true}}
  else{observer.disconnect();watching=false;cards.forEach(card=>{for(const child of [...card.children])if(child.classList.contains('christmas-card-decor'))child.remove()})}
 }
 window.addEventListener('chiqui:christmas',refresh);window.addEventListener('chiqui:state',refresh);refresh();
})();
