const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const b = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  });
  const page = await b.newPage({ viewport: { width: 940, height: 740 } });
  const url = pathToFileURL(path.resolve('index.html')).href;
  const cells = page.locator('.grid div');
  const board = async () => (await cells.allTextContents()).map(Number);
  const score = async () => Number(await page.locator('#score').textContent());
  const boardShot = (name) => page.screenshot({path: 'evidence/'+name+'.png',clip:{x:220,y:0,width:500,height:700}});
  const seed = async (values, spawn) => {
    await page.goto(url);
    await cells.evaluateAll((elements, data) => {
      elements.forEach((cell, i) => { cell.textContent = String(data.values[i] ?? 0); });
      Math.random = () => (data.spawn + 0.5) / 16; // place the next tile at a known empty cell
    }, { values, spawn });
  };
  await page.goto(url);
  await boardShot('game');
  for (const [direction, from, to] of [['Left',5,4],['Right',5,7],['Up',5,1],['Down',5,13]]) {
    let v=Array(16).fill(0);v[from]=2;
    await seed(v,15);
    await page.keyboard.press('Arrow'+direction);
    const got=await board();
    assert.equal(got[to],2);
    assert.equal(got[from],0);
    assert.equal(await score(),0);
    console.log(direction+': OK');
  }
  await seed([2,2],15);
  await page.keyboard.press('ArrowLeft');
  assert.equal((await board())[0],4);
  assert.equal(await score(),4);
  console.log('Merge and score: 4 / 4');
  await page.reload();
  const reset = await board();
  assert.equal(reset.filter(x=>x===2).length,2);
  assert.equal(reset.filter(x=>x===0).length,14);
  assert.equal(await score(),0);
  console.log('Reload: 2 tiles, score 0');

  // BUG-001: cells at opposite ends of two different rows are not neighbors.
  await seed([2,4,8,2,2,16,32,64,16,32,64,128,64,128,0,256],15);
  await boardShot('bug-before');
  console.log('BUG-001 before:', JSON.stringify(await board()), 'score:', await score());
  await page.keyboard.press('ArrowLeft');
  const after = await board();
  console.log('BUG-001 after:', JSON.stringify(after), 'score:', await score());
  assert.deepEqual(after.slice(0,8),[2,4,8,4,16,32,64,0]);
  assert.equal(await score(),4);
  await boardShot('bug-after');

  const report = await b.newPage({viewport:{width:1250,height:670}});
  await report.goto(pathToFileURL(path.resolve('playwright-report/index.html')).href);
  await report.getByText('Mäng avaneb korrektselt',{exact:true}).waitFor();
  await report.screenshot({path:'evidence/report.png'});
  await b.close();
})().catch(err => { console.error(err); process.exit(1); });
