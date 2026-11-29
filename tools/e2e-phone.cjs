// בדיקת רצף הקו הטלפוני (/yemot) מול wrangler dev מקומי. דרישות: קוד TEST1.
const { chromium } = require('playwright');
(async () => {
  const B = 'http://127.0.0.1:8787';
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(B); await p.evaluate(() => localStorage.clear()); await p.goto(B);
  await p.fill('.code-input', 'TEST1'); await p.click('button:has-text("נכנסות")'); await p.waitForSelector('.su-hero');
  const ph = ['0529999001', '0529999002'];
  for (let i = 0; i < 2; i++) { const r = p.locator('.su-player').nth(i).locator('input'); await r.nth(0).fill('שם' + i); await r.nth(1).fill(ph[i]); }
  await p.click('.su-foot button:has-text("הבא")'); await p.waitForSelector('.su-q');
  await p.click('button:has-text("ניקוי הסימון")'); await p.locator('.su-q').nth(0).locator('.su-tick').click();
  await p.click('.su-foot button:has-text("הבא")'); await p.click('button:has-text("יצירת המשחק")'); await p.waitForSelector('.lchip');
  const act = (a) => p.evaluate(async (a) => fetch('/api/games/' + localStorage.getItem('seker_game') + '/action', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + localStorage.getItem('seker_token') }, body: JSON.stringify({ action: a }) }), a);
  let v = null; const id = 'seq' + Date.now();
  const hit = async (label, extra = '') => { const t = await (await fetch(`${B}/yemot?ApiCallId=${id}&ApiPhone=${ph[0]}${extra}`)).text(); console.log(label.padEnd(26), '→', decodeURIComponent(t)); const m = t.match(/=(v\d+),/); if (m) v = m[1]; };
  await hit('1. call in (lobby)');
  await hit('2. timeout, no key (lobby)', `&${v}=None`);
  await act('start'); await new Promise((r) => setTimeout(r, 3500));
  await hit('3. timeout (question)', `&${v}=None`);
  await hit('4. pressed 1#', `&${v}=1`);
  await hit('5. timeout after vote', `&${v}=None`);
  await act('reveal');
  await hit('6. timeout (results)', `&${v}=None`);
  await b.close();
})();
