const assert=require('node:assert/strict');
const test=require('./drive.cjs');

async function run(page,file,engine){
 page.setDefaultTimeout(6000);
 await page.emulateMedia({reducedMotion:'reduce'});
 const size=(width,height)=>page.setViewportSize({width,height});
 const get=s=>page.locator(s),click=s=>get(s).click();
 const box=id=>get('.desktop [data-do='+id+']').boundingBox();
 const menu=async(key,cmd)=>{
  await click('[data-menu='+key+']');
  await click('#menu [data-do='+cmd+']');
 };
 const boot=async()=>{
  await click('#powerKey');
  await get('#powerScreen').waitFor({state:'hidden'});
 };
 const move=async(id,x,y)=>{
  const b=await box(id),cx=b.x+b.width/2,cy=b.y+b.height/2;
  await page.mouse.move(cx,cy);
  await page.mouse.down();
  await page.mouse.move(x,y,{steps:4});
  await page.mouse.up();
  assert(await get('#window').isHidden());
 };
 const storage=()=>page.evaluate(()=>localStorage.getItem('maplegrove.icons.v1'));
 const large=()=>size(1280,800);
 await large();await page.goto(file);await boot();
 const original=await box('open');
 await click('.volume');
 await move('open',610,300);
 const moved=await box('open');
 assert(moved.x>500);
 await move('open',810,420);
 await menu('edit','undoIcon');
 assert.deepEqual(await box('open'),moved);
 await move('reader',725,300);
 const reader=await box('reader');
 await move('trash',1080,660);
 const trash=await box('trash');
 await move('open',725,300); // rejected overlap
 assert.deepEqual(await box('open'),moved);
 await menu('apple','shutdown');await click('#dialog .primary');
 await page.reload();await boot();
 assert.deepEqual(await box('open'),moved);
 assert.deepEqual(await box('reader'),reader);
 assert.deepEqual(await box('trash'),trash);
 // A fast drop on the Control Strip must leave the last accepted spot intact.
 await move('open',100,765);
 assert.deepEqual(await box('open'),moved);
 const saved=await storage();
 assert.deepEqual(Object.keys(JSON.parse(saved)).sort(),['open','reader','trash']);

 // On a narrower desktop the adjacent aliases would overlap if simply scaled.
 await size(780,600);
 await page.waitForFunction(()=>document.querySelector('#shortcut').getBoundingClientRect().left<450);
 const a=await box('open'),b=await box('reader'),t=await box('trash');
 assert(a.x>220&&a.x+a.width<=b.x);
 assert(t.x+t.width<=780&&t.y+t.height<=600);
 await size(390,844);await page.reload();await boot();
 assert.equal(await get('.desktop button[style*="translate"]').count(),0);
 await large();
 await page.waitForFunction(()=>document.querySelector('#shortcut').getBoundingClientRect().left>500);
 assert.deepEqual(await box('open'),moved);
 assert.deepEqual(await box('reader'),reader);
 assert.equal(await storage(),saved);

 await menu('special','tidy');
 assert.equal(await storage(),null);
 await page.reload();await boot();
 assert.deepEqual(await box('open'),original);
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'false');
 await move('open',430,275);await menu('edit','undoIcon');
 assert.equal(await storage(),null);

 // A malformed position and an unknown icon cannot change the desktop.
 await page.evaluate(()=>localStorage.setItem('maplegrove.icons.v1','{"open":[-1,2],"other":[0,0],"trash":["0.2",0.5]}'));
 await page.reload();await boot();
 assert.deepEqual(await box('open'),original);
 await move('open',600,280);
 assert.deepEqual(Object.keys(JSON.parse(await storage())),['open']);
 // A temporary SimpleText document can share the layout without saving its text.
 await get('.desktop [data-do=writer]').dblclick();
 await get('#writerApp textarea').fill('A private draft');
 await click('[data-write=save]');await click('#bar [data-do=closeWindow]');
 await move('savedStory',905,435);
 const firstStory=await box('savedStory');
 assert(firstStory.x<900&&!JSON.stringify(await page.evaluate(()=>({...localStorage}))).includes('private draft'));
 await page.reload();await boot();
 assert(await get('#savedReport').isHidden());
 await get('.desktop [data-do=writer]').dblclick();await get('#writerApp textarea').fill('New file');
 await click('[data-write=save]');await click('#bar [data-do=closeWindow]');
 assert.deepEqual(await box('savedStory'),firstStory);
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
 await page.reload();await boot();
 await move('open',610,300);
 await menu('apple','shutdown');await click('#dialog .primary');await boot();
 assert.deepEqual(await box('open'),moved);
 await menu('special','tidy');assert.deepEqual(await box('open'),original);
 console.log(engine,'passed icon layout, cold boot, undo, cleanup, resize, invalid and blocked storage');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(e){console.error(engine,e.stack);process.exitCode=1}
}));
