const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const D = process.argv[2], B = 'http://127.0.0.1:8787';
  const b = await chromium.launch();
  // setup happens without recording
  const prep = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const s = await prep.newPage();
  await s.goto(B); await s.evaluate(() => { localStorage.clear(); localStorage.setItem('seker_theme', 'orchid'); }); await s.goto(B);
  await s.fill('.code-input', 'TEST1'); await s.click('button:has-text("נכנסות")'); await s.waitForSelector('.su-hero');
  const names = ['רחל', 'שרה', 'לאה', 'רבקה', 'מיכל', 'דינה'];
  const phones = names.map((_, i) => '05288811' + (10 + i));
  for (let i = 0; i < 6; i++) { if (i >= 5) await s.click('.su-add'); const r = s.locator('.su-player').nth(i).locator('input'); await r.nth(0).fill(names[i]); await r.nth(1).fill(phones[i]); }
  await s.click('.su-foot button:has-text("הבא")'); await s.waitForSelector('.su-q');
  await s.click('button:has-text("ניקוי הסימון")'); for (const i of [0, 1, 2]) await s.locator('.su-q').nth(i).locator('.su-tick').click();
  await s.click('.su-foot button:has-text("הבא")');
  await s.fill('input[placeholder="שם המשחק"]', 'יום הולדת לשרה 🎂');
  await s.click('button:has-text("יצירת המשחק")'); await s.waitForSelector('.lchip');
  const storage = await s.evaluate(() => JSON.stringify(localStorage));
  await prep.close();

  // the recorded game screen
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: D, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage();
  const T0 = Date.now();
  const marks = {};
  const mark = (k) => { marks[k] = (Date.now() - T0) / 1000; console.log(k, marks[k]); };
  await p.goto(B + '/');
  await p.evaluate((st) => { const o = JSON.parse(st); for (const k in o) localStorage.setItem(k, o[k]); }, storage);
  await p.goto(B + '/');
  await p.waitForSelector('.lchip'); await p.waitForTimeout(1500);
  mark('lobby');
  const R = Date.now().toString(36), cv = {};
  const call = async (i, key) => { const t = await (await fetch(`${B}/yemot?ApiCallId=${R}${i}&ApiPhone=${phones[i]}` + (key && cv[i] ? `&${cv[i]}=${key}` : ''))).text(); const m = t.match(/=(v\d+),/); if (m) cv[i] = m[1]; };
  for (let i = 0; i < 6; i++) { await call(i); await p.waitForTimeout(900); }
  await p.waitForTimeout(1800);
  mark('start');
  await p.click('.start-btn', { force: true });
  const plan = [[1, 1, 2, 1, 3, 1], [2, 2, 1, 2, 6, 2], [3, 5, 3, 3, 1, 3]];
  for (let q = 0; q < 3; q++) {
    await p.waitForSelector('.timer-ring', { timeout: 20000 });
    await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
    mark('q' + (q + 1));
    await p.waitForTimeout(900);
    for (let i = 0; i < 6; i++) await call(i);
    for (let i = 0; i < 6; i++) { await call(i, plan[q][i]); await p.waitForTimeout(550); }
    mark('voted' + (q + 1));
    await p.waitForSelector('.bar-row', { timeout: 20000 });
    await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
    mark('results' + (q + 1));
    if (q < 2) await p.waitForSelector('.bar-row', { state: 'detached', timeout: 30000 });
  }
  await p.waitForSelector('.win-hero', { timeout: 40000 });
  await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
  mark('victory');
  await p.waitForSelector('.pf-card', { timeout: 30000 });
  mark('card1');
  await p.waitForTimeout(9800);
  mark('card2');
  await p.waitForTimeout(5000);
  mark('end');
  const vpath = await p.video().path();
  await ctx.close();
  fs.writeFileSync(D + '/marks.json', JSON.stringify({ video: vpath, marks }, null, 1));
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
