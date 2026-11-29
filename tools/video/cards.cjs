const { chromium } = require('playwright');
(async () => {
  const D = process.argv[2];
  const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800;900&family=Heebo:wght@500;700&display=swap">';
  const base = `* { box-sizing: border-box; margin: 0; } html, body { width: 1280px; height: 720px; overflow: hidden; } body { font-family: 'Heebo', Arial, sans-serif; }`;
  const card = (inner) => `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">${FONT}<style>${base}
    body { background: #181B3F; color: #fff; }
    .c { position: absolute; inset: 0; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
    .glow { position: absolute; border-radius: 50%; filter: blur(50px); opacity: .55; }
    .g1 { width: 620px; height: 620px; background: #CE63B4; top: -260px; left: -200px; }
    .g2 { width: 620px; height: 620px; background: #61579F; bottom: -280px; right: -220px; }
    .k { position: relative; background: #6BF5FA; color: #181B3F; font-family: Rubik; font-weight: 800; font-size: 30px; border-radius: 99px; padding: 6px 26px; }
    .b { position: relative; font-family: Rubik; font-weight: 900; font-size: 140px; color: #6BF5FA; text-shadow: 8px 8px 0 #CE63B4; direction: ltr; line-height: 1.05; margin-top: 18px; }
    .t { position: relative; font-family: Rubik; font-weight: 800; font-size: 46px; margin-top: 18px; line-height: 1.25; }
    .t em { font-style: normal; color: #CE63B4; }
    .ph { position: relative; margin-top: 30px; background: #6BF5FA; color: #181B3F; font-family: Rubik; font-weight: 900; font-size: 44px; border-radius: 18px; padding: 8px 30px; direction: ltr; }
    .cta { position: relative; margin-top: 22px; background: #CE63B4; border-radius: 18px; padding: 10px 30px; font-family: Rubik; font-weight: 800; font-size: 34px; }
    .cr { position: absolute; bottom: 16px; left: 0; right: 0; font-size: 18px; color: rgba(255,255,255,.55); direction: ltr; }
  </style></head><body><div class="c"><div class="glow g1"></div><div class="glow g2"></div>${inner}</div></body></html>`;
  const cap = (text) => `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">${FONT}<style>${base}
    body { background: transparent; }
    .cap { position: absolute; top: 26px; left: 50%; transform: translateX(-50%); white-space: nowrap; background: #181B3F; color: #fff; font-family: Rubik; font-weight: 800;
      font-size: 40px; padding: 12px 34px; border-radius: 20px; border: 4px solid #6BF5FA; box-shadow: 8px 8px 0 #CE63B4; }
  </style></head><body><div class="cap">${text}</div></body></html>`;
  const items = {
    intro: card(`<span class="k">🎉 משחק קליקרים לקבוצות</span><div class="b">Crazy girls</div><div class="t">כולן משחקות. כולן צוחקות.<br><em>מכל טלפון – גם כשר.</em></div>`),
    outro: card(`<div class="b" style="font-size:110px">Crazy girls</div><div class="t">המשחק לאירוע הבא שלכן</div><div class="ph">☎ 077-2269931</div><div class="cr">Music: www.bensound.com</div>`),
    cap1: cap('📞 כולן מתקשרות מהטלפון – גם כשר'),
    cap2: cap('❓ שאלה עולה – וכל אחת מקישה תשובה'),
    cap3: cap('😂 התוצאות מתגלות בבת אחת'),
    cap4: cap('🏆 ניקוד, ומסך ניצחון חגיגי'),
    cap5: cap('✨ ובסוף – משפט אישי לכל אחת מה-AI'),
    sec1: card(`<span class="k">⏱️ קל ומהיר</span><div class="t" style="font-size:70px">מכינות משחק תוך דקה</div>`),
    sec2: card(`<span class="k">🎉 יאללה</span><div class="t" style="font-size:70px">ועכשיו… משחקות!</div>`),
    scap1: cap('1️⃣ נכנסות עם הקוד שקיבלתן'),
    scap2: cap('2️⃣ שמות המשתתפות – או ייבוא מאקסל'),
    scap3: cap('3️⃣ בוחרות מאגר שאלות – קלאסי, נועז, משפחתי…'),
    scap4: cap('4️⃣ כמה זמן משחקים? והשאלות נבחרות לבד'),
    scap5: cap('5️⃣ שם לאירוע, צבעים – ויצירת המשחק!'),
  };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  for (const [k, html] of Object.entries(items)) {
    await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${D}/${k}.png`, omitBackground: /cap/.test(k) });
  }
  await b.close();
  console.log('ok');
})();
