const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
 try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.VIEWER_URL||'http://127.0.0.1:8767/';
 await page.goto(base);
 const keys=await page.locator('#publicTop option').evaluateAll(opts=>opts.map(o=>o.value));
 assert.ok(keys.includes('6'));
 await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow.explorerReady);
 assert.equal(await page.locator('#publicTop').inputValue(),'6');
 assert.equal(await page.evaluate(()=>viewerState().totalCount),12728);
 assert.match(await page.innerText('#datasetSource'),/top6_level2\.nc/);
 for(const key of (process.argv.length>2?process.argv.slice(2):keys)){
  await page.selectOption('#publicTop',key);
  const url=await page.locator('#openTop').getAttribute('href');
  assert.equal(new URL(url).searchParams.get('top'),key);
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow.explorerReady||document.querySelector('#publicStatus').textContent.includes('Could not'),null,{timeout:90000});
  assert.match(await page.innerText('#publicStatus'),/loaded/);
  console.log(key,await page.innerText('#publicStatus'));
  if(['6','6-l1','3'].includes(key)){
   await page.click('#view3d');
   await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow.top3dReady,null,{timeout:60000});
   assert.ok(await page.evaluate(()=>document.querySelector('iframe').contentWindow.top3dState.points>0));
  }
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

