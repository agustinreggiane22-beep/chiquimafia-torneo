/* Dismissible release notice. Completing a profile never gates navigation or voting. */
(function(){'use strict';
const notice=document.getElementById('siteUpdatesNotice');if(!notice)return;
const release='home-top3-profile-20270107',preview=new URLSearchParams(location.search).get('prueba')==='calificaciones',storageKey=preview?'chiquimafia_preview_updates_seen_v1':'chiquimafia_updates_seen_v1';let dismissed=false;
function seen(){try{return dismissed||localStorage.getItem(storageKey)===release}catch{return dismissed}}
function hide(){dismissed=true;notice.hidden=true;try{localStorage.setItem(storageKey,release)}catch{}}
function show(manual=false){if(!window.chiquiInitialReady?.ok||document.documentElement.classList.contains('boot-loading'))return;if(!manual&&(preview||seen()))return;notice.hidden=false;if(manual)notice.scrollIntoView({block:'start',behavior:'instant'})}
document.getElementById('dismissSiteUpdates').onclick=hide;
document.getElementById('updatesGoToProfile').onclick=()=>{hide();window.ChiquiNavigation?.open('mi-perfil');const input=document.getElementById('profileRole')||document.getElementById('profilePlayerSelect');input?.focus({preventScroll:true})};
document.getElementById('openSiteUpdates').onclick=()=>show(true);
window.addEventListener('chiqui:page-visible',()=>show());window.addEventListener('chiqui:boot-complete',()=>show());
window.addEventListener('chiqui:player-details-updated',event=>{if(event.detail?.role)hide()});
show();
})();
