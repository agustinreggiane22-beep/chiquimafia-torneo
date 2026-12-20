/* Optional release dialog; completing the profile never gates a vote. */
(function(){'use strict';
const notice=document.getElementById('siteUpdatesNotice');if(!notice)return;
const sharedEntry=new URLSearchParams(location.search).has('anotar');
const releaseStart='2026-12-18',releaseEnd='2027-01-19',preview=new URLSearchParams(location.search).get('prueba')==='calificaciones';let dismissed=false;
function active(){const day=window.ChiquiPlayerAges?.today()||new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return day>=releaseStart&&day<releaseEnd}
function seen(){return dismissed}
function markSeen(){dismissed=true}
function hide(){markSeen();if(notice.open)notice.close()}
function show(manual=false){document.getElementById('openSiteUpdates').hidden=!active();if(!active()){if(notice.open)notice.close();return}if(!window.chiquiInitialReady?.ok||document.documentElement.classList.contains('boot-loading'))return;if(!manual&&(sharedEntry||preview||seen()))return;if(!notice.open&&!document.querySelector('dialog[open]'))notice.showModal()}
document.getElementById('dismissSiteUpdates').onclick=hide;document.getElementById('closeSiteUpdates').onclick=hide;
notice.addEventListener('cancel',event=>{event.preventDefault();hide()});notice.addEventListener('close',markSeen);
notice.addEventListener('click',event=>{if(event.target!==notice)return;const box=notice.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)hide()});
document.getElementById('updatesGoToProfile').onclick=()=>{hide();window.ChiquiNavigation?.open('mi-perfil');const input=document.getElementById('profileRole')||document.getElementById('profilePlayerSelect');input?.focus({preventScroll:true})};
document.getElementById('openSiteUpdates').onclick=()=>show(true);
window.addEventListener('chiqui:page-visible',()=>show());window.addEventListener('chiqui:boot-complete',()=>show());
setInterval(()=>{if(!active()){document.getElementById('openSiteUpdates').hidden=true;if(notice.open)notice.close()}},60000);
show();
})();
