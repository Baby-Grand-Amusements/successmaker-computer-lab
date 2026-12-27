const test = require('./drive.cjs');
const assert = require('node:assert/strict');

async function run(page, file, engine) {
  const network = [];
  page.on('request', request => {
    if (request.url().startsWith('http')) network.push(request.url());
  });
  page.setDefaultTimeout(5500);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(file + '#reader');
  const click = selector => page.locator(selector).click();
  const act = cmd => click('button[data-do="' + cmd + '"]:visible');
  const ar = cmd => act('ar_' + cmd);
  const study = cmd => act('study_' + cmd);
  const key = k => page.keyboard.press(k);
  const ok = () => click('dialog[open] .primary');
  const screen = async name => page.locator('#readingApp[data-page="' + name + '"]:visible').waitFor();
  const backToLab = () => click('#readingFoot button[data-do=open]');
  const toReader = async () => {
    await click('#appmenu');
    await click('#menu [data-do=reader]');
  };
  await screen('roster');
  await key('ArrowDown');
  await key('Enter');
  await screen('menu');
  assert.match(await page.locator('.arIdentity').innerText(), /Maya/);
  await ar('kind0');
  await ar('pick0');
  await ar('read');
  await key('ArrowRight');
  await key('ArrowLeft');
  await ar('page');
  await ar('page');
  await ar('take');
  await ok();
  await key('A');
  await backToLab();
  await key('Enter');
  await act('room');
  await click('.hot[data-do=choose]');
  await act('course2');
  await click('.traffic .go');
  await study('columns');
  await key('1');
  assert.match(await page.locator('.feedback').innerText(), /ones/);
  await key('5');
  assert.equal(await page.locator('.carried').innerText(), '1');
  await toReader();
  await screen('quiz');
  assert.equal(await page.locator('[data-do=ar_option0]').getAttribute('aria-pressed'), 'true');
  await key('Escape');
  await ok();
  await screen('list');
  await ar('back');
  await backToLab();
  assert.equal(await page.locator('#digits').innerText(), '5');
  await key('2');
  await key('Enter');
  assert.match(await page.locator('.yellowRibbon').innerText(),/1 point/);
  await study('tutor');
  await page.locator('dialog .actions').getByText('Practice').click();
  for (const n of ['4','24']) await page.locator('dialog .actions').getByText(n,{exact:true}).click();
  assert.match(await page.locator('dialog').innerText(),/16 . 8 = 24/);
  await ok();
  await study('chart');
  assert.match(await page.locator('dialog').innerText(), /0% right/);
  await ok();
  await act('next');
  for (const tool of ['hint','tutor','glossary','repeat','box']) {
    await study(tool);
    if (tool === 'box') {
      await click('.countTools button:last-child');
      assert.match(await page.locator('.countTools p').innerText(), /55/);
    }
    await ok();
  }
  await act('stop');
  await ok();
  await act('course0');
  await click('.traffic .go');
  await click('.hotWord');
  await ok();
  await study('words');
  await ok();
  await ok();
  await act('ans0');
  assert(await page.locator('[data-do=ans0]').isDisabled());
  await act('ans1');
  await act('stop');
  await ok();
  await act('course1');
  await click('.traffic .go');
  await study('ink');
  const area = await page.locator('.skybox').boundingBox();
  await page.mouse.move(area.x+30, area.y+20);
  await page.mouse.down();
  await page.mouse.move(area.x+130, area.y+110, {steps:12});
  await page.mouse.up();
  assert.equal(await page.locator('.stroke polyline').count(), 1);
  await act('undo');
  assert.equal(await page.locator('.stroke').count(), 0);
  await act('stamp0');
  await click('.skybox');
  await act('complete');
  await toReader();
  await screen('menu');

  async function quiz(book, right) {
    await ar('kind' + (book<3?0:book-2));
    await ar('pick'+book);
    await ar('take');
    await ok();
    for (let n=0; n<5; n++) {
      const choice=await page.evaluate(correct => ar.order[ar.idx].indexOf(correct?1:2),n<right);
      await key('ABCD'[choice]);
      await key('Enter');
    }
    await screen('result');
    assert.match(await page.locator('.goalSheet').innerText(),new RegExp(right+' of 5'));
    assert.match(await page.locator('.takeHome h2').innerText(),/TOPS Report/);
    if(book===0 && right===5){
      await ar('print');
      assert.match(await page.locator('#labPrinter .labSheet').innerText(),/TOPS Report/);
      await click('#labPrinter .primary');
      await page.emulateMedia({media:'print'});
      assert(await page.locator('.takeHome footer').isVisible());
      assert(!await page.locator('.system').isVisible());
      assert(!await page.locator('.arControls').isVisible());
      await page.emulateMedia({media:'screen'});
    }
    await ar('review');
    assert.equal(await page.locator('.arReview b').count(),5);
    await ar('menu');
  }
  for(let i=0;i<5;i++) await quiz(i,5);
  await quiz(0,1);
  await ar('records');
  assert.match(await page.locator('.recordTable').innerText(),/4.0 points/);
  await ar('goals');
  assert.match(await page.locator('.goalSheet').innerText(),/met your reading goal/);
  await ar('menu');
  await ar('logout');
  await ok();
  await screen('roster');
  assert.equal(await page.evaluate(()=>arTotal()),0);
  await backToLab();
  assert.equal(await page.evaluate(()=>log[1]),true);
  await page.setViewportSize({width:375,height:812});
  await toReader();
  await ar('login');
  await ar('kind2');
  await ar('read');
  await screen('book');
  // Reader has the widest menu labels. Keep Sound and the app menu in reach.
  await page.setViewportSize({width:320,height:640});
  for(const item of ['date','time']){
    await click('#clock');
    await click('#menu [data-do='+item+']');
    assert(await page.locator('.volume').isVisible());
    assert(await page.locator('#clock').evaluate(el=>el.scrollWidth<=el.clientWidth));
    assert(await page.locator('#appmenu').evaluate(el=>el.getBoundingClientRect().right<=320));
  }
  assert.deepEqual(network,[]);
  assert.equal(await page.locator('input,form,textarea').count(),0);
  console.log(engine,'passed all five quizzes, repeat scoring, app switching, tools, drawing, session isolation and mobile navigation');
}
(async()=>{await Promise.all(process.argv.slice(2).map(async engine=>{
  try{await test(engine,run)}catch(error){console.error(engine,error.stack);process.exitCode=1}
}))})();
