const {chromium}=require('playwright'),assert=require('node:assert/strict'),{createBackend}=require('./apps-script-harness.cjs');
(async()=>{
 const backend=createBackend(),players=['DIEGO','LORIA','NACHO','JOACO','GONZA','AGUSREGGI','BILLO','KEVIN','AXEL','VALEN','PABLO','NICO','AUGUSTO','LAUTY','LUCAS','MATUTE'];
 for(const name of players)backend.call('addPlayer',{pin:'test-pin',name});backend.run('activarCalificaciones');
 for(const [matchNumber,date]of [[1,'2026-10-03'],[2,'2026-10-10']]){backend.call('saveLineup',{pin:'test-pin',item:{matchNumber,date,white:players.slice(0,8),black:players.slice(8)}});backend.call('saveResult',{pin:'test-pin',item:{matchNumber,whiteGoals:0,blackGoals:0,scorers:[]}})}
 let closed=false,progress=[{player:'DIEGO',share:9/32},{player:'LORIA',share:6/32},{player:'NACHO',share:5/32}];
 const enhance=s=>{s.serverNow=new Date().toISOString();s.matchRecords.forEach(r=>{r.closed=r.matchNumber===1||closed;r.opensAt=new Date(Date.now()-3600000).toISOString();r.closesAt=new Date(Date.now()+86400000).toISOString();r.voteProgress=r.matchNumber===2?progress:[];r.ratings=players.map((player,i)=>({player,average:9-i*.2,count:7}));r.mvpAwards=r.closed?[{player:r.matchNumber===1?'NACHO':'LORIA',points:1}]:[];r.scorers=[{player:'DIEGO',goals:r.matchNumber===1?3:5}];r.assists=[{player:'LORIA',assists:r.matchNumber===1?1:2}]});return s};
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),calls=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://script.google.com/**',r=>{if(r.request().method()==='GET')return r.fulfill({json:enhance(backend.state())});const body=JSON.parse(r.request().postData());calls.push(body.action);const reply=backend.call(body.action,body);if(body.action==='listMatchRecords'){reply.items=enhance(backend.state()).matchRecords;reply.serverNow=new Date().toISOString()}return r.fulfill({json:reply})});
 await p.goto('http://localhost:8120/#inicio');await p.waitForFunction(()=>window.chiquiInitialReady?.ok&&!document.documentElement.classList.contains('boot-loading'));
 assert(await p.locator('#featuredMatch').isHidden());assert.equal(await p.locator('#recentResultCard .recent-mvp-progress').count(),1);
 assert.match(await p.locator('.recent-mvp-progress').textContent(),/DIEGO · 45 %/);
 assert.equal(await p.locator('#homeTeamOfWeekStatus').textContent(),'Fecha 1 · Votación cerrada');
 assert.match(await p.locator('#homeTeamOfWeekAwards').textContent(),/MVPNACHO/);assert.match(await p.locator('#homeTeamOfWeekAwards').textContent(),/DIEGO · 3/);assert.match(await p.locator('#homeTeamOfWeekAwards').textContent(),/LORIA · 1/);
 const row=await p.locator('.home-info-grid').evaluate(e=>[...e.children].map(n=>({x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,width:n.getBoundingClientRect().width})));assert(row[0].x<row[1].x);assert(Math.abs(row[0].y-row[1].y)<2);
 await p.locator('.home-info-grid').evaluate(e=>e.scrollIntoView({block:'start'}));await p.locator('.home-info-grid').screenshot({path:'/workspace/artifacts/WEB-porcentaje-cuadrito.png'});
 progress=[{player:'DIEGO',share:.125},{player:'LORIA',share:.125}];await p.evaluate(()=>ChiquiVoting.refresh());assert.match(await p.locator('.recent-mvp-progress').textContent(),/Empate/);assert.match(await p.locator('.recent-mvp-progress').textContent(),/DIEGO y LORIA · 50 %/);
 progress=[];await p.evaluate(()=>ChiquiVoting.refresh());assert.match(await p.locator('.recent-mvp-progress').textContent(),/Todavía sin votos/);assert(!/\d+\s*%/.test(await p.locator('.recent-mvp-progress').textContent()));
 closed=true;await p.evaluate(()=>ChiquiVoting.refresh());assert.equal(await p.locator('.recent-mvp-progress').count(),0);assert.equal(await p.locator('.recent-vote-track').count(),0);assert.equal(await p.locator('#homeTeamOfWeekStatus').textContent(),'Fecha 2 · Votación cerrada');assert.match(await p.locator('#homeTeamOfWeekAwards').textContent(),/DIEGO · 5/);assert.match(await p.locator('#homeTeamOfWeekAwards').textContent(),/LORIA · 2/);
 assert.equal(await p.locator('#homeTeamOfWeek button').count(),8);await p.locator('#homeTeamOfWeekCard').screenshot({path:'/workspace/artifacts/WEB-equipo-con-premios.png'});
 // Existing small-card rerenders and state refreshes must never duplicate or lose the summary.
 closed=false;progress=[{player:'DIEGO',share:.25}];await p.evaluate(()=>ChiquiVoting.refresh());await p.evaluate(()=>{document.querySelector('.recent-mvp-progress').remove();window.dispatchEvent(new Event('chiqui:recent-result-rendered'))});assert.equal(await p.locator('.recent-mvp-progress').count(),1);
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);assert(await p.locator('#recentResultCard').evaluate(e=>e.scrollWidth<=e.clientWidth));assert(await p.locator('#homeTeamOfWeekCard').evaluate(e=>e.scrollWidth<=e.clientWidth))}
 assert.deepEqual(errors,[]);assert(!calls.some(a=>/^vote|^save|^delete|listMvpVotes/.test(a)));
 console.log('PASS: anonymous leader percentage in existing small result beside fund, valid received-vote denominator, tie/zero/closed states, eight with same-match awards, no duplicate large regular result, four widths; no official writes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
