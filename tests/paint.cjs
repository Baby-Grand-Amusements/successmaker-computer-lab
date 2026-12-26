const assert=require('node:assert/strict');
const test=require('./drive.cjs');

async function run(page,file,engine){
 page.setDefaultTimeout(5000);
 await page.goto(file+'#paint');
 const root=page.locator('#paintApp'),canvas=root.locator('canvas');
 const click=name=>root.getByRole('button',{name,exact:true}).click();
 const point=(x,y)=>canvas.evaluate((c,pos)=>Array.from(c.getContext('2d').getImageData(...pos,1,1).data),[x,y]);
 const hash=()=>canvas.evaluate(c=>c.toDataURL());
 const blank=await hash(),white=[255,255,255,255];
 const stroke=async()=>{
  const r=await canvas.boundingBox();
  await page.mouse.move(r.x+r.width*.25,r.y+r.height/2);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width*.75,r.y+r.height/2,{steps:25});
  await page.mouse.up();
 };
 await click('Red');await stroke();
 const red=await point(384,240);
 assert.deepEqual(red,[231,23,49,255]);
 await click('Eraser');await stroke();assert.deepEqual(await point(384,240),white);
 await click('Undo');assert.deepEqual(await point(384,240),red);
 await click('Redo');assert.deepEqual(await point(384,240),white);
 await click('Fill');await click('Yellow');await canvas.click();
 assert.deepEqual(await point(0,0),[255,227,36,255]);
 await click('Clear');await page.locator('#dialog .primary').click();
 assert.equal((await hash())===blank,true);
 for(const mode of ['Spray','Pencil','Rainbow','Cat stamp']){
  await click(mode);await stroke();assert((await hash())!==blank,mode+' should draw');
  await click('Undo');assert((await hash())===blank,mode+' should undo');
 }
 await click('Robot stamp');
 await canvas.focus();await page.keyboard.press('Space');
 const picture=await hash();
 assert(picture!==blank);
 const [png]=await Promise.all([page.waitForEvent('download'),click('Save PNG')]);
 assert.equal(png.suggestedFilename(),'Untitled.png');
 await click('Print');await page.locator('#labPrinter:visible').waitFor();
 await page.locator('#labPrinter [data-spool=close]').first().click();
 await page.goto(file+'#doodle');
 await page.waitForFunction(()=>document.querySelector('#bar h1').textContent.startsWith('Untitled 3'));
 const drawing=await hash();assert(drawing!==blank&&drawing!==picture);
 await page.goto(file+'#paint');
 await page.waitForFunction(()=>!document.querySelector('#bar h1').textContent.startsWith('Untitled 3'));
 assert((await hash())===picture,'Opening a classmate’s picture must preserve the visitor’s work');
 for(const [width,height] of [[320,568],[568,320],[390,844],[1024,768]]){
  await page.setViewportSize({width,height});
  assert(await root.evaluate(e=>e.clientWidth===e.scrollWidth&&e.getBoundingClientRect().bottom<=innerHeight),width+'px');
  assert((await hash())===picture);
 }
 console.log(engine,'passed paint tools, undo, PNG, printer, separate drawings and resizing');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
