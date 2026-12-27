const assert=require('node:assert/strict');
const test=require('./drive.cjs');
const {readFileSync}=require('node:fs');

async function run(page,file,engine){
 page.setDefaultTimeout(5000);
 const get=s=>page.locator(s), click=s=>get(s).click();
 const enter=a=>get('.listing [data-do='+a+']').dblclick();
 const alias=a=>get('.desktop [data-do='+a+']').dblclick();
 const menu=async(kind,action)=>{
  await click('[data-menu='+kind+']');
  await click('#menu [data-do='+action+']');
 };
 const key=k=>page.keyboard.press(k);
 const mode=id=>get('#powerScreen[data-mode='+id+']:visible').waitFor();
 const out=async()=>{
  await get('#powerScreen').waitFor({state:'hidden'});
  assert(!await get('.desktop').evaluate(el=>el.inert));
 };
 await page.emulateMedia({reducedMotion:'no-preference'});
 // Simulate a stalled download after Finder's markup, before startup can run.
 const html=readFileSync(new URL(file),'utf8');
 const script=html.lastIndexOf('<script>');
 assert(script>html.indexOf('id="powerScreen"'));
 await page.setContent(html.slice(0,script));
 for(const part of ['.wallpaper','.system','.desktop','#controlStrip']){
  assert(await get(part).count());
  assert(await get(part).isHidden(),part+' flashed before startup');
 }
 await page.goto(file);
 await mode('off');
 assert(await get('#bootCard').isHidden());
 assert.equal(await get('#powerKey').innerText(),'Power On');
 assert(await get('#powerKey').evaluate(el=>document.activeElement===el));
 assert(await get('.desktop').evaluate(el=>el.inert));
 assert(await page.evaluate(()=>!context));
 await key('Escape');await mode('off');
 // Choosing a finish pairs the case and desktop. The active swatch is the
 // single tab stop in the group, even when switching quickly by keyboard.
 const choice=page.getByRole('radio',{checked:true});
 const color=()=>choice.getAttribute('aria-label');
 assert.equal(await page.getByRole('radio').count(),13);
 assert.equal(await color(),'Grape');
 await key('Tab');
 assert(await choice.evaluate(el=>document.activeElement===el));
 await key('Home');assert.equal(await color(),'Bondi Blue');
 assert(await get('#macTray').isVisible());
 await key('ArrowLeft');assert.equal(await color(),'Flower Power');
 assert(await get('#macSlot').isVisible());
 assert.equal(await get('#caseLabel span').textContent(),'2001');
 await key('Escape');assert(await get('#powerKey').evaluate(el=>document.activeElement===el));
 await page.reload();await mode('off');
 assert.equal(await color(),'Flower Power');
 assert.equal(await get('#casePicture').getAttribute('href'),'#paperFlowers');
 await page.getByRole('radio',{name:'Tangerine'}).click();
 assert.equal(await color(),'Tangerine');
 assert(await page.evaluate(()=>!context));
 // Count power cues separately from the rest of the desktop sounds.
 await page.evaluate(()=>{
  window.chimes=[];
  const play=powerChime;
  powerChime=(on,delay)=>{
   const before=voices.size;
   play(on,delay);
   if(!on)window.cutoff=delay;
   if(voices.size>before)chimes.push(on);
  };
 });
 // The bitmap must be ready before the zoom, then released when we leave it.
 const bitmap=get('#macShell canvas');
 await bitmap.waitFor({state:'attached'});
 // Sample the left edge of the cached case to catch a stale purple frame.
 const edge=()=>bitmap.evaluate(c=>Array.from(c.getContext('2d').getImageData(c.width*60/800,c.height*180/700,1,1).data));
 const savedEdge=await edge();
 assert(savedEdge[0]>savedEdge[1]&&savedEdge[1]>savedEdge[2]);
 await click('#powerKey');await mode('boot');
 assert(await bitmap.isVisible());
 assert(await get('#casePicker').isHidden());
 assert(await get('#bootCard').isVisible());
 assert(await get('.desktop').evaluate(el=>el.inert));
 assert.deepEqual(await page.evaluate(()=>chimes),[true]);
 // Seek the running animation to check the actual glass and panel geometry.
 const [start,outlineA,outlineB,mid,end]=await page.evaluate(()=>{
  const screen=document.querySelector('#powerScreen');
  const animations=screen.getAnimations({subtree:true});
  for(const a of animations)a.pause();
  return [320,430,438,690,1240].map(t=>{
   for(const a of animations)a.currentTime=t;
   const shell=document.querySelector('#macShell').getBoundingClientRect();
   const card=document.querySelector('#bootCard').getBoundingClientRect();
   const trail=document.querySelector('#zoomRects').getBoundingClientRect();
   return {width:shell.width,cardWidth:card.width,outline:trail.width/shell.width,
    offset:Math.abs(card.y+card.height/2-(shell.y+shell.height*275/700))};
  });
 });
 // The trail should move smoothly even between two consecutive 120 Hz frames.
 assert(outlineB.outline>outlineA.outline);
 assert(start.width<mid.width&&mid.width<end.width);
 assert(start.cardWidth<mid.cardWidth&&mid.cardWidth<end.cardWidth);
 assert([start,mid,end].every(frame=>frame.offset<2));
 await click('#powerKey');await out();
 assert.equal(await bitmap.count(),0);
 assert(!await get('#powerScreen').evaluate(el=>el.classList.contains('entering')));
 assert(await get('.desktop').isVisible());
 assert(await get('.casePaper').isVisible());
 assert.equal(await get('#casePicture').getAttribute('href'),'#paperMolecules');
 assert(await get('#window').isHidden());
 await menu('apple','shutdown');
 await key('Escape');await out();
 await menu('special','shutdown');await click('#dialog .primary');await mode('shutdown');
 assert(await get('#powerKey').isHidden());
 assert(await get('#macShell .desktop').evaluate(el=>el.inert));
 await key('Escape');await mode('shutdown');
 // Sample the actual desktop and beam in the time between confirmation and power off.
 const exit=await page.evaluate(()=>{
  const screen=document.querySelector('#powerScreen');
  const animations=screen.getAnimations({subtree:true});
  for(const a of animations)a.pause();
  const box=id=>document.querySelector(id).getBoundingClientRect();
  const sample=t=>{
   for(const a of animations)a.currentTime=t;
   const picture=box('#macDisplay'),glass=box('#macShell'),beam=box('#crtBeam');
   return {width:picture.width,height:picture.height,glassWidth:glass.width,beam:beam.width,
    offset:Math.abs(picture.y+picture.height/2-(glass.y+glass.height*275/700)),
    glow:Number(getComputedStyle(document.querySelector('#crtBeam')).opacity)};
  };
  const t=window.cutoff*1000;
  return {width:innerWidth,start:sample(0),mid:sample(t*.6),seated:sample(t),
   line:sample(t+180),dot:sample(t+345),dark:sample(t+460)};
 });
 assert(Math.abs(exit.start.width-exit.width)<2);
 assert(exit.start.glassWidth>exit.mid.glassWidth&&exit.mid.glassWidth>exit.seated.glassWidth);
 assert([exit.start,exit.mid,exit.seated,exit.line].every(f=>f.offset<2));
 assert(exit.seated.width<exit.width&&exit.seated.height>100);
 assert(exit.line.height<5&&exit.line.beam>exit.seated.width*.9&&exit.line.glow>.9);
 assert(exit.dot.beam<exit.line.beam*.03&&exit.dot.glow>.8);
 assert.equal(exit.dark.glow,0);
 await mode('off');
 assert.equal(await get('#powerKey').innerText(),'Power On');
 assert(await get('#powerKey').evaluate(el=>document.activeElement===el));
 assert.equal(await get('#macShell .desktop').count(),0);
 assert.equal(await color(),'Tangerine');
 assert.deepEqual(await edge(),savedEdge);
 await key('Escape');await mode('off');
 // An immediate press or a failed image decode still has the inline drawing.
 await bitmap.evaluate(el=>el.remove());
 await key('Enter');await mode('boot');
 assert(await get('#macShell>svg').isVisible());
 await get('#exterior:visible').waitFor();
 await get('#exterior').waitFor({state:'hidden'});
 assert(await get('#bootCard').isVisible());
 await key('Enter');await out();
 await menu('apple','restart');await click('#dialog .primary');await mode('boot');
 assert(await get('#exterior').isHidden());
 await out();
 assert.deepEqual(await page.evaluate(()=>chimes),[true,false,true,true]);
 await click('.volume');
 await menu('apple','restart');await click('#dialog .primary');await mode('boot');
 await out();
 assert.deepEqual(await page.evaluate(()=>chimes),[true,false,true,true]);
 await click('.volume');
 await alias('drive');await enter('shared');
 assert.equal(await get('.listing .item').count(),3);
 await enter('doodle');await get('#paintApp:visible').waitFor();
 assert.match(await get('#bar h1').innerText(),/Untitled 3/);
 await menu('apple','saver');await mode('saver');
 await page.mouse.move(515,390,{steps:5});
 await key('ArrowLeft');await mode('saver');
 await page.mouse.down();await mode('saver');
 await page.mouse.up();await out();
 assert(await get('#paintApp').isVisible());
 assert(await get('[data-art=Undo]').isDisabled());
 await menu('file','closeWindow');
 await alias('drive');await enter('shared');await enter('bookReport');
 assert.match(await get('textarea').inputValue(),/REMEMBER TO DELETE/);
 await click('#bar [data-do=closeWindow]');
 await alias('drive');await enter('shared');await enter('secret');await enter('feedFish');
 await mode('feed');
 await click('#fishTank');
 const progress=get('#tankStatus span');
 await get('#tankStatus span').filter({hasText:'1 of 5'}).waitFor();
 for(let n=2;n<=5;n++){
  await click('#tankStatus button');
  await progress.filter({hasText:n<5?n+' of 5':'Five happy fish'}).waitFor();
 }
 await click('#tankStatus button');assert.match(await progress.innerText(),/0 of 5/);
 await key('Escape');await out();
 await click('#bar [data-do=closeWindow]');
 await click('#controlStrip [data-do=printer]');
 await get('#labPrinter:visible').waitFor();
 await key('Escape');
 await get('#labPrinter').waitFor({state:'hidden'});
 for(const app of ['paint','day','writer']){
  await alias(app);await key('F1');await click('#dialog .primary');
  await click('#bar [data-do=shade]');assert(!await get('#'+app+'App').isVisible());
  await click('#bar [data-do=shade]');assert(await get('#'+app+'App').isVisible());
  await menu('file','closeWindow');assert(await get('#window').isHidden());
 }
 await page.clock.install();
 await page.goto(file+'?idle#desktop');
 await page.clock.fastForward(65000);
 await mode('saver');
 const shortcut=await get('#shortcut').boundingBox();
 const x=shortcut.x+15,y=shortcut.y+15;
 await page.mouse.move(x,y,{steps:5});
 await page.mouse.wheel(0,60);await mode('saver');
 await page.mouse.click(x,y);await out();
 assert.equal(await get('#shortcut').getAttribute('aria-pressed'),'false');
 assert(await get('#window').isHidden());
 await page.goto(file+'#day');await page.clock.fastForward(65000);
 assert(await get('#powerScreen').isHidden());
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(file+'?reduced');
 await mode('off');
 await page.clock.fastForward(65000);
 await mode('off');
 assert(await page.evaluate(()=>!context));
 assert.equal(await bitmap.count(),0);
 await page.getByRole('radio',{name:'Grape'}).click();
 assert.equal(await color(),'Grape');
 await get('#powerKey').focus();
 await key('Space');await mode('boot');
 assert(await get('#exterior').isHidden());
 await out();
 await menu('apple','shutdown');await click('#dialog .primary');
 assert.equal(await get('#powerScreen').getAttribute('data-mode'),'off');
 await key('Enter');await out();
 await page.clock.fastForward(65000);
 assert(await get('#powerScreen').isHidden());
 console.log(engine,'passed startup, power, desktop aliases, Shared, feeding, screen saver and reduced motion');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(e){console.error(engine,e.stack);process.exitCode=1}
}));
