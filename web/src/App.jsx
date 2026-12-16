import { useEffect, useState } from 'react';
import { api, getToken, setToken, setUnauthorizedHandler } from './lib/api.js';
import Login from './pages/Login.jsx';
import Setup from './pages/Setup.jsx';
import Game from './game/Game.jsx';
import { PastGamesPage } from './pages/PastGames.jsx';
import { setSiteDefaults } from './pages/SettingsPanel.jsx';
import { w } from './lib/words.js';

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

  // לאן נכנסים: כשנוצלו כל המשחקים בקוד – אף פעם לא להכנה ולשאלות, רק למשחק שעוד פתוח
  const route = (m, savedGame) => {
    setSiteDefaults(m.defaults);
    setMe(m);
    if (m.gamesLeft === 0) {
      const id = m.openGameId || (m.finished ? m.lastGameId || savedGame : null); // משחק פתוח, או הסיכום של המשחק האחרון
      if (!id) return logout(w('המשחקים בקוד הזה נוצלו – תודה ששיחקתן! 💖 למשחק נוסף אפשר לפנות אלינו לקוד חדש', 'המשחקים בקוד הזה נוצלו – תודה ששיחקתם! 💖 למשחק נוסף אפשר לפנות אלינו לקוד חדש'));
      localStorage.setItem('seker_game', id);
      setGameId(id);
      return setView('game');
    }
    setView(savedGame ? 'game' : 'setup');
  };

  // קישור עם קוד (?code=1234): כל קוד נפתח לבד – גם אם בדפדפן הזה כבר נכנסו קודם עם קוד אחר
  const loginWith = async (code) => {
    setToken('');
    localStorage.removeItem('seker_game');
    setGameId(null);
    try {
      const r = await api('/api/login', { method: 'POST', body: { code } });
      setToken(r.token);
      route(await api('/api/me'), null);
    } catch (e) {
      setNotice(e.message);
      setView('login');
    }
  };

  useEffect(() => {
    setUnauthorizedHandler(logout);
    const url = new URL(location.href);
    const linkCode = (url.searchParams.get('code') || '').trim();
    if (linkCode) {
      url.searchParams.delete('code');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    if (!getToken()) return linkCode ? void loginWith(linkCode) : setView('login');
    api('/api/me')
      .then((m) => (linkCode && m.code !== linkCode ? loginWith(linkCode) : route(m, gameId)))
      .catch(() => (linkCode ? loginWith(linkCode) : setView('login')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onLogin = async () => {
    setNotice('');
    route(await api('/api/me'), null);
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
    route(await api('/api/me'), forgetGame ? null : gameId);
  };

  if (view === 'login') return <Login onLogin={onLogin} notice={notice} />;
  if (view === 'setup')
    return <Setup me={me} hasOpenGame={!!gameId} onResume={() => setView('game')} onCreated={openGame} onLogout={logout} />;
  if (view === 'history') return <PastGamesPage onOpen={openGame} onLogout={() => logout('')} />;
  if (view === 'game') return <Game gameId={gameId} me={me} onExit={backToSetup} onHistory={() => setView('history')} onLogout={() => logout(w('תודה ששיחקתן! 💖 המשחק הסתיים. רוצות לראות שוב את הסיכום? אפשר להיכנס שוב עם אותו קוד', 'תודה ששיחקתם! 💖 המשחק הסתיים. רוצים לראות שוב את הסיכום? אפשר להיכנס שוב עם אותו קוד'))} />;
  return null;
}
