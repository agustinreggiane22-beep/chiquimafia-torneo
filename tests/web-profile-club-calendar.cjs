// Calendar is intentionally CMC-only; player preferences are local until Google accounts connect.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{createBackend}=require('./apps-script-harness.cjs');
(async()=>{
 const b=createBackend(),players=Array.from({length:16},(_,i)=>'P'+i);
 for(const name of players)b.call('addPlayer',{pin:'test-pin',name});
 b.run('activarCalificaciones');
 b.call('saveLineup',{pin:'test-pin',item:{matchNumber:1,date:'2026-10-03',white:players.slice(0,8),black:players.slice(8)}});
 b.call('saveResult',{pin:'test-pin',item:{matchNumber:1,whiteGoals:0,blackGoals:0,scorers:[]}});
 let closed=false,numberRated=16;
 const state=()=>{const s=b.state();s.matchRecords[0].closed=closed;s.matchRecords[0].ratings=players.slice(0,numberRated).map((player,i)=>({player,average:9-i*.2,count:7}));return s};
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),calls=[],errors=[];
 await p.addInitScript(()=>{Object.defineProperty(window,'ChiquiPlayerAges',{configurable:true,get:()=>window.__ages,set:v=>{window.__ages={...v,today:()=> '2027-01-19'}}})});p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://script.google.com/**',r=>{if(r.request().method()==='GET')return r.fulfill({json:state()});const body=JSON.parse(r.request().postData());calls.push(body);let reply=b.call(body.action,body);if(body.action==='listMatchRecords')reply={...reply,items:state().matchRecords};return r.fulfill({json:reply})});
 const ready=()=>p.waitForFunction(()=>window.chiquiInitialReady?.ok&&!document.documentElement.classList.contains('boot-loading'));
 await p.goto('http://localhost:8120/#inicio');await ready();
 assert(await p.locator('#homeTeamOfWeekCard').isHidden(),'no early team while voting is open');
 assert.equal(await p.locator('#webTeamOfWeek button').count(),0);
 closed=true;numberRated=7;await p.reload();await ready();assert(await p.locator('#homeTeamOfWeekCard').isHidden(),'not enough rated players');
 numberRated=16;await p.reload();await ready();
 assert(await p.locator('#homeTeamOfWeekCard').isVisible());assert.equal(await p.locator('#homeTeamOfWeek button').count(),8);
 assert.equal(await p.locator('#homeTeamOfWeek').innerHTML(),await p.locator('#webTeamOfWeek').innerHTML());
 await p.locator('#homeTeamOfWeek button').first().click();assert.match(await p.locator('#playerProfileTitle').textContent(),/^P0$/);await p.locator('#closePlayerProfile').click();
 await p.evaluate(()=>ChiquiNavigation.open('estadisticas'));
 assert(await p.evaluate(()=>{const s=document.querySelector('#estadisticas');return s.querySelector('#statHighlights').compareDocumentPosition(s.querySelector('#webTeamOfWeekCard'))&Node.DOCUMENT_POSITION_FOLLOWING&&s.querySelector('#webTeamOfWeekCard').compareDocumentPosition(s.querySelector('.top5-grid'))&Node.DOCUMENT_POSITION_FOLLOWING}));
 assert.equal(await p.locator('#matchRatingsSummary,#publicMatchRatings').count(),0);
 assert(!/provisorio/i.test(await p.locator('#webTeamOfWeekCard').textContent()));
 await p.evaluate(()=>ChiquiNavigation.open('mi-perfil'));await p.locator('#profilePlayerSelect').selectOption('p0');await p.locator('#openSelectedProfile').click();
 assert.equal(await p.locator('#myProfileContent .profile-match-notes>div').count(),1);assert.match(await p.locator('#myProfileContent .profile-match-notes').textContent(),/Fecha 1.*9,0/);
 assert.equal(await p.locator('#profileAge').count(),0);await p.locator('#profileRole').selectOption('midfielder');await p.locator('#profileSecondaryRole').selectOption('forward');await p.locator('#playerDetailsForm button').click();
 assert.match(await p.locator('.profile-details-status').textContent(),/guardados en este navegador/);
 await p.reload();await ready();assert.equal(await p.locator('#profileAge').count(),0);assert.equal(await p.locator('#profileRole').inputValue(),'midfielder');assert.equal(await p.locator('#profileSecondaryRole').inputValue(),'forward');
 await p.locator('#profileSecondaryRole').selectOption('midfielder');await p.locator('#playerDetailsForm button').click();assert.match(await p.locator('.profile-details-status').textContent(),/diferente/);assert.equal(await p.evaluate(()=>ChiquiPlayerDetails.get('P0').secondaryRole),'forward');
 await p.evaluate(()=>ChiquiNavigation.open('clasificacion'));await p.locator('[data-torneo-tab=calendar]').click();await p.locator('#tournamentMonth').selectOption('2026-10');
 assert.equal(await p.locator('#calendarClubOne,#calendarClubTwo,.calendar-club-settings,.calendar-club-games').count(),0);
 assert.equal(calls.filter(c=>/Club|News/.test(c.action)).length,0);assert(await p.locator('.calendar-day.has-match.is-saturday').count()>0);
 await p.evaluate(()=>ChiquiNavigation.open('administracion'));await p.locator('#adminPin').fill('test-pin');await p.locator('#adminLoginForm button').click();await p.waitForFunction(()=>!document.querySelector('#adminPanel').hidden&&document.querySelectorAll('.generator-player').length===16);
 assert.equal(await p.locator('.generator-player[data-name=P0] .generator-role').inputValue(),'midfielder');
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:844});for(const id of ['inicio','estadisticas','mi-perfil','clasificacion']){await p.evaluate(id=>ChiquiNavigation.open(id),id);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+id+' '+width)}}
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>ChiquiNavigation.open('inicio'));await p.locator('#homeTeamOfWeekCard').screenshot({path:'/workspace/artifacts/WEB-equipo-confirmado-inicio.png'});await p.evaluate(()=>ChiquiNavigation.open('mi-perfil'));await p.screenshot({path:'/workspace/artifacts/WEB-edad-posiciones.png',fullPage:true});
 assert.deepEqual(errors,[]);assert(!calls.some(c=>/^save|^vote|^delete/.test(c.action)));
 console.log('PASS: closed-only ideal eight on Home and Stats, no incomplete teams, clickable profiles, correct Stats order, match notes only in profiles, positions persist locally without asking for age, validation, generator reads preferred role, CMC-only Saturday calendar, no club requests, four widths; no official writes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
