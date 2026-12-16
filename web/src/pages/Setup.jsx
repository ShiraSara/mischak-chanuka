import { Fragment, useEffect, useState } from 'react';
import { api, shuffle, withId } from '../lib/api.js';
import PlayersEditor, { emptyPlayers } from './PlayersEditor.jsx';
import QuestionsEditor from './QuestionsEditor.jsx';
import SettingsPanel, { DEFAULT_SETTINGS, setSiteDefaults } from './SettingsPanel.jsx';
import './setup.css';
import { BRAND } from '../lib/theme.js';
import Wave from '../lib/Wave.jsx';
import ThemePicker from '../lib/ThemePicker.jsx';
import { setMale, w } from '../lib/words.js';
import PastGames, { usePastGames } from './PastGames.jsx';

const STEPS = () => [
  { title: w('משתתפות', 'משתתפים'), icon: '👥' },
  { title: 'שאלות', icon: '❓' },
  { title: 'הגדרות', icon: '⚙️' },
];

export default function Setup({ me, hasOpenGame, onResume, onCreated, onLogout }) {
  const [step, setStep] = useState(0);
  const past = usePastGames(); // משחקים שהסתיימו בקוד – לצפייה חוזרת בסיכום
  const [showPast, setShowPast] = useState(false);
  const [players, setPlayers] = useState(emptyPlayers); // רשימה חדשה לכל משחק
  const [questions, setQuestions] = useState([]);
  const [trash, setTrash] = useState([]); // סל מחזור לשאלות שהורדו
  const [banks, setBanks] = useState([]);
  const [bankId, setBankId] = useState(null);
  const [settings, setSettingsRaw] = useState(() => ({ ...DEFAULT_SETTINGS }));
  const [touched, setTouched] = useState({}); // זמנים שהלקוחה שינתה בעצמה – לא דורסים אותם
  const setSettings = (next) => {
    const t = { ...touched };
    for (const k of Object.keys(next)) if (next[k] !== settings[k]) t[k] = true;
    setTouched(t);
    setSettingsRaw(next);
  };
  // זמני ברירת המחדל מהניהול – נטענים מחדש בכניסה להכנה ובכניסה לשלב ההגדרות,
  // כדי שגם מסך שנפתח לפני שהמנהלת שינתה אותם יקבל את הזמנים העדכניים
  const refreshDefaults = () =>
    api('/api/me')
      .then((m) => {
        if (!m?.defaults) return;
        setSiteDefaults(m.defaults);
        setSettingsRaw((s) => {
          const n = { ...s };
          for (const [k, v] of Object.entries(m.defaults)) if (!touched[k]) n[k] = v;
          return n;
        });
      })
      .catch(() => {});
  useEffect(() => {
    refreshDefaults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step === 2]);
  const [error, setError] = useState('');
  const [ai, setAi] = useState(me?.ai || null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    localStorage.removeItem('seker_players'); // ניקוי רשימה ישנה שנשמרה בגרסה קודמת
    loadBanks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // המאגרים, ובחירת הראשון
  const loadBanks = async (pick) => {
    const r = await api('/api/banks');
    setBanks(r.banks);
    const id = pick ?? r.banks.find((b) => b.id !== 'mine')?.id ?? r.banks[0]?.id;
    if (id != null) await pickBank(id);
  };
  const pickBank = async (id) => {
    setBankId(id);
    const r = await api('/api/questions?bank=' + id);
    setQuestions(r.questions.map((q) => withId({ ...q, on: true })));
    setTrash([]);
  };

  // גרסה למשפחות: המאגר שנבחר מסומן "לשון זכר" (או שכל הגרסאות של הקוד כאלה)
  const bankMix = !!banks.find((b) => b.id === bankId)?.mix;
  // ערבוב בין הנושאים – לפי מה שנקבע למאגר בניהול, אלא אם הלקוחה שינתה בעצמה
  useEffect(() => {
    if (!touched.mixTopics) setSettingsRaw((s) => (s.mixTopics === bankMix ? s : { ...s, mixTopics: bankMix }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankMix]);
  const male = banks.find((b) => b.id === bankId)?.male ?? !!me?.male;
  setMale(male);

  const filled = players.filter((p) => p.name.trim());
  const chosen = questions.filter((q) => q.on && q.text.trim());

  const go = (i) => {
    setError('');
    setStep(i);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validate = () => {
    if (filled.length < 2) return [0, w('צריך לפחות 2 משתתפות', 'צריך לפחות 2 משתתפים')];
    const digits = filled.map((p) => p.phone.replace(/\D/g, '')).filter(Boolean);
    if (digits.some((d) => d.length < 9 || d.length > 12)) return [0, 'יש מספר טלפון לא תקין'];
    if (new Set(digits).size !== digits.length) return [0, 'אותו מספר טלפון מופיע פעמיים'];
    if (!chosen.length) return [1, 'צריך לבחור לפחות שאלה אחת'];
    const bad = chosen.find((q) => q.type === 'options' && q.options.length < 2);
    if (bad) return [1, `בשאלה "${bad.text}" צריך לפחות 2 תשובות`];
    return null;
  };

  const create = async () => {
    const problem = validate();
    if (problem) {
      setStep(problem[0]);
      return setError(problem[1]);
    }
    setError('');
    setBusy(true);
    try {
      // השאלות מסודרות לפי נושאים (בסדר שבו הנושאים מופיעים); ערבוב – בתוך כל נושא
      // "ערבוב בין הנושאים" – כל השאלות מעורבבות יחד (בלי מסך "נושא חדש" בכל מעבר)
      const topics = [...new Set(chosen.map((q) => q.topic || ''))];
      const qs = settings.mixTopics
        ? shuffle(chosen).map((q) => ({ ...q, topic: '' }))
        : topics.flatMap((t) => {
            const inTopic = chosen.filter((q) => (q.topic || '') === t);
            return settings.shuffle ? shuffle(inTopic) : inTopic;
          });
      const r = await api('/api/games', {
        method: 'POST',
        body: {
          players: filled,
          questions: qs.map(({ text, type, options, topic, timerSec, resultsSec }) => ({ text, type, options, topic, timerSec, resultsSec })),
          settings: {
            timerSec: Number(settings.timerSec) || 0,
            allowSelfVote: settings.allowSelfVote,
            autoReveal: settings.autoReveal,
            showVoters: settings.showVoters,
            boardEvery: Number(settings.boardEvery) || 0,
            autoPlay: settings.autoPlay,
            resultsSec: Number(settings.resultsSec) || 5,
            boardSec: Number(settings.boardSec) || 12,
            title: settings.title || '',
            profiles: settings.profiles !== false,
            male,
          },
        },
      });
      onCreated(r.id);
    } catch (er) {
      setError(er.message);
    } finally {
      setBusy(false);
    }
  };

  const sub = me
    ? (me.label ? me.label + ' · ' : '') + (me.gamesLeft == null ? 'ללא הגבלת משחקים' : `נותרו ${me.gamesLeft} משחקים בקוד`)
    : '';
  const stepInfo = [`${filled.length} ${w('משתתפות', 'משתתפים')}`, `${chosen.length} שאלות`, `${Number(settings.timerSec) || 0} שניות לשאלה`];

  return (
    <div className="su">
      <header className="su-hero">
        <div className="su-hero-in">
          <div>
            <span className="sticker">{BRAND}</span>
            <h1>
              הכנת <em>משחק</em> חדש
            </h1>
            <Wave />
            <p>{sub}</p>
          </div>
          <div className="su-hero-side">
            <div className="row">
              {hasOpenGame && (
                <button className="btn small" onClick={onResume}>
                  ← חזרה למשחק הפתוח
                </button>
              )}
              {past?.length > 0 && (
                <button className={`btn small ${showPast ? 'on' : ''}`} onClick={() => setShowPast(!showPast)}>
                  📜 משחקים קודמים ({past.length})
                </button>
              )}
              <button className="btn ghost" onClick={onLogout}>
                יציאה
              </button>
            </div>
            <span className="lbl">🎨 הצבעים שלך</span>
            <ThemePicker compact />
          </div>
        </div>
      </header>
      {showPast && (
        <div className="su-past">
          <p className="muted">לחיצה על משחק פותחת שוב את הסיכום שלו – מנצחות, "מה למדתי עלייך?" והורדת PDF</p>
          <PastGames games={past} onOpen={onCreated} />
        </div>
      )}

      <nav className="su-steps">
        {STEPS().map((s, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="su-line" />}
            <button className={`su-step ${step === i ? 'active' : ''} ${step > i ? 'done' : ''}`} onClick={() => go(i)}>
              <span className="dot">{step > i ? '✓' : i + 1}</span>
              <b>
                {s.icon} {s.title}
              </b>
              <small>{stepInfo[i]}</small>
            </button>
          </Fragment>
        ))}
      </nav>

      <main className="su-body">
        {step === 0 && <PlayersEditor players={players} setPlayers={setPlayers} max={me?.maxPlayers || 15} />}
        {step === 1 && (
          <QuestionsEditor
            questions={questions}
            setQuestions={setQuestions}
            trash={trash}
            setTrash={setTrash}
            settings={settings}
            banks={banks}
            bankId={bankId}
            onPickBank={pickBank}
            onBanksChanged={loadBanks}
            ai={ai}
            setAi={setAi}
          />
        )}
        {step === 2 && (
          <SettingsPanel settings={settings} setSettings={setSettings} playersCount={filled.length} questionsCount={chosen.length} />
        )}
      </main>

      <footer className="su-foot">
        <div className="su-foot-in">
          {step > 0 ? (
            <button className="btn" onClick={() => go(step - 1)}>
              → הקודם
            </button>
          ) : (
            <span style={{ width: 90 }} />
          )}
          <p className="error">{error}</p>
          {step < 2 ? (
            <button className="btn primary big" onClick={() => go(step + 1)}>
              הבא ←
            </button>
          ) : (
            <button className="btn primary big" onClick={create} disabled={busy}>
              {busy ? 'יוצרת…' : 'יצירת המשחק 🎉'}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
