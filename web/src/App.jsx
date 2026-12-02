import { useEffect, useState } from 'react';
import { api, getToken, setToken, setUnauthorizedHandler } from './lib/api.js';
import Login from './pages/Login.jsx';
import Setup from './pages/Setup.jsx';
import Game from './game/Game.jsx';

// ניווט בין שלושת המסכים: כניסה → הכנת משחק → משחק
export default function App() {
  const [view, setView] = useState(null); // login | setup | game
  const [me, setMe] = useState(null);
  const [notice, setNotice] = useState(''); // הודעה במסך הכניסה (למשל: הקוד נוצל עד הסוף)
  const [gameId, setGameId] = useState(() => Number(localStorage.getItem('seker_game')) || null);

  // יציאה: מוחקים מהדפדפן את הכניסה ואת המשחק – אי אפשר לחזור "אחורה" בלי קוד
  const logout = (msg) => {
    setNotice(typeof msg === 'string' && !msg.includes('צריך להיכנס') ? msg : '');
    setToken('');
    localStorage.removeItem('seker_game');
    setGameId(null);
    setView('login');
  };

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!getToken()) return setView('login');
    api('/api/me')
      .then((m) => {
        setMe(m);
        // קוד שנגמר – רק מסכי הסיום של המשחק האחרון; בלי משחק פתוח – יציאה
        if (m.finished && !gameId) return logout();
        setView(gameId ? 'game' : 'setup');
      })
      .catch(() => setView('login'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onLogin = async () => {
    setNotice('');
    setMe(await api('/api/me'));
    setView('setup');
  };

  const openGame = (id) => {
    localStorage.setItem('seker_game', id);
    setGameId(id);
    setView('game');
  };

  const backToSetup = async (forgetGame) => {
    if (forgetGame) {
      localStorage.removeItem('seker_game');
      setGameId(null);
    }
    setMe(await api('/api/me'));
    setView('setup');
  };

  if (view === 'login') return <Login onLogin={onLogin} notice={notice} />;
  if (view === 'setup')
    return <Setup me={me} hasOpenGame={!!gameId} onResume={() => setView('game')} onCreated={openGame} onLogout={logout} />;
  if (view === 'game') return <Game gameId={gameId} me={me} onExit={backToSetup} onLogout={() => logout('תודה ששיחקתן! 💖 המשחק הסתיים')} />;
  return null;
}
