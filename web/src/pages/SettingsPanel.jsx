export const DEFAULT_SETTINGS = { timerSec: 20, shuffle: false, mixTopics: false, allowSelfVote: true, autoReveal: false, showVoters: true, boardEvery: 8, autoPlay: true, resultsSec: 5, boardSec: 12, title: '', profiles: true };

// הרשימות כוללות תמיד גם את ערך ברירת המחדל שהמנהלת קבעה (אם הוא לא אחד מהכפתורים)
const withValue = (list, v) => (v == null || list.includes(v) ? list : [...list, v].sort((a, b) => a - b));
export let BOARDS = [[0, 'בלי'], [5, 'כל 5'], [8, 'כל 8'], [10, 'כל 10']];
export let HOLDS = [5, 8, 12, 20];
export let Q_TIMERS = [10, 15, 20, 30, 45, 60];
export let REC_TIMER = 20; // זמן מומלץ לשאלה (= ברירת המחדל מהניהול)
export let BOARD_SECS = [8, 12, 20, 30];
// זמני ברירת המחדל שהמנהלת קבעה במסך הניהול (מגיעים מ-/api/me)
export function setSiteDefaults(d) {
  if (!d) return;
  Object.assign(DEFAULT_SETTINGS, d);
  REC_TIMER = d.timerSec;
  Q_TIMERS = withValue(Q_TIMERS, d.timerSec);
  HOLDS = withValue(HOLDS, d.resultsSec);
  BOARD_SECS = withValue(BOARD_SECS, d.boardSec);
  if (!BOARDS.some(([v]) => v === d.boardEvery)) BOARDS = [...BOARDS, [d.boardEvery, `כל ${d.boardEvery}`]].sort((a, b) => a[0] - b[0]);
}

import ThemePicker from '../lib/ThemePicker.jsx';
import AudioSettings from './AudioSettings.jsx';
import { w } from '../lib/words.js';


function Switch({ checked, onChange }) {
  return (
    <label className="su-switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

// שלב 3: הגדרות + סיכום לפני יצירת המשחק
export default function SettingsPanel({ settings, setSettings, playersCount, questionsCount }) {
  const set = (k, v) => setSettings({ ...settings, [k]: v });
  const row = (k, title, desc) => (
    <div className="su-set-row">
      <div>
        <b>{title}</b>
        <small>{desc}</small>
      </div>
      <Switch checked={settings[k]} onChange={(v) => set(k, v)} />
    </div>
  );

  // הערכה גסה: זמן הצבעה + וילון + הצגת תוצאות

  return (
    <div className="su-card">
      <div className="su-card-head">
        <div>
          <h2>כמה הגדרות אחרונות</h2>
          <p>אפשר להשאיר הכל כמו שזה ופשוט ליצור את המשחק.</p>
        </div>
      </div>

      <div className="su-set">
        <div className="su-set-row">
          <div>
            <b>🏷️ שם המשחק</b>
            <small>לא חובה – יופיע על המסך מתחת ל-ALL IN. למשל: "יום ההולדת של שירה"</small>
          </div>
          <input
            type="text"
            value={settings.title}
            maxLength={60}
            placeholder="שם המשחק"
            style={{ maxWidth: 320 }}
            onChange={(e) => set('title', e.target.value)}
          />
        </div>
        <div className="su-set-row">
          <div>
            <b>⏳ זמן לכל שאלה</b>
            <small>{w('כמה זמן השאלה והתשובות מוצגות כדי שכולן יספיקו להקיש.', 'כמה זמן השאלה והתשובות מוצגות כדי שכולם יספיקו להקיש.')} מומלץ {REC_TIMER} שניות. ({w('שאלה שהגדרת לה זמן משלה', 'שאלה שהגדרתם לה זמן משלה')} – נשארת עם הזמן שלה)</small>
          </div>
          <div className="su-timer">
            {Q_TIMERS.map((t) => (
              <button key={t} className={`${Number(settings.timerSec) === t ? 'on' : ''} ${t === REC_TIMER ? 'rec' : ''}`} onClick={() => set('timerSec', t)}>
                {t} שנ׳{t === REC_TIMER ? ' ⭐' : ''}
              </button>
            ))}
          </div>
        </div>
        <div className="su-set-row">
          <div>
            <b>🏆 טבלת מובילות</b>
            <small>{w('ניקוד למי שמצביעה כמו הרוב ובונוס למהירות – ומדי כמה שאלות מציגים מי מובילה ומי הכי מהירה', 'ניקוד למי שמצביע כמו הרוב ובונוס למהירות – ומדי כמה שאלות מציגים מי מוביל ומי הכי מהיר')}</small>
          </div>
          <div className="su-timer">
            {BOARDS.map(([v, l]) => (
              <button key={v} className={Number(settings.boardEvery) === v ? 'on' : ''} onClick={() => set('boardEvery', v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        {Number(settings.boardEvery) > 0 && (
          <div className="su-set-row">
            <div>
              <b>⏱ כמה זמן להציג את טבלת המובילות</b>
              <small>במשחק אוטומטי – אחרי הזמן הזה ממשיכים לשאלה הבאה</small>
            </div>
            <div className="su-timer">
              {BOARD_SECS.map((t) => (
                <button key={t} className={Number(settings.boardSec || 12) === t ? 'on' : ''} onClick={() => set('boardSec', t)}>
                  {t} שנ׳
                </button>
              ))}
            </div>
          </div>
        )}
        <AudioSettings />
        <div className="su-set-row">
          <div>
            <b>🎨 צבעי המשחק</b>
            <small>אפשר להחליף גם באמצע המשחק</small>
          </div>
          <ThemePicker />
        </div>
        {row('shuffle', '🔀 ערבוב סדר השאלות', 'בתוך כל נושא – השאלות יופיעו בסדר אקראי')}
        {row('mixTopics', '🎲 ערבוב בין הנושאים', 'כל השאלות מכל הנושאים מעורבבות יחד – בלי לשחק נושא אחרי נושא')}
        {row('profiles', w('✨ "אז מה למדתי עלייך?" בסוף המשחק', '✨ "אז מה למדתי עליך?" בסוף המשחק'), w('כרטיס אישי לכל משתתפת עם משפט שנון שה-AI כותב לפי מה שהקבוצה בחרה בה', 'כרטיס אישי לכל משתתף עם משפט שנון שה-AI כותב לפי מה שהקבוצה בחרה בו'))}
        {row('allowSelfVote', '🙋‍♀️ מותר להצביע לעצמך', 'כשהתשובות הן שמות – אפשר לבחור גם בעצמך')}
        {row(
          'autoPlay',
          '⏩ משחק אוטומטי',
          w('כשהזמן של השאלה נגמר (או כשכולן הצביעו) התוצאות מוצגות לבד, ואחרי כמה שניות עוברים לשאלה הבאה', 'כשהזמן של השאלה נגמר (או כשכולם הצביעו) התוצאות מוצגות לבד, ואחרי כמה שניות עוברים לשאלה הבאה')
        )}
        {settings.autoPlay && (
          <div className="su-set-row">
            <div>
              <b>⏱ כמה זמן להציג את התוצאות</b>
              <small>לפני המעבר לשאלה הבאה. אפשר לעצור באמצע המשחק בכפתור ⏸</small>
            </div>
            <div className="su-timer">
              {HOLDS.map((t) => (
                <button key={t} className={Number(settings.resultsSec) === t ? 'on' : ''} onClick={() => set('resultsSec', t)}>
                  {t} שנ׳
                </button>
              ))}
            </div>
          </div>
        )}
        {row('showVoters', w('✅ להראות מי כבר הצביעה', '✅ להראות מי כבר הצביע'), w('על המסך יופיע מי הצביעה – בלי לגלות מה היא בחרה', 'על המסך יופיע מי הצביע – בלי לגלות מה הוא בחר'))}
      </div>

      <div className="su-summary">
        <div>
          <b>{playersCount}</b>
          <span>{w('משתתפות', 'משתתפים')}</span>
        </div>
        <div>
          <b>{questionsCount}</b>
          <span>שאלות</span>
        </div>
      </div>
    </div>
  );
}
