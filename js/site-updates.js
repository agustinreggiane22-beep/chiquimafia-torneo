/* Optional release dialog; completing the profile never gates a vote. */
(function(){'use strict';
const notice=document.getElementById('siteUpdatesNotice');if(!notice)return;
const release='home-top3-position-20270108',preview=new URLSearchParams(location.search).get('prueba')==='calificaciones',storageKey=preview?'chiquimafia_preview_updates_seen_v1':'chiquimafia_updates_seen_v1';let dismissed=false;
function seen(){try{return dismissed||localStorage.getItem(storageKey)===release}catch{return dismissed}}
function markSeen(){dismissed=true;try{localStorage.setItem(storageKey,release)}catch{}}
function hide(){markSeen();if(notice.open)notice.close()}
function show(manual=false){if(!window.chiquiInitialReady?.ok||document.documentElement.classList.contains('boot-loading'))return;if(!manual&&(preview||seen()))return;if(!notice.open&&!document.querySelector('dialog[open]'))notice.showModal()}
document.getElementById('dismissSiteUpdates').onclick=hide;document.getElementById('closeSiteUpdates').onclick=hide;
notice.addEventListener('cancel',event=>{event.preventDefault();hide()});notice.addEventListener('close',markSeen);
notice.addEventListener('click',event=>{if(event.target!==notice)return;const box=notice.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)hide()});
document.getElementById('updatesGoToProfile').onclick=()=>{hide();window.ChiquiNavigation?.open('mi-perfil');const input=document.getElementById('profileRole')||document.getElementById('profilePlayerSelect');input?.focus({preventScroll:true})};
document.getElementById('openSiteUpdates').onclick=()=>show(true);
window.addEventListener('chiqui:page-visible',()=>show());window.addEventListener('chiqui:boot-complete',()=>show());
show();
})();
