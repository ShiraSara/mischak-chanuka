const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const D = process.argv[2], B = 'http://127.0.0.1:8787';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: D + '/setup', size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage();
  const T0 = Date.now();
  const marks = {};
  const mark = (k) => { marks[k] = (Date.now() - T0) / 1000; console.log(k, marks[k]); };
  // a visible "mouse" so viewers can follow the clicks
  await p.addInitScript(() => {
    window.addEventListener('DOMContentLoaded', () => {
      const c = document.createElement('div');
      c.id = '__cursor';
      c.style.cssText = 'position:fixed;z-index:99999;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #CE63B4;box-shadow:0 2px 8px rgba(0,0,0,.4);pointer-events:none;transform:translate(-50%,-50%);transition:left .35s,top .35s;left:640px;top:360px';
      document.body.appendChild(c);
      document.addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });
      document.addEventListener('mousedown', () => (c.style.background = '#6BF5FA'));
      document.addEventListener('mouseup', () => (c.style.background = 'rgba(255,255,255,.85)'));
    });
  });
  const go = async (loc) => {
    const box = await loc.boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
    await p.waitForTimeout(250);
    await loc.click();
  };
  await p.goto(B); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('seker_theme', 'orchid'); }); await p.goto(B);
  await p.waitForTimeout(800);
  mark('login');
  await go(p.locator('.code-input'));
  await p.keyboard.type('TEST1', { delay: 200 });
  await p.waitForTimeout(500);
  await p.waitForTimeout(300);
  await go(p.locator('button:has-text("נכנסות")'));
  await p.waitForSelector('.su-hero'); await p.waitForTimeout(1200);
  mark('players');
  const names = ['רחל', 'שרה', 'לאה', 'רבקה'];
  for (let i = 0; i < names.length; i++) {
    const r = p.locator('.su-player').nth(i).locator('input');
    await go(r.nth(0)); await p.keyboard.type(names[i], { delay: 110 });
    await go(r.nth(1)); await p.keyboard.type('05' + String(20000000 + i * 1111111).slice(0, 8), { delay: 45 });
  }
  await p.waitForTimeout(500);
  mark('players_done');
  await go(p.locator('.su-foot button:has-text("הבא")'));
  await p.waitForSelector('.su-q'); await p.waitForTimeout(900);
  mark('questions');
  await p.waitForTimeout(1500);
  const cards = p.locator('.bank-card');
  for (const i of [1, 2]) {
    await go(cards.nth(i));
    await p.waitForTimeout(700);
    await p.mouse.wheel(0, 300); await p.waitForTimeout(700); await p.mouse.wheel(0, 300); await p.waitForTimeout(1800);
    await p.mouse.wheel(0, -600); await p.waitForTimeout(900);
    mark('bank' + i);
  }
  await go(cards.nth(0));
  await p.waitForTimeout(1300);
  mark('bank0');
  await go(p.locator('.su-length button:has-text("שעה")').first());
  await p.waitForTimeout(1800);
  mark('length');
  for (let k = 0; k < 3; k++) { await p.mouse.wheel(0, 220); await p.waitForTimeout(1000); }
  await p.mouse.wheel(0, -660); await p.waitForTimeout(900);
  mark('questions_done');
  await go(p.locator('.su-foot button:has-text("הבא")'));
  await p.waitForTimeout(900);
  mark('settings');
  await go(p.locator('input[placeholder="שם המשחק"]'));
  await p.keyboard.type('יום הולדת לשרה 🎂', { delay: 90 });
  await p.waitForTimeout(1000);
  await go(p.locator('.theme-dot').nth(4));
  await p.waitForTimeout(700);
  await go(p.locator('.theme-dot').nth(2));
  await p.waitForTimeout(700);
  mark('create');
  await go(p.locator('button:has-text("יצירת המשחק")'));
  await p.waitForSelector('.lchip'); await p.waitForTimeout(3000);
  mark('lobby');
  const vpath = await p.video().path();
  await ctx.close();
  fs.writeFileSync(D + '/setup-marks.json', JSON.stringify({ video: vpath, marks }, null, 1));
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
