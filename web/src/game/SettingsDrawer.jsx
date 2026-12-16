import { useState } from 'react';
import AudioSettings from '../pages/AudioSettings.jsx';
import ThemePicker from '../lib/ThemePicker.jsx';
import { Q_TIMERS, REC_TIMER, BOARD_SECS } from '../pages/SettingsPanel.jsx';
import { GenderToggle } from '../pages/PlayersEditor.jsx';
import { w } from '../lib/words.js';

const HOLDS = [5, 8, 12, 20];
const BOARDS = [[0, 'בלי'], [5, 'כל 5'], [8, 'כל 8'], [10, 'כל 10']];

function Switch({ checked, onChange }) {
  return (
    <label className="su-switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

function Chips({ value, options, onChange }) {
  return (
    <div className="su-timer">
      {options.map(([v, l]) => (
        <button key={v} className={Number(value) === v ? 'on' : ''} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

// פאנל צדדי לשינוי הגדרות באמצע המשחק – כל שינוי נכנס לתוקף מיד
export default function SettingsDrawer({ game, players = [], removed = [], soundOn, onToggleSound, onChange, onPlayer, onClose }) {
  const s = game.settings;
  const [saving, setSaving] = useState(false);
  const set = async (patch) => {
    setSaving(true);
    try {
      await onChange(patch);
    } finally {
      setSaving(false);
    }
  };
  const row = (title, desc, control) => (
    <div className="su-set-row">
      <div>
        <b>{title}</b>
        {desc && <small>{desc}</small>}
      </div>
      {control}
    </div>
  );

  return (
    <div className="drawer-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-label="הגדרות המשחק">
        <div className="drawer-head">
          <h2>⚙️ הגדרות</h2>
          <span className="muted">{saving ? 'שומר…' : 'כל שינוי נכנס לתוקף מיד'}</span>
          <button className="su-x" title="סגירה" onClick={onClose}>
            ✕
          </button>
        </div>

        <h3 className="drawer-sec">👥 {w('משתתפות', 'משתתפים')}</h3>
        <PlayersSection players={players} removed={removed} max={game.maxPlayers || 15} live={game.phase !== 'lobby'} onPlayer={onPlayer} />

        <h3 className="drawer-sec">🎮 המשחק</h3>
        <div className="su-set">
          {row(
            '⏳ זמן לכל שאלה',
            `כמה זמן השאלה מוצגת להצבעה · מומלץ ${REC_TIMER} שנ׳`,
            <Chips value={s.timerSec} options={Q_TIMERS.map((t) => [t, `${t}${t === REC_TIMER ? ' ⭐' : ''}`])} onChange={(v) => set({ timerSec: v })} />
          )}
          {row('⏩ משחק אוטומטי', 'תוצאות כשהזמן נגמר, ומעבר לבד לשאלה הבאה', <Switch checked={s.autoPlay} onChange={(v) => set({ autoPlay: v })} />)}
          {s.autoPlay &&
            row(
              '⏱ זמן הצגת התוצאות',
              'לפני המעבר לשאלה הבאה',
              <Chips value={s.resultsSec} options={HOLDS.map((t) => [t, `${t} שנ׳`])} onChange={(v) => set({ resultsSec: v })} />
            )}
          {row('🏆 טבלת מובילות', '', <Chips value={s.boardEvery} options={BOARDS} onChange={(v) => set({ boardEvery: v })} />)}
          {s.boardEvery > 0 &&
            row('⏱ זמן הצגת הטבלה', '', <Chips value={s.boardSec || 12} options={BOARD_SECS.map((t) => [t, `${t} שנ׳`])} onChange={(v) => set({ boardSec: v })} />)}
          {row(w('🙋‍♀️ מותר להצביע לעצמך', '🙋‍♂️ מותר להצביע לעצמך'), '', <Switch checked={s.allowSelfVote} onChange={(v) => set({ allowSelfVote: v })} />)}
          {row(w('✨ "מה למדתי עלייך?" בסוף', '✨ "מה למדתי עליך?" בסוף'), w('כרטיס אישי לכל משתתפת', 'כרטיס אישי לכל משתתף'), <Switch checked={s.profiles !== false} onChange={(v) => set({ profiles: v })} />)}
          {row(w('✅ להראות מי כבר הצביעה', '✅ להראות מי כבר הצביע'), '', <Switch checked={s.showVoters} onChange={(v) => set({ showVoters: v })} />)}
        </div>

        <h3 className="drawer-sec">🔊 שמע</h3>
        <div className="su-set">
          {row('🔔 צלילי משחק', 'שעון מתקתק, באזר וקונפטי', <Switch checked={soundOn} onChange={onToggleSound} />)}
          <AudioSettings live />
        </div>

        <h3 className="drawer-sec">🎨 צבעים</h3>
        <ThemePicker />
      </aside>
    </div>
  );
}

// שינוי שמות וטלפונים, החלפה, הסרה והוספת משתתפות – גם אחרי שהמשחק התחיל
function PlayersSection({ players, removed = [], max, live, onPlayer }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('f');
  const [msg, setMsg] = useState('');
  const [askDel, setAskDel] = useState(null);
  const full = players.length >= max;
  const add = async () => {
    if (!name.trim()) return;
    const ok = await onPlayer('add_player', { name, phone, gender });
    if (ok) {
      setMsg(`✓ ${name.trim()} ${gender === 'm' ? 'נוסף' : 'נוספה'}${live ? ` – ${gender === 'm' ? 'משתתף' : 'משתתפת'} מהשאלה הבאה` : ''}`);
      setGender('f');
      setName('');
      setPhone('');
    }
  };
  return (
    <div className="su-set dr-players">
      {players.map((p) => (
        <div className="dr-player" key={p.num}>
          <b className="num">{p.num}</b>
          <input
            type="text"
            defaultValue={p.name}
            key={p.num + p.name}
            title="שם"
            onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== p.name && onPlayer('rename', { num: p.num, name: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          />
          <input
            type="tel"
            className="ltr dr-phone"
            placeholder="טלפון"
            defaultValue={p.phone}
            key={'ph' + p.num + p.phone}
            title="מספר טלפון"
            onBlur={(e) => e.target.value.trim() !== p.phone && onPlayer('phone', { num: p.num, phone: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          />
          <GenderToggle value={p.gender} onChange={(g) => onPlayer('gender', { num: p.num, gender: g })} />
          <span className={`dot ${p.connected ? 'on' : ''}`} title={p.connected ? w('מחוברת', 'מחובר') : w('לא מחוברת', 'לא מחובר')} />
          {askDel === p.num ? (
            <span className="dr-ask">
              להסיר?
              <button className="btn small danger" onClick={() => (setAskDel(null), onPlayer('remove_player', { num: p.num }))}>
                כן
              </button>
              <button className="btn small ghost" onClick={() => setAskDel(null)}>
                לא
              </button>
            </span>
          ) : (
            <button className="dr-del" title="הסרה מהמשחק" onClick={() => setAskDel(p.num)}>
              🗑️
            </button>
          )}
        </div>
      ))}
      {full ? (
        <p className="muted">{w(`הגעתן למקסימום של ${max} משתתפות במשחק.`, `הגעתם למקסימום של ${max} משתתפים במשחק.`)}</p>
      ) : (
        <div className="dr-add">
          <input type="text" placeholder="שם" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="tel" placeholder="טלפון" value={phone} onChange={(e) => setPhone(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <GenderToggle value={gender} onChange={setGender} />
          <button className="btn small primary" onClick={add}>
            + הוספה
          </button>
        </div>
      )}
      {msg && <p className="muted">{msg}</p>}
      {removed.length > 0 && (
        <div className="dr-removed">
          <b>{w('🙈 הוסרו מהמשחק', '🙈 הוסרו מהמשחק')}</b>
          {removed.map((p) => (
            <div className="dr-removed-row" key={p.num}>
              <span className="num">{p.num}</span>
              <span>{p.name}</span>
              <button className="btn small" disabled={full} onClick={() => onPlayer('restore_player', { num: p.num })}>
                ↩ {p.gender === 'm' ? 'להחזיר אותו' : 'להחזיר אותה'}
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="muted dr-note">
        {players.length} מתוך {max} · שם וטלפון משתנים כשיוצאים מהשדה. {w('להחלפת משתתפת – כותבים שם וטלפון חדשים באותה שורה. הסרה מסתירה אותה מהמשחק (הנקודות שלה נשמרות, ואפשר להחזיר אותה למטה), והמספרים של האחרות לא משתנים.', 'להחלפת משתתף – כותבים שם וטלפון חדשים באותה שורה. הסרה מסתירה אותו מהמשחק (הנקודות שלו נשמרות, ואפשר להחזיר אותו למטה), והמספרים של האחרים לא משתנים.')}
      </p>
    </div>
  );
}
