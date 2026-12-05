import { useEffect, useState } from 'react';
import { adminApi } from './adminApi.js';

// זמני ברירת המחדל למשחק חדש – מה שמסומן מראש אצל הלקוחה במסך ההכנה (היא יכולה לשנות לכל משחק)
const FIELDS = [
  { k: 'timerSec', title: '⏳ זמן לכל שאלה', desc: 'כמה שניות יש להקיש תשובה. מסומן ⭐ "מומלץ" אצל הלקוחה', opts: [10, 15, 20, 25, 30, 45, 60], unit: 'שנ׳', min: 10, max: 60 },
  { k: 'resultsSec', title: '📊 כמה זמן להציג את התוצאות', desc: 'במשחק אוטומטי – אחרי הזמן הזה עוברים לשאלה הבאה', opts: [3, 5, 8, 12, 20], unit: 'שנ׳', min: 3, max: 60 },
  { k: 'boardEvery', title: '🏆 טבלת מובילות – כל כמה שאלות', desc: '0 = בלי טבלת מובילות', opts: [0, 5, 8, 10], unit: 'שאלות', min: 0, max: 20, label: (v) => (v ? `כל ${v}` : 'בלי') },
  { k: 'boardSec', title: '⏱ כמה זמן להציג את טבלת המובילות', desc: '', opts: [8, 12, 20, 30], unit: 'שנ׳', min: 5, max: 60 },
];

export default function DefaultsPanel({ pw }) {
  const [d, setD] = useState(null);
  const [factory, setFactory] = useState(null);
  const [saved, setSaved] = useState(null); // מה ששמור כרגע בשרת
  const [msg, setMsg] = useState('');

  useEffect(() => {
    adminApi('/api/admin/defaults', pw)
      .then((r) => (setD(r.defaults), setSaved(r.defaults), setFactory(r.factory)))
      .catch((e) => setMsg('⚠️ ' + e.message));
  }, [pw]);

  const save = async (next = d) => {
    setMsg('');
    try {
      const r = await adminApi('/api/admin/defaults', pw, 'PUT', { defaults: next });
      setD(r.defaults);
      setSaved(r.defaults);
      setMsg('✓ נשמר – משחקים חדשים יתחילו עם הזמנים האלה');
    } catch (e) {
      setMsg('⚠️ ' + e.message);
    }
  };

  if (!d) return <div className="su-card">{msg || 'טוען…'}</div>;
  const changed = JSON.stringify(d) !== JSON.stringify(saved);
  return (
    <div className="su-card">
      <div className="su-card-head">
        <div>
          <h2>⏱ זמני ברירת המחדל</h2>
          <p>מה שמסומן מראש לכל לקוחה כשהיא מכינה משחק חדש. היא עדיין יכולה לשנות את זה לכל משחק (וגם באמצע המשחק).</p>
        </div>
      </div>
      <div className="ad-form">
        {FIELDS.map((f) => {
          const preset = f.opts.includes(d[f.k]);
          return (
            <div className="full" key={f.k}>
              <label className="ad-label">
                {f.title} {f.desc && <small>{f.desc}</small>}
              </label>
              <div className="ad-pick">
                {f.opts.map((v) => (
                  <button type="button" key={v} className={d[f.k] === v ? 'on' : ''} onClick={() => setD({ ...d, [f.k]: v })}>
                    {f.label ? f.label(v) : `${v} ${f.unit}`}
                  </button>
                ))}
                <input
                  type="number"
                  min={f.min}
                  max={f.max}
                  placeholder={`אחר (${f.unit})`}
                  value={preset ? '' : d[f.k]}
                  onChange={(e) => e.target.value !== '' && setD({ ...d, [f.k]: Number(e.target.value) })}
                />
              </div>
            </div>
          );
        })}
        <div className="ad-submit row">
          <button className="btn primary big" disabled={!changed} onClick={() => save()}>
            {changed ? 'שמירה 💾' : '✓ שמור'}
          </button>
          {factory && JSON.stringify(saved) !== JSON.stringify(factory) && (
            <button className="btn ghost" onClick={() => save(factory)}>
              חזרה לזמנים המקוריים
            </button>
          )}
        </div>
        {msg && <p className={msg.startsWith('⚠️') ? 'error' : 'muted'}>{msg}</p>}
      </div>
    </div>
  );
}
