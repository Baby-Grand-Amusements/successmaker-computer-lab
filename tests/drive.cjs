const pw = require('playwright-core');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const url = pathToFileURL(path.resolve('dist/index.html')).toString();
async function test(engine, job){
  const browser=await pw[engine].launch({headless:true,executablePath:engine==='chromium'?process.env.CHROME_BIN:undefined});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:880},deviceScaleFactor:1});
    // Test games never reach the public scoreboard. The lab has to work without it anyway.
    const board='https://scores.shwimp.dev/';
    await page.context().route(board+'**',route=>route.abort());
    page.on('pageerror',err=>{console.error(err);process.exitCode=1});
    page.on('console',msg=>{if(msg.type()==='error'&&!msg.location().url.startsWith(board))console.error(msg.text())});
    await job(page,url,engine);
  } finally{await browser.close()}
}
module.exports=test
