const assert=require('node:assert/strict');
const test=require('./drive.cjs');

async function run(page,file,engine){
 page.setDefaultTimeout(4000);
 await page.setViewportSize({width:1254,height:778});
 const get=s=>page.locator(s);
 const icon=a=>get('.desktop [data-do="'+a+'"]');
 const app=async key=>{
  await get('#window[data-app="'+key+'"]:visible').waitFor();
  assert.equal(await get('.canvas:visible,#finderWindow:visible').count(),1);
 };
 const finder=async()=>{
  assert(await get('#window').isHidden());
  assert.equal(await get('#appmenu span').textContent(),'Finder');
  assert.equal(await get('.canvas:not([hidden]),.foot:not([hidden]),#finderWindow:not([hidden])').count(),0);
  assert(!await get('dialog').isVisible());
 };
 const close=async()=>{await get('#bar [data-do=closeWindow]').click();await finder()};
 const menu=async(key,a)=>{
  await get('[data-menu='+key+']').click();
  await get('#menu [data-do='+a+']').click();
 };
 const key=k=>page.keyboard.press(k);
 const drag=async(selector,x,y)=>{
  const b=await get(selector).boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
  await page.mouse.move(x,y,{steps:8});await page.mouse.up();
 };
 await page.goto(file+'#desktop');
 await finder();
 assert.equal(await get('#scene').innerHTML(),'');
 await icon('open').click();await finder();
 assert.equal(await icon('open').getAttribute('aria-pressed'),'true');
 await page.mouse.click(380,312);
 assert.equal(await icon('open').getAttribute('aria-pressed'),'false');
 await icon('reader').click();await key('ArrowDown');
 assert.equal(await icon('arcade').getAttribute('aria-pressed'),'true');
 await key('Enter');await app('arcade');
 await get('.webFeature [data-do=arc_lemon]').click();
 await get('[data-do=arc_sell]').click();
 await icon('open').click();
 assert.equal(await get('#appmenu span').textContent(),'Finder');
 assert.equal(await page.evaluate(()=>arcade.saves.lemon.paused),true);
 assert.equal(await get('#scene').innerHTML(),'');
 await key('Escape');await app('arcade');
 await close();
 await icon('arcade').dblclick();
 assert.equal(await get('#arcadeApp').getAttribute('data-page'),'home');
 await close();
 await icon('drive').dblclick();await app('finder');
 await get('.listing [data-do=folder]').click();
 assert.equal(await get('#bar h1').innerText(),'Macintosh HD');
 await get('[data-menu=file]').hover();
 await page.mouse.down();
 await get('#menu [data-do=openIcon]').hover();
 await page.mouse.up();
 assert.equal(await get('#bar h1').innerText(),'Classroom');
 await menu('utility','asList');
 assert(await get('.listing small').first().isVisible());
 await get('.listing [data-do=reader]').dblclick();await app('reader');
 await get('[data-do=ar_login]').click();
 await close();
 await icon('reader').dblclick();
 assert.equal(await get('#readingApp').getAttribute('data-page'),'menu');
 await menu('file','quit');
 await get('dialog .primary').click();await finder();

 // A drag selects and moves the alias without opening the app.
 const original=await icon('open').boundingBox();
 await drag('#shortcut',320,200);
 await finder();
 assert((await icon('open').boundingBox()).x>200);
 await menu('edit','undoIcon');
 assert.equal((await icon('open').boundingBox()).x,original.x);
 await drag('#shortcut',340,180);
 await menu('special','tidy');
 assert.equal((await icon('open').boundingBox()).x,original.x);
 await icon('open').dblclick();await app('lab');
 const initial=await get('#window').boundingBox();
 const title=await get('#bar h1').boundingBox();
 await drag('#bar h1',title.x+title.width/2-76,initial.y+9);
 const moved=await get('#window').boundingBox();
 assert(Math.abs(moved.x-initial.x+76)<2);
 await get('#bar h1').dblclick();assert(await get('#scene').isHidden());
 await get('#bar h1').dblclick();await app('lab');
 await get('[data-do=zoom]').click();
 assert((await get('#window').boundingBox()).width>moved.width);
 await get('[data-do=zoom]').click();
 assert(Math.abs((await get('#window').boundingBox()).x-moved.x)<2);
 await icon('reader').dblclick();await app('reader');
 await close();
 await icon('open').dblclick();
 assert(Math.abs((await get('#window').boundingBox()).x-moved.x)<2);
 await key('Enter');await close(); // closing during the demo typing must cancel it
 await icon('trash').dblclick();await app('finder');
 assert.match(await get('.finderStatus').innerText(),/empty/);
 await close();
 await icon('open').dblclick();
 assert.equal(await get('#scene').getAttribute('data-view'),'login');
 await close();

 for(const [hash,which] of [['reader','reader'],['arcade','arcade'],['lemonade','arcade'],['school','lab'],['successmaker','lab']]){
  await page.goto(file+'#'+hash);await app(which);
  if(hash==='lemonade')await get('.lemonGame').waitFor();
  if(which==='lab')assert.equal(await get('#scene').getAttribute('data-screen'),hash==='school'?'blue':'violet');
  await close();
 }
 await page.goto(file+'?new#lemonade');await app('arcade');
 assert.equal(await get('#scene').innerHTML(),'');
 await get('[data-do=shade]').click();await close();
 await icon('folder').dblclick();await app('finder');
 assert.equal(await get('#bar h1').innerText(),'Classroom');
 await close();
 await get('#controlStrip [data-do=foldStrip]').click();
 assert(!await get('#controlStrip [data-do=calendar]').isVisible());
 await get('#controlStrip [data-do=foldStrip]').click();
 await get('#controlStrip [data-do=appearance]').click();
 assert.equal(await get('body').getAttribute('data-color'),'Lagoon');

 // Reload through the actual power screen. A desktop choice must never
 // reopen an app or play a sound the user previously switched off.
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(file);
 const boot=async()=>{
  await get('#powerKey').click();
  await get('#powerScreen').waitFor({state:'hidden'});
  await finder();
 };
 const pick=name=>page.getByRole('radio',{name,exact:true}).click();
 const strip=action=>get('#controlStrip [data-do='+action+']').click();
 await pick('Blue Dalmatian');await boot();
 assert.equal(await get('#casePicture').getAttribute('href'),'#paperSpots');
 assert(await get('.casePaper').isVisible());
 await icon('folder').dblclick();await menu('utility','asList');await close();
 await strip('appearance');await strip('calendar');await strip('sound');await strip('foldStrip');
 await page.reload();
 assert.equal(await get('#caseLabel strong').textContent(),'Blue Dalmatian');
 assert.equal(await get('#powerKey').innerText(),'Power On');
 await boot();
 assert(await page.evaluate(()=>!context));
 assert.equal(await get('body').getAttribute('data-color'),'Lagoon');
 assert(await get('.silkPaper').isVisible());
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'false');
 assert.equal(await get('#controlStrip [data-do=sound]').getAttribute('aria-pressed'),'false');
 assert.equal(await get('[data-do=foldStrip]').getAttribute('aria-expanded'),'false');
 assert.match(await get('#clock').innerText(),/2004/);
 await icon('folder').dblclick();
 assert(await get('.listing small').first().isVisible());
 await menu('utility','asIcons');await close();
 await menu('clock','time');await strip('foldStrip');
 await menu('special','matchCase');
 assert(await get('.casePaper').isVisible());
 for(const color of ['Lagoon','Graphite','Violet','Match','Lagoon']){
  await strip('appearance');
  assert.equal(await get('body').getAttribute('data-color'),color);
 }
 await menu('apple','shutdown');await get('#dialog .primary').click();
 await pick('Grape');await boot();
 assert(await get('.casePaper').isVisible());
 assert.equal(await get('#casePicture').getAttribute('href'),'#paperOrbit');
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'false');
 await get('.volume').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('maplegrove.desktop.v1')),null);

 // Invalid values are ignored, and all the controls still work without storage.
 await page.evaluate(()=>localStorage.setItem('maplegrove.desktop.v1','{"picture":"unknown","sound":0,"folded":"true"}'));
 await page.reload();await boot();
 assert(await get('.casePaper').isVisible());
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'true');
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
 await page.reload();await pick('Ruby');await boot();
 assert.equal(await get('.wallpaper').getAttribute('data-finish'),'Ruby');
 await strip('appearance');await strip('sound');
 assert.equal(await get('body').getAttribute('data-color'),'Lagoon');
 assert.equal(await get('.volume').getAttribute('aria-pressed'),'false');

 const phone=await page.context().browser().newPage({hasTouch:true,viewport:{width:375,height:812}});
 try{
  phone.setDefaultTimeout(3500);
  await phone.goto(file);
  await phone.getByRole('button',{name:'Power On'}).tap();
  await phone.getByRole('button',{name:'Skip Startup'}).tap();
  await phone.locator('#arcShortcut').tap();
  assert(await phone.locator('#window').isHidden());
  await phone.locator('#arcShortcut').tap();
  await phone.locator('#arcadeApp:visible').waitFor();
  await phone.locator('#bar [data-do=closeWindow]').tap();
  assert(await phone.locator('#window').isHidden());
 }finally{await phone.close()}
 console.log(engine,'passed Finder launch, touch, folder, drag, roll, zoom, wallpapers, preferences, blocked storage and direct links');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
