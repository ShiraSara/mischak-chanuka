import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { w } from '../lib/words.js';

// המשחקים שכבר הסתיימו בקוד – לחיצה פותחת שוב את הסיכום (מנצחות, "מה למדתי עלייך?", PDF)
const fmt = (t) =>
  t ? new Date(t).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

export function usePastGames() {
  const [games, setGames] = useState(null);
  useEffect(() => {
    api('/api/games')
      .then((r) => setGames(r.games || []))
      .catch(() => setGames([]));
  }, []);
  return games;
}

export default function PastGames({ games, onOpen }) {
  if (!games?.length) return null;
  return (
    <div className="past-games">
      {games.map((g, i) => (
        <button key={g.id} className="past-game" onClick={() => onOpen(g.id)}>
          <b>🏆 {g.title || `משחק ${games.length - i}`}</b>
          <small>
            {fmt(g.endedAt || g.createdAt)} · {g.players} {w('משתתפות', 'משתתפים')}
          </small>
          <span className="go">לסיכום ←</span>
        </button>
      ))}
    </div>
  );
}

// מסך מלא: כשנוצלו כל המשחקים בקוד – בוחרים איזה סיכום לראות
export function PastGamesPage({ onOpen, onLogout }) {
  const games = usePastGames();
  return (
    <section className="center-page">
      <div className="login-card past-page">
        <h2>📜 המשחקים שלכם</h2>
        <p className="sub">בוחרים משחק כדי לראות שוב את הסיכום ולהוריד PDF</p>
        {games === null ? <p className="muted">טוען…</p> : games.length ? <PastGames games={games} onOpen={onOpen} /> : <p className="muted">עוד אין משחקים שהסתיימו</p>}
        <button className="btn ghost" style={{ marginTop: 14 }} onClick={() => onLogout()}>
          יציאה 👋
        </button>
      </div>
    </section>
  );
}
