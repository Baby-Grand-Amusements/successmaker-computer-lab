const assert=require('node:assert/strict');
const test=require('./drive.cjs');

async function run(page,file,engine){
 const network=[];
 page.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url())});
 page.setDefaultTimeout(5000);
 await page.goto(file+'#lemonade');
 const act=a=>page.locator('#arcadeApp [data-do="arc_'+a+'"]').click();
 const game=()=>page.evaluate(()=>arcade.saves.lemon);
 const stage=value=>page.locator('.lemonGame[data-stage="'+value+'"]:visible').waitFor();
 const restart=async()=>{
  await page.locator('#arcadeFoot [data-do=arc_new]').click();
  await page.locator('dialog .primary').click();
  await stage('plan');
 };
 await stage('plan');
 assert.equal((await game()).cash,1000);
 await act('market');
 await act('packUp0');
 assert.match(await page.locator('.lemonBill').innerText(),/4\.20/);
 await act('plan');await act('sell');
 await page.waitForFunction(()=>arcade.saves.lemon.sale.seen>0);
 await act('pause');
 const first=await game();
 assert.equal(first.paused,true);
 assert.equal(first.sale.cost,420);
 assert.deepEqual(first.stock,[4,2,2,0]);
 assert.equal(first.cash,580+first.sale.earned);
 await act('dearer');
 assert.equal(await page.locator('#lemonPrice').textContent(),'$1.05');
 await act('pause');
 await page.locator('#arShortcut').dblclick();
 await page.locator('#readingFoot [data-do=arcade]').click();
 assert.equal((await game()).paused,true);
 await act('skip');await stage('receipt');
 const receipt=await game();
 const change=receipt.sale.change.indexOf(200-receipt.sale.lastPrice);
 await act('change'+change);
 assert.equal((await game()).cash,receipt.cash+50);
 await act('next');
 assert.deepEqual((await game()).stock,[4,2,2,0]);
 await act('home');await act('lemon');
 assert.equal((await game()).slot,1);
 await act('sell');await act('skip');
 assert.equal((await game()).stock[2],0);

 // Try to spend more than the cash box holds, then reduce the order.
 await restart();await act('market');
 for(const i of [0,0,0,0,1,1,1,1])await act('packUp'+i);
 await act('plan');
 assert.equal(await page.locator('[data-do=arc_sell]').count(),0);
 await act('small');
 assert.deepEqual((await game()).extra,[0,0,0,0]);
 await act('sell');await act('skip');
 assert((await game()).cash>=0);

 await restart();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:375,height:812});
 for(let i=0;i<8;i++){
  const s=await game(),e=s.schedule[i];
  for(const [index,value] of e.mix.entries()){
   const delta=value-s.recipe[index];
   for(let j=0;j<Math.abs(delta);j++)await act((delta>0?'mixUp':'mixDown')+index);
  }
  await act('sell');await act('skip');await stage('receipt');
  const {sale}=await game();
  assert.equal(sale.sold,Math.min(e.visitors.length,12));
  assert.equal(sale.earned,sale.sold*100);
  await act('change'+sale.change.indexOf(100));
  assert.equal((await game()).sale.bonus,50);
  await act('next');
 }
 await stage('final');
 const {cash,books}=await game();
 assert.equal(cash,1000+books.reduce((n,b)=>n+b.earned-b.cost+b.bonus,0));
 assert.equal(books.length,8);
 assert(cash>=6500);
 assert(await page.locator('.tripBus').isVisible());
 await page.locator('.lemonHud [data-do=arc_ledger]').click();
 assert.equal(await page.locator('.lemonLedger tbody tr').count(),8);
 await page.locator('dialog .primary').click();
 await act('replay');
 assert.equal((await game()).books.length,0);
 for(const [width,height] of [[320,568],[390,844],[740,390],[1024,768]]){
  await page.setViewportSize({width,height});
  for(const cmd of ['market','plan','sell','skip','next']){
   await act(cmd);
   assert(await page.evaluate(()=>{
    const box=arcadeNode.getBoundingClientRect();
    return [...arcadeNode.querySelectorAll('button')].every(b=>{
     const r=b.getBoundingClientRect();
     return r.top>=box.top-1&&r.left>=box.left-1&&r.bottom<=box.bottom+1&&r.right<=box.right+1;
    });
   }),engine+' '+cmd+' controls at '+width);
  }
 }
 await page.reload();await stage('plan');
 assert.equal((await game()).slot,0);
 assert.deepEqual(network,[]);
 console.log(engine,'passed lemonade ordering, live pricing, app switching, all eight recesses, change, ledger, replay and layout checks');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
