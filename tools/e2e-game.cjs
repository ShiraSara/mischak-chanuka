// בדיקת משחק מלא מקצה לקצה (Playwright) מול wrangler dev מקומי: 8 משתתפות, 6 מתקשרות דרך /yemot ומצביעות.
// מצלם: הגדרות, שאלה, תוצאות, טבלת מובילות, ספירה לאחור, מנצחות, כרטיס AI, תודה.
// דרישות: wrangler dev על 8787, קוד בדיקה TEST1 פעיל, ו-tools/mock-gemini.mjs רץ.
// הרצה: node tools/e2e-game.cjs <out-dir> [width] [height]
// plays a short game and screenshots: question, results, board, countdown, victory, profiles, thanks
const { chromium } = require('playwright');
(async () => {
  const D = process.argv[2], B = 'http://127.0.0.1:8787', W = +(process.argv[3] || 1280), H = +(process.argv[4] || 720);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto(B); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('seker_theme', 'orchid'); }); await p.goto(B);
  await p.fill('.code-input', 'TEST1'); await p.click('button:has-text("נכנסות")'); await p.waitForSelector('.su-hero');
  const names = ['רחל', 'שרה', 'לאה', 'רבקה', 'מיכל', 'דינה', 'נחמה', 'אסתר'];
  const phones = names.map((_, i) => '05288811' + (10 + i));
  for (let i = 0; i < names.length; i++) { if (i >= 5) await p.click('.su-add'); const r = p.locator('.su-player').nth(i).locator('input'); await r.nth(0).fill(names[i]); await r.nth(1).fill(phones[i]); }
  await p.click('.su-foot button:has-text("הבא")'); await p.waitForSelector('.su-q');
  await p.click('button:has-text("ניקוי הסימון")'); for (const i of [0, 1, 2, 3]) await p.locator('.su-q').nth(i).locator('.su-tick').click();
  await p.click('.su-foot button:has-text("הבא")');
  await p.screenshot({ path: D + '/s0-settings.png', fullPage: true });
  await p.click('button:has-text("יצירת המשחק")'); await p.waitForSelector('.lchip');
  const gid = await p.evaluate(() => localStorage.getItem('seker_game'));
  await p.evaluate(async (gid) => { await fetch(`/api/games/${gid}/action`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + localStorage.getItem('seker_token') }, body: JSON.stringify({ action: 'settings', settings: { boardEvery: 2, boardSec: 8, resultsSec: 5, timerSec: 20 } }) }); }, gid);
  const R = Date.now().toString(36), cv = {};
  const call = async (i, key) => { const t = await (await fetch(`${B}/yemot?ApiCallId=${R}${i}&ApiPhone=${phones[i]}` + (key && cv[i] ? `&${cv[i]}=${key}` : ''))).text(); const m = t.match(/=(v\d+),/); if (m) cv[i] = m[1]; };
  for (let i = 0; i < 6; i++) await call(i); // 7,8 not connected
  await p.waitForTimeout(2500);
  await p.click('.start-btn', { force: true });
  const plan = [[2, 2, 1, 2, 6, 2], [7, 5, 3, 3, 1, 3], [1, 1, 2, 1, 3, 1], [4, 4, 4, 2, 4, 4]];
  const shot = async (n) => { await p.mouse.move(5, 300); await p.screenshot({ path: `${D}/${n}.png` }); console.log('shot', n, ((Date.now() - T) / 1000).toFixed(1)); };
  const T = Date.now();
  for (let q = 0; q < 4; q++) {
    await p.waitForSelector('.timer-ring', { timeout: 30000 });
    await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
    for (let i = 0; i < 6; i++) await call(i);
    for (let i = 0; i < 5; i++) await call(i, plan[q][i]);
    if (q === 0) { await p.waitForTimeout(800); await shot('s1-question'); }
    await call(5, plan[q][5]);
    const tv = Date.now();
    await p.waitForSelector('.bar-row', { timeout: 30000 });
    if (q === 0) console.log('all voted -> results after', ((Date.now() - tv) / 1000).toFixed(1), 's');
    await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
    await p.waitForTimeout(1500);
    if (q === 0) await shot('s2-results');
    if (q === 1) { await p.waitForSelector('.podium', { timeout: 30000 }); await p.waitForFunction(() => !document.querySelector('.stage.closed')); await p.waitForTimeout(1800); await shot('s3-board'); }
    if (q < 3) await p.waitForSelector('.bar-row', { state: 'detached', timeout: 40000 });
  }
  await p.waitForSelector('.cd-num', { timeout: 40000 }); await p.waitForTimeout(2600); await shot('s4-countdown');
  await p.waitForSelector('.win-hero', { timeout: 40000 });
  await p.waitForFunction(() => !document.querySelector('.stage.closed'), null, { timeout: 20000 });
  await p.waitForTimeout(2500); await shot('s5-victory');
  await p.waitForSelector('.pf-card', { timeout: 30000 }); await p.waitForTimeout(1500); await shot('s6-profile');
  await p.locator('.pf-dots span').last().click(); await p.click('.pf-nav button:has-text("סיום")');
  await p.waitForSelector('.thanks-text'); await p.waitForTimeout(1500); await shot('s7-thanks');
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
