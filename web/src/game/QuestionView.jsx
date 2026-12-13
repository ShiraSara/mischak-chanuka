import { useEffect, useState } from 'react';
import TimerRing from './TimerRing.jsx';
import { questionCaption, FloatCaption } from './captions.jsx';
import { w } from '../lib/words.js';

// כיתוב מתחלף לפי הזמן שנשאר ומי הצביעה
function Caption({ game, votes, total, clockOffset }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const sec = game.timerSec ?? game.settings.timerSec;
  const at = game.pausedAt ?? now + clockOffset; // בעצירה – הזמן קפוא
  const leftRatio = sec ? Math.max(0, game.qStartedAt + sec * 1000 - at) / (sec * 1000) : null;
  const text = questionCaption({ leftRatio, votes, total, qIndex: game.qIndex });
  return text ? <FloatCaption key={text}>{text}</FloatCaption> : null;
}


export default function QuestionView({ state, clockOffset, soundOn }) {
  const g = state.game;
  const q = state.question;
  return (
    <>
      <div className="q-head">
        <div className="q-counter">
          שאלה {g.qIndex + 1} מתוך {g.total}
        </div>
        {(g.timerSec ?? g.settings.timerSec) > 0 && (
          <TimerRing key={g.qIndex + '-' + g.qStartedAt} startedAt={g.qStartedAt} seconds={g.timerSec ?? g.settings.timerSec} pausedAt={g.pausedAt} clockOffset={clockOffset} soundOn={soundOn} />
        )}
      </div>
      <div className="q-title">{q.text}</div>
      <div className={`options ${q.type === 'options' ? 'fixed' : 'names'}`}>
        {q.options.map((o, i) => (
          <div className={`opt tone${i % 4}`} key={o.n} style={{ '--i': i }}>
            <span className="n">{o.n}</span>
            <span className="lbl">{o.label}</span>
          </div>
        ))}
      </div>
      <Caption game={g} votes={state.votesCount} total={state.players.length} clockOffset={clockOffset} />
      <div className="status-line">
        <span className="hint">מקישים את המספר ואחריו סולמית #</span>
      </div>
      {g.settings.showVoters && (
        <div className="voters">
          {state.players.map((p) => (
            <span key={p.num} className={`chip ${p.voted ? 'on' : !p.connected ? 'off' : ''}`} title={!p.connected && !p.voted ? w('לא מחוברת', 'לא מחובר') : undefined}>
              {p.name}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
