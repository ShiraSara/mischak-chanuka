import { BRAND } from '../lib/theme.js';
import Wave from '../lib/Wave.jsx';
import { useEffect, useState } from 'react';
import { playSound } from '../lib/sound.js';
import { w } from '../lib/words.js';

export const COUNTDOWN_FROM = 3;
// ספירה לאחור לפני מסך המנצחות: "ועכשיו – למנצחות!" ואז 3, 2, 1
function WinnersCountdown({ soundOn }) {
  const [n, setN] = useState(COUNTDOWN_FROM + 1); // הצעד הראשון – רק הכותרת
  useEffect(() => {
    if (soundOn) playSound(n > COUNTDOWN_FROM ? 'drumroll' : n > 0 ? 'drum' : 'fanfare');
    if (n <= 0) return;
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return (
    <div className="cd-wrap">
      <div className="cd-title">🥁 {w('ועכשיו – למנצחות!', 'ועכשיו – למנצחים!')}</div>
      <div className="cd-num" key={n}>
        {n > COUNTDOWN_FROM ? '🏆' : n > 0 ? n : '🎉'}
      </div>
    </div>
  );
}

// מה שמופיע על ה"דלתות" כשהן סגורות
export default function CurtainLabel({ label, state, onStart, soundOn, phoneInfo }) {
  if (!label) return null;
  if (label.kind === 'lobby' && state) {
    const g = state.game;
    const conn = state.players.filter((p) => p.connected).length;
    return (
      <>
        <div className="lobby-brand">
          <div className="marquee">{BRAND}</div>
          <Wave />
        </div>
        {g.settings.title && <div className="lobby-title">{g.settings.title}</div>}
        <div className="lobby-chips">
          {state.players.map((p) => (
            <span key={p.num} className={`lchip ${p.connected ? 'on' : ''}`}>
              <b>{p.num}</b>
              {p.name}
            </span>
          ))}
        </div>
        <div className="curtain-sub small">
          {conn === state.players.length ? w('✓ כולן מחוברות!', '✓ כולם מחוברים!') : `${conn} מתוך ${state.players.length} ${w('מחוברות', 'מחוברים')}`}
        </div>
        <div className="lobby-howto">
          <b className="lh-title">📋 לפני שמתחילים</b>
          <ol>
            <li>
              ☎ {w('מתקשרות', 'מתקשרים')} ל-<b className="ltr">{phoneInfo || 'מספר המשחק'}</b> מהטלפון {w('שנרשמתן איתו', 'שנרשמתם איתו')}
            </li>
            <li>⏳ ההתחברות לוקחת בערך 30 שניות – {w('חכו ואל תנתקו', 'חכו ואל תנתקו')} את הטלפון</li>
            <li>
              ☝️ מצביעים: {w('מקישות', 'מקישים')} את המספר ואחריו <b>סולמית #</b>
            </li>
            <li>⚙️ הגדרות באמצע המשחק (שמות, טלפונים, זמנים, מנגינה) – בכפתור ⚙️ בפינה למטה</li>
            <li>📄 בסוף המשחק אפשר להוריד PDF עם כל התוצאות</li>
          </ol>
        </div>
        {onStart && (
          <button className="btn start-btn" onClick={onStart}>
            START <span className="ic">▶</span>
          </button>
        )}
        {g.settings.boardEvery > 0 && (
          <div className="curtain-sub small">{w('🏆 מי שמצביעה כמו הרוב – וגם מהר – צוברת נקודות!', '🏆 מי שמצביע כמו הרוב – וגם מהר – צובר נקודות!')}</div>
        )}
      </>
    );
  }
  if (label.kind === 'question' && label.topic)
    return (
      <div className="topic-card">
        <span className="topic-kicker">נושא חדש</span>
        <div className="topic-name">{label.topic}</div>
        <span className="topic-q">
          שאלה {label.index + 1} מתוך {label.total}
        </span>
      </div>
    );
  if (label.kind === 'question')
    return (
      <div className="q-sticker">
        <div className="k">שאלה</div>
        <div className="marquee big">{label.index + 1}</div>
        <div className="k">מתוך {label.total}</div>
      </div>
    );
  if (label.kind === 'board')
    return (
      <div className="q-sticker">
        <div className="marquee">🏆</div>
        <div className="k" style={{ marginTop: 6, fontSize: '2.2rem', fontWeight: 900 }}>טבלת המובילות</div>
      </div>
    );
  if (label.kind === 'ended') return <WinnersCountdown soundOn={soundOn} />;
  return null;
}
