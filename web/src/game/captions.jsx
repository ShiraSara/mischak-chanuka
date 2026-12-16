import { createPortal } from 'react-dom';
import { w } from '../lib/words.js';

// הכיתוב מוצג כ"מדבקה" מחוץ לריבוע (caption-slot ב-Game.jsx) – כך הוא יכול להיות גדול בלי להקטין את השאלה
export function FloatCaption({ children, results }) {
  const el = <div className={`fun-caption float ${results ? 'results' : ''}`}>{children}</div>;
  const slot = typeof document !== 'undefined' && document.getElementById('caption-slot');
  return slot ? createPortal(el, slot) : el;
}
// כיתובים חמודים שמגיבים למה שקורה במשחק. נבחרים לפי מספר השאלה כדי שלא יתחלפו כל שנייה.
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];

// בזמן שאלה: לפי הזמן שנשאר ומספר המצביעות
export function questionCaption({ leftRatio, votes, total, qIndex }) {
  if (total > 0 && votes >= total) return pick(w(['כולן הצביעו! ⚡', 'איזה מהירות! 🚀', 'כולן כבר בפנים 🙌'], ['כולם הצביעו! ⚡', 'איזה מהירות! 🚀', 'כולם כבר בפנים 🙌']), qIndex);
  if (leftRatio == null) return null;
  if (votes === 0 && leftRatio <= 0.45) return pick(w(['מפחדות? 😅', 'נו, מישהי? 🙈', 'השקט הזה חשוד… 🤫', 'מישהי ערה פה? 😴'], ['מפחדים? 😅', 'נו, מישהו? 🙈', 'השקט הזה חשוד… 🤫', 'מישהו ער פה? 😴']), qIndex);
  if (votes < total / 2 && leftRatio <= 0.3) return pick(['הזמן אוזל! ⏳', 'מהר מהר! 🏃‍♀️', 'עוד כמה שניות… 👀'], qIndex);
  return null;
}

// בתוצאות: לפי איך שההצבעה נגמרה
export function resultsCaption({ results, votes, type, qIndex }) {
  if (!votes) return pick(w(['אף אחת לא העזה… 🤐', 'שתיקה רועמת 🤫'], ['אף אחד לא העז… 🤐', 'שתיקה רועמת 🤫']), qIndex);
  const top = results[0];
  const second = results[1]?.count || 0;
  const winners = results.filter((r) => r.count === top.count);
  const isPerson = type === 'names' && !top.extra;
  if (votes === 1) return pick(w(['רק אחת העזה להצביע 🙈', 'קול אחד ויחיד 🎤'], ['רק אחד העז להצביע 🙈', 'קול אחד ויחיד 🎤']), qIndex);
  if (top.count === votes && votes >= 2)
    return isPerson ? pick([w(`זה ממש את, ${top.label}! 💯`, `זה ממש אתה, ${top.label}! 💯`), `${top.label}, אין על מה להתווכח 😂`, `פה אחד – ${top.label}! 🎯`], qIndex) : pick(w(['כולן מסכימות! 🤝', 'פה אחד! 🎯'], ['כולם מסכימים! 🤝', 'פה אחד! 🎯']), qIndex);
  if (winners.length > 1) return pick(['היה צמוד! 😮', 'אין הכרעה! 🤷‍♀️'], qIndex);
  if (top.count / votes >= 0.7 && votes >= 3) return isPerson ? pick([`ממש מתאים לך, ${top.label} 😉`, `ניצחון מוחץ ל${top.label}! 🏆`], qIndex) : 'ניצחון מוחץ! 🏆';
  if (top.count - second === 1 && votes >= 4) return pick(['היה צמוד! 😮', 'על חוד הקול 🔥'], qIndex);
  return null;
}
