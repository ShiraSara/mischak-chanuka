// Gemini מדומה לפיתוח מקומי (פורט 9998): מחזיר משפטים קבועים ל"מה למדתי עלייך?".
// הרצה: node tools/mock-gemini.mjs [log-file]   ·   ב-.dev.vars: GEMINI_BASE_URL=http://127.0.0.1:9998
// השהיה מלאכותית (לבדיקת המסלול האיטי): echo 6000 > /tmp/ai-delay  (או AI_DELAY_FILE=...)
import http from 'node:http';
import fs from 'node:fs';
const S = {
  'רחל': 'רחל – מלכת הצחוק הבלתי מעורערת. אם יש שקט בחדר, זה רק כי היא עוד לא הגיעה 😂',
  'שרה': 'שרה – זו שתמיד יודעת איפה המפתחות, מה השעה ומי צריכה עזרה. החבורה בלעדייה? אבודה 🗝️',
  'לאה': 'לאה – הרומנטיקנית של החבורה. מסוגלת לבכות מפרסומת של מרגרינה 🥹',
  'רבקה': 'רבקה – תמיד מגיעה אחרונה, אבל עם הכי הרבה סיפורים. שווה לחכות ⏰',
  'מיכל': 'מיכל – המסתורית של החבורה. אף אחת לא הצליחה לפענח אותה… עדיין 🕵️‍♀️',
};
http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => (body += c));
  req.on('end', async () => {
    const delay = fs.existsSync(process.env.AI_DELAY_FILE || '/tmp/ai-delay') ? Number(fs.readFileSync(process.env.AI_DELAY_FILE || '/tmp/ai-delay', 'utf8')) : 0;
    if (req.method === 'POST' && delay) await new Promise((r) => setTimeout(r, delay));
    if (req.method === 'POST' && process.argv[2]) fs.appendFileSync(process.argv[2] + '.bodies', body.replace(/\n/g, ' ') + '\n');
    if (process.argv[2]) fs.appendFileSync(process.argv[2], `${new Date().toISOString()} ${req.method} ${req.url}\n`);
    res.writeHead(200, { 'content-type': 'application/json' });
    if (req.method === 'GET') return res.end(JSON.stringify({ models: [{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }] }));
    const j = JSON.parse(body || '{}');
    const txt = j.contents[0].parts.map((p) => p.text || '').join('\n');
    const data = JSON.parse(txt.slice(txt.indexOf('[')));
    const out = { profiles: data.map((d) => ({ num: d.num, sentence: d.profile?.length ? `תעודת זהות: ${d.name}\nמאפיינים: דברנית, חיה בזמן משלה, פוסלת הכול\nסימן היכר: "אני בדרך" כשהיא עוד בפיג'מה\nהערות: הוועדה מבקשת לעדכן את השעון 🙈` : (S[d.name] || `${d.name} – כוכבת 🌟`) })) };
    res.end(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(out) }] }, finishReason: 'STOP' }] }));
  });
}).listen(9998);
