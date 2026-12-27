const test=require('./drive.cjs'),assert=require('node:assert/strict');
function solve(map){
 const dirs=[[-1,0,'ArrowLeft'],[1,0,'ArrowRight'],[0,1,'ArrowDown'],[0,-1,'ArrowUp']];
 const todo=[[map.indexOf('T'),[],[]]],seen=new Set();
 while(todo.length){
  const [at,got,steps]=todo.shift();
  if(got.length===[...map].filter(c=>c==='*').length&&map[at]==='B')return steps;
  const sig=at+':'+got.toSorted().join(',');if(seen.has(sig))continue;seen.add(sig);
  for(const [dx,dy,key] of dirs){
   const next=at+dx+dy*7;
   if(next<0||next>=35||at%7+dx<0||at%7+dx>6||map[next]==='#')continue;
   todo.push([next,map[next]==='*'&&!got.includes(next)?[...got,next]:got,steps.concat(key)])
  }
 }
 throw Error('map is blocked');
}
async function play(p,old,engine){
 const dest=old;
 const other=[];p.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==dest)other.push(r.url())});
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.goto(dest);p.setDefaultTimeout(10500);
 await p.setViewportSize({width:1254,height:778});
 await p.getByRole('button',{name:'Power On'}).click();
 const click=s=>p.locator(s).click(),act=a=>click('button[data-do="'+a+'"]:visible'),g=a=>act('g_'+a),key=k=>p.keyboard.press(k),ok=()=>click('dialog .primary');
 const assertScene=async view=>p.waitForFunction(v=>document.querySelector('#scene').dataset.view===v,view);
 const wait=async()=>p.waitForFunction(()=>game&&!game.busy);
 const win=async n=>{await p.waitForSelector('.victory');await g('finish');await assertScene('done');assert.equal(await p.evaluate(n=>n in log,n),true);console.log(engine,'earned sticker',n);await act('choose')};
 const start=async n=>{await act('course'+n);await click('.traffic .go')};
 await p.locator('#shortcut').dblclick();
 await key('Enter');await act('room');await click('.hot[data-do=choose]');await assertScene('chooser');
 assert.equal(await p.locator('.list button').count(),10);
 await key('ArrowUp');assert.equal(await p.evaluate(()=>selection),2);
 await key('ArrowDown');await key('Enter');await assertScene('game');
 await act('help');await ok();
 const cards=await p.evaluate(()=>game.cards);const order=[...new Set(cards.map(c=>c.id))];
 const bad=cards.findIndex(c=>c.id!==cards[0].id);
 await g('flip0');await g('flip'+bad);assert.equal(await p.evaluate(()=>game.turns),1);
 for(const id of order){
  for(let i=0;i<cards.length;i++)if(cards[i].id===id)await g('flip'+i);
 }
 await win(3);await start(4);
 await g('hint');await g('letter0');await g('undo');
 let badOrder=await p.evaluate(()=>game.letters.join(''));
 for(const l of badOrder)await key(l);
 await wait();assert.equal(await p.evaluate(()=>game.misses),1);
 for(let j=0;j<4;j++){
  const letters=await p.evaluate(()=>game.word.slice(game.loaded.length));
  for(const l of letters)await key(l);
  await wait();
 }
 await win(4);await start(5);await g('check');assert.equal(await p.evaluate(()=>game.misses),1);
 const b=await p.locator('.dial').boundingBox();
 await p.mouse.move(b.x+b.width*.5,b.y+b.height*.2);await p.mouse.down();await p.mouse.move(b.x+b.width*.91,b.y+b.height*.5,{steps:5});await p.mouse.up();assert.equal(await p.evaluate(()=>game.mm),15);

 for(let j=0;j<4;j++){
  const {hh,mm,goalH,goalM}=await p.evaluate(()=>game);
  for(let i=0;i<(goalH-hh+12)%12;i++)await g('hoursplus');
  for(let i=0;i<(goalM-mm+60)%60/5;i++)await g('minsplus');
  await g('check');await wait();
 }
 await win(5);await start(6);await g('planet'+await p.evaluate(()=>game.values.findIndex(v=>v!==game.answer)));await wait();
 for(let j=0;j<6;j++){
  const {lane,values,answer}=await p.evaluate(()=>game);
  const aim=values.indexOf(answer);
  if(j===0){
   for(let i=0;i<(aim-lane+3)%3;i++)await key('ArrowRight');
   await key('Space');
  }else await g('planet'+aim);
  await wait();
 }
 await win(6);await start(7);
 for(let j=0;j<3;j++){
  const map=await p.evaluate(()=>game.map);
  const path=solve(map);assert(path.length<=28);
  if(!j){
   await key(path[0]);await g('undo');await key(path[0]);await g('swim');await wait();await g('reset');
  }
  for(const k of path)await key(k);
  assert.equal(await p.evaluate(()=>game.goal===game.path.at(-1)&&game.stars.every(i=>game.path.includes(i))),true);

  await g('swim');await wait();
 }
 await win(7);await start(0);
 for(const i of [1,0,2]){await act('ans'+i);await act('next')}
 await act('again');assert.match(await p.locator('.reader').innerText(),/Jules/);
 await act('stop');await ok();await start(2);
 for(const v of ['25','36','42']){for(const n of v)await key(n);await key('Enter');await act('next')}
 await act('again');assert.notEqual(await p.evaluate(()=>math===firstMath),true);await key('Escape');await ok();
 await start(8);
 for(let round=0;round<5;round++){
  await wait();
  await g('match'+await p.evaluate(()=>game.answer));
 }
 await win(8);await start(9);
 for(let round=0;round<4;round++){
  await wait();
  let due=await p.evaluate(()=>game.target);
  for(const [i,v] of [25,10,5,1].entries())while(due>=v){await g('coin'+i);due-=v}
  await g('check');
 }
 await win(9);
 await start(1);
 await act('landscape');await act('stamp12');await click('.skybox');await act('stamp11');await click('.skybox');await act('undo');
 assert.equal(await p.evaluate(()=>painting[0][0]),12);
 await act('complete');await click('.result [data-do=album]');assert.equal(await p.locator('.full').count(),10);
 await act('certificate');await assertScene('certificate');
 await act('printAward');
 assert.match(await p.locator('#labPrinter .labSheet').innerText(),/Certificate of Achievement/);
 await click('#labPrinter .primary');

 await act('fromCertificate');await act('report');assert.equal(await p.locator('tbody tr').count(),10);await ok();
 await act('medal7');await click('.traffic .go');await key('Escape');await ok();await click('.traffic .stop');
 await click('.hot[data-do=logout]');await ok();await assertScene('login');
 assert.deepEqual(await p.evaluate(()=>[Object.keys(log).length,painting.length,Object.keys(localStorage).sort(),sessionStorage.length]),[0,0,['maplegrove.labday.v1','maplegrove.lessons.v1.0'],0]);
 await p.setViewportSize({width:375,height:812});await act('switchScreen');await key('Enter');await act('quick');await act('choose');
 for(let i=3;i<=7;i++){
  await start(i);
  assert(await p.evaluate(()=>{const r=scene.getBoundingClientRect();return [...scene.querySelectorAll('button')].every(el=>el.getBoundingClientRect().bottom<r.bottom+1)}));
  await act('stop');await ok()
 }
 assert.deepEqual(other,[]);
 console.log(engine,'full session passed, logout reset, small window and alternate login passed')
}
(async()=>{await Promise.all(process.argv.slice(2).map(async b=>{try{await test(b,play)}catch(e){console.error(b,e.stack.slice(0,1050));process.exitCode=1}}))})()
