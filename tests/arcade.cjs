const test=require('./drive.cjs');
const assert=require('node:assert/strict');

async function run(page,url,engine){
 const net=[];
 page.on('request',req=>{if(req.url().startsWith('http'))net.push(req.url())});
 page.setDefaultTimeout(5000);
 await page.goto(url+'#arcade');
 const click=s=>page.locator(s).click();
 const act=a=>click((a==='new'?'#arcadeFoot':'#arcadeApp')+' [data-do="arc_'+a+'"]:visible');
 const game=a=>click('.gameLinks [data-do="arc_'+a+'"]');
 const screen=id=>page.locator('#arcadeApp[data-page="'+id+'"]:visible').waitFor();
 await screen('home');
 assert.equal(await page.locator('.gameLinks button').count(),6);
 await act('links');
 assert.equal(await page.locator('dialog a[target=_blank]').count(),5);
 await click('dialog .primary');
 await game('stand');
 await act('more');await act('higher');
 assert.equal(await page.locator('.standAdjust strong').first().innerText(),'14');
 await act('back');await screen('home');await act('forward');await screen('stand');
 await act('sell');
 assert(await page.evaluate(()=>{
  const s=arcade.saves.stand;
  return s.cash===1000-14*25+s.days[0].sold*125&&s.closed;
 }));
 for(let i=1;i<5;i++){await act('nextDay');await act('sell')}
 assert.equal(await page.evaluate(()=>arcade.saves.stand.days.length),5);
 await act('replay');await act('home');

 await game('moon');await act('fly');
 await page.keyboard.down('ArrowRight');
 await page.waitForFunction(()=>arcade.saves.moon.vx>0);
 await page.keyboard.up('ArrowRight');
 await click('#appmenu');await click('#menu [data-do=reader]');
 await click('#readingFoot [data-do=arcade]');
 await screen('moon');
 assert.match(await page.locator('.flightNotice').innerText(),/paused/);
 await page.keyboard.press('p');
 await page.locator('[data-thrust=up]').hover();
 await page.mouse.down();
 await page.waitForFunction(()=>arcade.saves.moon.fuel<99);
 await page.mouse.up();
 await page.waitForFunction(()=>arcade.saves.moon.held.size===0);
 await act('pause');
 await act('new');await click('dialog .primary');
 assert.equal(await page.evaluate(()=>arcade.saves.moon.mode),'ready');
 // Exercise the integrator at a fixed timestep with steering, braking and free fall.
 assert.deepEqual(await page.evaluate(()=>mailRoutes.map((r,i)=>{
  const f=newFlight(i),drop=newFlight(i);f.mode=drop.mode='flying';
  for(let k=0;k<1200&&f.mode==='flying';k++){
   f.held.clear();
   const error=(r.pad-f.x)*1.5-f.vx;
   if(Math.abs(error)>3)f.held.add(error<0?'left':'right');
   if(f.vy>(f.y>340?36:68))f.held.add('up');
   stepFlight(f,.01);
   if(drop.mode==='flying')stepFlight(drop,.01);
  }
  return f.mode==='safe'&&f.fuel>0&&drop.mode==='crash';
 })),[true,true,true]);
 await page.keyboard.press('Escape');await game('glow');
 await act('tile0');
 if(await page.locator('[data-do=arc_hint]').count())await act('hint');
 for(let level=0;level<4;level++){
  const result=await page.evaluate(()=>{
   const g=arcade.saves.glow;
   for(let i=0;i<g.tiles.length&&!g.won;i++){
    for(let j=0;j<3&&g.tiles[i]!==g.plan[i]&&!g.won;j++)document.querySelector('[data-do=arc_tile'+i+']').click();
   }
   return document.querySelectorAll('.wireGrid .lit').length;
  });
  assert.equal(result,(level+3)**2);
  if(level<3)await act('nextGrid');
 }
 await act('home');await game('hike');
 await page.keyboard.press('ArrowRight');await act('undo');
 for(let level=0;level<5;level++){
  assert(await page.evaluate(level=>{
   for(const tile of hikeTrails[level].slice(1))document.querySelector('[data-do=arc_step'+tile+']').click();
   return arcade.saves.hike.won;
  },level));
  if(level<4)await act('nextHike');
 }
 await act('home');await game('sums');
 for(let round=0;round<4;round++){
  const count=await page.evaluate(()=>{
   const s=arcade.saves.sums;
   for(let n=0;n<10;n++){
    const i=s.balls.findIndex(Boolean),j=s.balls.findIndex((v,k)=>i!==k&&v+s.balls[i]===s.target);
    for(const ball of [i,j])document.querySelector('[data-do=arc_pop'+ball+']').click();
   }
   return s.moves;
  });
  assert.equal(count,10);
  if(round<3)await act('nextSums');
 }
 await act('home');await game('flags');
 await act('check');
 assert.match(await page.locator('.puzzleInfo').innerText(),/Too few/);
 for(const [level,amount] of [6,4,9,10,8,7].entries()){
  await page.evaluate(amount=>{for(let i=0;i<amount;i++)document.querySelector('[data-do=arc_dye_'+i+']').click()},amount);
  await act('check');assert.match(await page.locator('.puzzleInfo').innerText(),/approved/);
  if(level<5)await act('nextFlag');
 }
 await act('home');await act('random');
 assert.notEqual(await page.locator('#arcadeApp').getAttribute('data-page'),'home');
 await click('#bar [data-do=closeWindow]');
 await page.setViewportSize({width:320,height:568});
 await page.locator('#arcShortcut').dblclick();await screen('home');
 for(const [width,height] of [[320,568],[390,844],[740,390],[1024,768]]){
  await page.setViewportSize({width,height});
  assert(await page.evaluate(()=>{
   const box=arcadeNode.getBoundingClientRect();
   return arcadeFoot.scrollWidth<=arcadeFoot.clientWidth+1 &&
    [...arcadeNode.querySelectorAll('button')].every(b=>{
     const r=b.getBoundingClientRect();
     return r.bottom<=box.bottom+1&&r.right<=box.right+1&&r.width>0;
    });
  }),engine+' arcade layout at '+width);
 }
 assert.deepEqual(net,[]);
 await page.reload();
 assert.deepEqual(await page.evaluate(()=>Object.keys(arcade.saves)),[]);
 console.log(engine,'passed the arcade directory, the six directory games, navigation, session reset and phone layouts');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(error){console.error(engine,error.stack);process.exitCode=1}
}));
