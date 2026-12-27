const test=require('./drive.cjs'),assert=require('node:assert/strict');
async function run(p,file,engine){
 p.setDefaultTimeout(6500);
 await p.emulateMedia({reducedMotion:'reduce'});
 const get=s=>p.locator(s),act=id=>get('[data-do="'+id+'"]:visible').click();
 const ar=id=>act('ar_'+id),key=k=>p.keyboard.press(k),ok=()=>get('#dialog .primary').click();
 await p.goto(file+'#reader');
 await ar('profile1');await ar('login');await ar('kind0');await ar('shelf1');
 assert.equal(await get('.quizzes button').count(),10);
 assert.match(await get('.quizzes').innerText(),/Charlotte's Web/);
 assert(await p.evaluate(()=>library.every(book=>book.questions.length===5&&book.questions.every(q=>q.length===5&&new Set(q.slice(1)).size===4))));
 await ar('pick14');await ar('read');
 assert.match(await get('.libraryCard').innerText(),/Freckle Juice/);
 assert.match(await get('.libraryCard').innerText(),/2007.*#20/);
 await ar('take');await ok();
 for(let i=0;i<5;i++){
  const correct=await p.evaluate(()=>ar.order[ar.idx].indexOf(1));
  await key('ABCD'[correct]);await key('Enter');
 }
 assert.match(await get('.takeHome').innerText(),/0.5 of 0.5/);
 await ar('menu');await ar('kind0');await ar('shelf2');
 assert.equal(await get('.quizzes button').count(),5);
 await ar('pick15');await ar('read');await ar('page');await ar('page');
 assert.match(await get('.arPage').innerText(),/stone after stone/);
 await p.reload();await ar('login');await ar('records');
 assert.match(await get('.recordTable').innerText(),/0.0 points/);
 await ar('menu');await ar('logout');await ok();await ar('profile1');await ar('login');await ar('records');
 assert.match(await get('.recordTable').innerText(),/0.5 points/);
 assert.equal(await p.evaluate(()=>ar.record[14].count),1);
 await ar('reset');await ok();assert.equal(await p.evaluate(()=>arTotal()),0);
 const signIn=async n=>{
  await get('#profiles').selectOption(String(n));
  await get('#foot [data-do=start]').click();
  await act('quick');await act('choose');
 };
 const start=async n=>{await act('course'+n);await get('.traffic .go').click()};
 await p.goto(file+'#successmaker');await signIn(2);await start(8);
 const ready=()=>p.waitForFunction(()=>game&&!game.busy);
 for(let n=0;n<5;n++){
  await ready();
  const index=await p.evaluate(()=>game.answer);
  if(n<2)await act('g_match'+(index+1)%3);
  await act('g_match'+index);
 }
 await act('g_finish');await act('report');
 assert.match(await get('.schoolResults').innerText(),/Suggested review.*Word Tide/);
 assert.match(await get('.schoolResults').innerText(),/5\/7/);
 await get('#dialog .actions button').getByText('Practice').click();
 assert.equal(await get('.list [aria-pressed=true]').textContent(),'Word Tide');
 await p.reload();await signIn(0);assert.equal(await get('.list .passed').count(),0);
 await get('.traffic .stop').click();await act('logout');await ok();await signIn(2);
 assert.equal(await get('.list .passed').count(),1);
 await start(8);
 for(let n=0;n<5;n++){
  await ready();await act('g_match'+await p.evaluate(()=>game.answer));
 }
 await act('g_finish');await act('again');assert.match(await get('.scoreboard').innerText(),/Challenge/);
 await act('report');
 const row=await get('.schoolResults tbody tr').nth(8).innerText();
 assert.match(row,/2\s+5\/5\s+100%\s+83%/);
 await get('#dialog .actions button').getByText('Reset…').click();await ok();
 await signIn(2);assert.equal(await get('.list .passed').count(),0);
 assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['maplegrove.labday.v1']);
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
 await p.goto(file+'?blocked#successmaker');await signIn(0);await start(1);
 await get('.skybox').click();await act('complete');await act('report');
 assert.match(await get('.schoolResults').innerText(),/visit only/);
 await ok();await get('[data-menu=file]').click();await get('#menu [data-do=logout]').click();await ok();
 await signIn(0);assert.equal(await get('.list .passed').count(),1);
 console.log(engine,'passed catalog, print quiz, retelling, stored records, profile isolation, resets, adaptive review and blocked storage');
}
Promise.all(process.argv.slice(2).map(async engine=>{
 try{await test(engine,run)}catch(err){console.error(engine,err.stack);process.exitCode=1}
}));
