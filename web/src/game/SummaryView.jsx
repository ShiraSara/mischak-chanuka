import { useEffect, useState } from 'react';
import ProfilesShow from './ProfilesShow.jsx';
import Confetti from './Confetti.jsx';
import { playSound } from '../lib/sound.js';
import { printSummary } from '../lib/summaryPdf.js';
import { api } from '../lib/api.js';
import { w } from '../lib/words.js';

const TO_PROFILES_SEC = 12; // כמה שניות המנצחת על המסך לפני "מה למדתי עלייך?" (או לפני מסך התודה)
export const THANKS_TEXT = 'תודה ששיחקתם איתנו! מקווים שנהניתם, נתראה במשחק הבא!';

// סוף המשחק: מסך ניצחון חגיגי, סיכום PDF, ואחרי כמה שניות – מעבר לבד לכרטיסים האישיים
export default function SummaryView({ state, soundOn }) {
  const profilesOn = state.game.settings.profiles !== false;
  const [stage, setStage] = useState('winner'); // winner | profiles | thanks
  const [seen, setSeen] = useState(false); // כבר ראו את הכרטיסים – לא עוברים שוב לבד
  const [left, setLeft] = useState(TO_PROFILES_SEC);

  useEffect(() => {
    if (stage === 'winner' && soundOn) {
      playSound('fanfare');
      playSound('applause');
    }
    if (stage === 'thanks' && soundOn) playSound('applause-short');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    if (stage !== 'winner' || seen) return;
    if (left <= 0) return setStage(profilesOn ? 'profiles' : 'thanks');
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, left, profilesOn, seen]);

  // סיכום PDF: הדירוג, מי ניצחה בכל שאלה, והכרטיסים של ה-AI (אם כבר נכתבו – נשמרים, בלי פנייה נוספת)
  const pdf = async () => {
    let profiles = null;
    if (profilesOn) profiles = (await api(`/api/games/${state.game.id}/profiles`, { method: 'POST', body: {} }).catch(() => null))?.profiles || null;
    printSummary(state, profiles);
  };

  if (stage === 'profiles')
    return (
      <ProfilesShow
        gameId={state.game.id}
        title={state.game.settings.title}
        onPdf={pdf}
        soundOn={soundOn}
        onClose={() => {
          setSeen(true);
          setStage('winner');
        }}
        onDone={() => {
          setSeen(true);
          setStage('thanks');
        }}
      />
    );

  if (stage === 'thanks')
    return (
      <div className="end-wrap thanks-stage">
        <Confetti full />
        <div className="thanks-heart">💖</div>
        <div className="thanks-text">{THANKS_TEXT}</div>
        {state.game.settings.title && <div className="end-kicker">{state.game.settings.title}</div>}
        <div className="end-actions">
          <button className="btn ghost" onClick={() => setStage('winner')}>
            🏆 {w('חזרה למנצחות', 'חזרה למנצחים')}
          </button>
          {profilesOn && (
            <button className="btn ghost" onClick={() => setStage('profiles')}>
              ✨ שוב: {w('מה למדתי עלייך?', 'מה למדתי עליך?')}
            </button>
          )}
          <button className="btn gold" onClick={pdf}>
            📄 סיכום המשחק (PDF)
          </button>
        </div>
      </div>
    );

  const ranking = state.scores?.ranking || [];
  const topPts = ranking[0]?.points || 0;
  const winners = topPts > 0 ? ranking.filter((p) => p.points === topPts) : [];
  const next = ranking.filter((p) => !winners.includes(p) && p.points > 0).slice(0, 2);
  const fastest = state.scores?.fastest;

  return (
    <div className="end-wrap win-stage">
      <Confetti full />
      {state.game.settings.title && <div className="end-kicker">🎊 {state.game.settings.title}</div>}

      {winners.length ? (
        <div className="win-hero">
          <div className="win-rays" />
          <div className="win-kicker">{winners.length > 1 ? w('🎉 תיקו! והמנצחות הן… 🎉', '🎉 תיקו! והמנצחים הם… 🎉') : winners[0].gender === 'm' ? '🎉 והמנצח הוא… 🎉' : '🎉 והמנצחת היא… 🎉'}</div>
          <div className="win-row">
            <div className="win-trophy">🏆</div>
            <div className={`win-name ${winners.length > 1 ? 'many' : ''}`}>{winners.map((w) => w.name).join(' & ')}</div>
            <div className="win-trophy flip">🏆</div>
          </div>
          <div className="win-pts">{topPts} נקודות</div>
        </div>
      ) : (
        <div className="win-hero">
          <div className="win-rays" />
          <div className="win-trophy">🎉</div>
          <div className="win-name many">{w('תודה ששיחקתן!', 'תודה ששיחקתם!')}</div>
        </div>
      )}

      {(next.length > 0 || fastest) && (
        <div className="end-more">
          {next.map((p) => (
            <div key={p.num} className="end-card">
              <span className="m">{p.points === next[0].points ? '🥈' : '🥉'}</span>
              <span>
                <b>{p.name}</b>
                <small>{p.points} נקודות</small>
              </span>
            </div>
          ))}
          {fastest && (
            <div className="end-card fast">
              <span className="m">⚡</span>
              <span>
                <b>{fastest.name}</b>
                <small>{fastest.gender === 'm' ? 'הכי מהיר' : 'הכי מהירה'}</small>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="end-actions">
        <button className="btn gold" onClick={pdf}>
          📄 סיכום המשחק (PDF)
        </button>
        {profilesOn && (
          <button className="btn primary" onClick={() => setStage('profiles')}>
            ✨ {w('אז מה למדתי עלייך?', 'אז מה למדתי עליך?')}
          </button>
        )}
        {!seen && <span className="end-next">{w('ממשיכות', 'ממשיכים')} בעוד {left}…</span>}
      </div>
    </div>
  );
}
