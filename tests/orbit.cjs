const test=require('./drive.cjs');
const assert=require('node:assert/strict');
async function run(page,file,engine){
 page.setDefaultTimeout(5500);
 const get=s=>page.locator(s);
 const click=s=>get(s).click();
 // Observe real playback requests, including the first interaction on a deep link.
 await page.addInitScript(()=>{
  window.played=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   start.apply(this,args);
   const clip=[...decoded].find(([,buffer])=>this.buffer===buffer);
   if(clip)played.push(clip[0]);
  };
 });
 const played=()=>page.evaluate(()=>window.played);
 await page.goto(file+'#desktop');
 await click('#popShortcut');
 assert.deepEqual(await played(),[]);
 assert(await get('#window').isHidden());
 await page.keyboard.press('Enter');
 await get('#orbitApp:visible').waitFor();
 await page.keyboard.press('Space');
 await page.waitForFunction(()=>Number(document.querySelector('.opScore').textContent)>0);
 assert.deepEqual(await played(),['tap','launch','match']);
 const points=await get('.opScore').textContent();
 await click('.opGuide');assert.equal(await get('.opGuide').getAttribute('aria-pressed'),'false');
 await click('#bar [data-do=closeWindow]');
 assert(await get('#window').isHidden());
 await get('#popShortcut').dblclick();
 assert.equal(await get('.opScore').textContent(),points);
 await click('.opReset');await click('#dialog .primary');
 assert.equal(await get('.opScore').textContent(),'000000');
 assert.equal(await get('.opBest').textContent(),points);
 const beforeMute=await played();
 assert.deepEqual(beforeMute,['tap','launch','match','tap','tap']);
 await page.setViewportSize({width:360,height:640});
 await click('.volume');
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'false');
 assert(await page.evaluate(()=>voices.size===0));
 const box=await get('#orbitApp canvas').boundingBox();
 await page.mouse.click(box.x+box.width*.24,box.y+box.height*.4);
 await page.waitForFunction(()=>document.querySelector('.opCount').innerText==='33');
 assert((await get('#window').boundingBox()).height<=610);
 await page.waitForFunction(()=>document.querySelector('.opNote').textContent!=='Aim and fire. Match three of the same kind.');
 assert.deepEqual(await played(),beforeMute);
 await click('.volume');
 assert.equal(await get('#controlStrip [data-do=sound]').getAttribute('aria-pressed'),'true');
 await page.goto(file+'?bank#orbit');
 for(let n=0;n<14;n++)await page.keyboard.press('ArrowRight');
 assert.deepEqual(await played(),[]);
 await page.keyboard.press('Space');
 await page.waitForFunction(()=>window.played.length>=3);
 assert.deepEqual(await played(),['launch','bank','knock']);
 await page.goto(file+'?replay#desktop');
 await page.emulateMedia({reducedMotion:'reduce'});
 // A repeatable source of colors and three winning runs, including bank shots.
 await page.evaluate(()=>{let i=0;Math.random=()=>[.63,.17,.4,.93,.06,.54,.8][i++%7]});
 await page.goto(file+'?replay#orbit');
 await get('#orbitApp:visible').waitFor();
 const rounds=[
  [-33,24,-30,6,21,-30,-24,-45,-54],
  [3,3,-3,-30,-3,30,-33,-30,-36,-30,-42,-42,0,-66,-42,-69,-57,-45],
  [45,6,3,-30,-6,-30,0,30,18,-9,-33,-30,-48,18,9,-3,-45,0,-60,-6,-60,-24]
 ];
 for(const [n,moves] of rounds.entries()){
  assert.match(await get('.opStage').textContent(),new RegExp('^'+(n+1)));
  await page.evaluate(moves=>{
   const root=document.querySelector('#orbitApp');
   const hit=key=>root.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
   let aim=0;
   for(const target of moves){
    while(target!==aim){const right=target>aim;hit(right?'ArrowRight':'ArrowLeft');aim+=right?3:-3}
    hit(' ');
   }
  },moves);
  // The final card stays hidden while the scoreboard resolves its offline fallback.
  await get('.opCard').waitFor({state:'visible'});
  assert.equal(await get('.opContinue').textContent(),n<2?'Next Orbit':'Play Again');
  await click('.opContinue');
 }
 assert(Number(await get('.opBest').textContent())>6000);
 assert((await played()).includes('drop'));
 assert((await played()).includes('sparkle'));
 // Audio can be unavailable or disabled by the browser. Shots must still count.
 await page.addInitScript(()=>{window.AudioContext=window.webkitAudioContext=undefined});
 await page.goto(file+'?silent#orbit');
 await click('.opShoot');
 assert(Number(await get('.opScore').textContent())>0);
 assert.deepEqual(await played(),[]);
 console.log(engine,'passed launch, banking and match sounds, mute, silent play, restart, mobile aiming, all three boards and replay');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
