const test=require('./drive.cjs');
const assert=require('node:assert/strict');

async function run(page,file,engine){
 page.setDefaultTimeout(5000);
 await page.emulateMedia({reducedMotion:'reduce'});
 const click=s=>page.locator(s).click();
 const job=id=>click('#dayApp [data-day="'+id+'"]');
 const command=id=>click('[data-do="'+id+'"]:visible');
 const marked=()=>page.locator('#dayApp .dayTask.checked').count();
 const back=async()=>{
  await click('#appmenu');await click('#menu [data-do=day]');
  await page.locator('#dayApp[data-page=notes]:visible').waitFor();
 };
 await page.goto(file+'#day');
 assert.equal(await marked(),0);
 await job('games');await page.locator('#arcadeApp:visible').waitFor();
 await back();await job('lesson');
 await page.keyboard.press('Enter');await command('room');await click('.hot[data-do=choose]');
 await command('course1');await click('.traffic .go');await click('.skybox');await command('complete');
 await back();assert.equal(await marked(),1);
 await job('reader');
 for(const id of ['login','kind0','read','page','page','take'])await command('ar_'+id);
 await click('#dialog .primary');
 for(let i=0;i<5;i++){
  await page.keyboard.press('A');await page.keyboard.press('Enter');
 }
 await back();assert.equal(await marked(),2);
 await job('paint');await click('#paintApp canvas');await back();
 assert.equal(await marked(),3);
 await job('typing');await page.keyboard.type('z');
 assert.match(await page.locator('.dayCue').innerText(),/Try again/);
 await click('[data-letter="a"]');await page.keyboard.type('ll aboard');
 await page.keyboard.press('Escape');assert.equal(await marked(),3);
 await job('typing');await command('shade');await page.keyboard.type('lost');
 await command('shade');await page.keyboard.type('lift offhello moon');
 assert.match(await page.locator('.daySignal').innerText(),/97% accuracy/);
 await click('.dayKeys [data-day=notes]');assert.equal(await marked(),4);
 await page.reload();
 assert.equal(await marked(),4);
 await job('print');
 const sheet=page.locator('#labPrinter img');
 await sheet.waitFor();await sheet.evaluate(img=>img.decode());
 assert.equal(await sheet.getAttribute('alt'),'Computer Lab Day Award');
 await click('#labPrinter .primary');await job('reset');
 await click('#dialog .actions button:first-child');assert.equal(await marked(),4);
 await job('reset');await click('#dialog .primary');
 await page.reload();assert.equal(await marked(),0);

 await page.setViewportSize({width:320,height:568});
 await page.goto(file+'#typing');
 await click('[data-letter="a"]');await click('[data-letter="l"]');
 await click('[data-letter="l"]');await click('[data-letter=" "]');
 assert.match(await page.locator('.dayCue').innerText(),/Press A/);
 for(const view of ['typing','notes']){
  if(view==='notes')await job('notes');
  assert(await page.locator('#dayApp').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 // A browser that blocks storage still has a usable checklist during the visit.
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
 await page.goto(file+'?private#day');
 await job('typing');await page.keyboard.type('all aboardlift offhello moon');
 await page.keyboard.press('Escape');assert.equal(await marked(),1);
 assert.match(await page.locator('.dayStatus').innerText(),/this visit only/);
 await page.reload();assert.equal(await marked(),0);
 console.log(engine,'passed four Lab Day tasks, award preview, persistence, reset and mobile keys');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
