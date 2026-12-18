// Browser regression: real application, simulated shared data and position writes only.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{createBackend}=require('./apps-script-harness.cjs');
(async()=>{
 const b=createBackend({},'2026-12-12T23:00:00Z'),names=['LUCHO','DIEGO','AXEL','NICO','AGUSREGGI','GONZA','JOACOREGGI','LIHUEL','AUGUSTO','PABLO','KEVIN','LAUTY','MATU','LORIA','DARIO','FRANCO'];
 for(const name of names)assert(b.call('addPlayer',{pin:'test-pin',name}).ok);
 assert(b.call('saveLineup',{pin:'test-pin',item:{matchNumber:10,date:'2026-12-12',white:names.slice(0,8),black:names.slice(8)}}).ok);
 b.run('activarCalificaciones');assert(b.call('saveResult',{pin:'test-pin',item:{matchNumber:10,whiteGoals:1,blackGoals:0,scorers:[{player:'DIEGO',team:'white',goals:1}]}}).ok);
 for(const [index,player]of names.entries()){const side=index<8?names.slice(0,8):names.slice(8);assert(b.call('voteMvp',{item:{matchNumber:10,player,candidate:player==='DIEGO'?'LORIA':'DIEGO',ratings:side.filter(p=>p!==player).map((player,i)=>({player,note:7+i%4}))}}).ok)}
 b.setTime('2026-12-18T15:00:00Z');b.run('closeMvpVoting');
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[],badAssets=[],actions=[],navigation=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(new URL(r.url()).hostname==='127.0.0.1'&&r.status()>=400)badAssets.push(r.url())});
  await page.route('https://script.google.com/**',async route=>{const req=route.request();await new Promise(r=>setTimeout(r,200));if(req.method()==='GET')return route.fulfill({json:b.state()});const payload=JSON.parse(req.postData());actions.push(payload.action);assert(/^list/.test(payload.action)||['getBirthdays','savePlayerPosition'].includes(payload.action),'unexpected action: '+payload.action);return route.fulfill({json:b.call(payload.action,payload)})});
  const ready=async()=>{await page.waitForFunction(()=>window.chiquiInitialReady?.ok&&!document.documentElement.classList.contains('boot-loading'));if(await page.locator('#siteUpdatesNotice').isVisible())await page.locator('#dismissSiteUpdates').click()};
  const start=Date.now();await page.goto(process.env.CHIQUI_TEST_URL||'http://127.0.0.1:8120/',{waitUntil:'domcontentloaded'});await ready();const coldMs=Date.now()-start;
  assert(await page.locator('#homeTeamOfWeekCard').isVisible());assert.equal(await page.locator('#homeTeamOfWeek button').count(),8);assert(await page.locator('#featuredMatch').isHidden());assert(await page.locator('#recentResultCard').isVisible());
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   for(const id of ['clasificacion','estadisticas','cargar-goles','mi-perfil','historia','administracion','inicio']){
    const ms=await page.evaluate(async id=>{const t=performance.now();ChiquiNavigation.open(id);await new Promise(requestAnimationFrame);return performance.now()-t},id);navigation.push(ms);
    assert.equal(await page.locator('.page-section:visible').getAttribute('id'),id);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow '+id+' '+width);
   }
  }
  await page.evaluate(()=>ChiquiNavigation.open('clasificacion'));assert.equal(await page.locator('#standingsBody tr').count(),16);assert.equal(await page.locator('[data-torneo-tab]').count(),2);
  await page.locator('[data-torneo-tab="calendar"]').click();assert(await page.locator('#torneoCalendarPanel').isVisible());assert.equal(await page.locator('#calendarClubOne').count(),0);assert((await page.locator('#tournamentMonth option').count())>=12);await page.locator('#tournamentMonth').selectOption('2026-12');assert(await page.locator('#tournamentCalendar [href="#match-10"]').count());
  await page.locator('[data-torneo-tab="general"]').click();assert(await page.locator('#torneoGeneralPanel').isVisible());assert(await page.locator('#torneoCalendarPanel').isHidden());
  await page.evaluate(()=>ChiquiNavigation.open('estadisticas'));assert.equal(await page.locator('.top5-grid>article').count(),5);assert.equal(await page.locator('#webTeamOfWeek button').count(),8);assert(await page.locator('#webTeamOfWeek').evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('.top5-grid'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  await page.evaluate(()=>ChiquiNavigation.open('mi-perfil'));await page.locator('#profilePlayerSelect').selectOption({label:'AGUSREGGI'});await page.locator('#openSelectedProfile').click();assert(await page.locator('#profileRole').isVisible());await page.locator('#profileRole').selectOption('midfielder');await page.locator('#playerDetailsForm button[type=submit]').click();await page.waitForFunction(()=>document.querySelector('.profile-details-status').textContent.includes('todos los dispositivos'));assert.match(await page.locator('.profile-details-status').textContent(),/guardad[oa]/);
  await page.locator('#openRankingTracker').click();assert(await page.locator('#rankingTrackerDialog').isVisible());await page.locator('#trackerMetric').selectOption('average');assert(await page.locator('#rankingTrackerChart svg').count());await page.locator('#trackerCompare').selectOption({label:'DIEGO'});assert.equal(await page.locator('#rankingTrackerChart polyline').count(),2);await page.locator('#closeRankingTracker').click();
  const reload=Date.now();await page.reload({waitUntil:'domcontentloaded'});await ready();const reloadMs=Date.now()-reload;assert.equal(await page.locator('#profilePlayerSelect option:checked').textContent(),'AGUSREGGI');await page.locator('#openSelectedProfile').click();assert.equal(await page.locator('#profileRole').inputValue(),'midfielder');
  assert.equal(actions.filter(a=>a==='savePlayerPosition').length,1);assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);assert(coldMs<10000,'local cold boot');assert(reloadMs<10000,'local reload');assert(Math.max(...navigation)<1000,'screen navigation');
  console.log(JSON.stringify({result:'PASS',coldMs,reloadMs,maxNavigationMs:Math.round(Math.max(...navigation)),simulatedApiDelayMs:200,checks:'7 screens, 4 widths, local assets, closed voting Home, ideal eight, table, calendar, five rankings, profile persistence, graph comparison, no real writes',actions},null,2));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
