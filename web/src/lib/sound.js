// צלילים שנוצרים בדפדפן. חריג אחד: מחיאות כפיים אמיתיות מקובץ (applause.mp3)
import { music } from './music.js';
let ctx = null;

// מחיאות כפיים מוקלטות: מתנגנות כמה שניות, דועכות בסוף, והמנגינה נחלשת בינתיים.
// אם הקובץ לא נטען (סינון אינטרנט וכו') – מחיאות כפיים מסונתזות במקום.
const CLAP_SEC = { applause: 11, 'applause-board': 6, 'applause-short': 3.5 };
function realApplause(kind, fallback) {
  const sec = CLAP_SEC[kind];
  try {
    const a = new Audio('/applause.mp3');
    a.volume = 1;
    music.duckFor(sec * 1000 + 600, 0.15); // המנגינה נחלשת מאוד כדי ששומעים את מחיאות הכפיים
    a.play().catch(fallback);
    a.addEventListener('error', fallback, { once: true });
    const fadeAt = Math.max(0.5, sec - 1.5) * 1000;
    setTimeout(() => {
      const t = setInterval(() => {
        a.volume = Math.max(0, a.volume - 0.07);
        if (a.volume <= 0.01) (clearInterval(t), a.pause());
      }, 100);
    }, fadeAt);
  } catch {
    fallback();
  }
}
let out = null; // מגביר משותף לכל הצלילים
const SFX_BOOST = 2.4;
function dest() {
  if (out) return out;
  const g = ctx.createGain();
  g.gain.value = SFX_BOOST;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 6;
  g.connect(comp).connect(ctx.destination);
  out = g;
  return out;
}

export function playSound(kind) {
  if (kind in CLAP_SEC && !kind.startsWith('synth-')) {
    let done = false;
    return realApplause(kind, () => {
      if (done) return;
      done = true;
      playSound(kind === 'applause' ? 'synth-applause' : 'synth-applause-short');
    });
  }
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (kind === 'unlock') return;
    const t = ctx.currentTime;
    // נקישה קצרה ויבשה של שעון
    const clock = (freq, vol) => {
      const o = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = 8;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      o.connect(f).connect(g).connect(dest());
      o.start(t);
      o.stop(t + 0.05);
    };
    const note = (freq, start, dur, type = 'sine', vol = 0.2) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t + start);
      g.gain.exponentialRampToValueAtTime(0.001, t + start + dur);
      o.connect(g).connect(dest());
      o.start(t + start);
      o.stop(t + start + dur);
    };
    // שעון: טיק / טוק לסירוגין
    if (kind === 'clock-tick') clock(2400, 0.1);
    if (kind === 'clock-tock') clock(1600, 0.1);
    // 5 השניות האחרונות – צפצוף חד
    if (kind === 'tick') note(988, 0, 0.13, 'square', 0.09);
    // באזר של שעשועון – צליל נמוך וצורם
    if (kind === 'buzz') {
      note(98, 0, 0.95, 'sawtooth', 0.2);
      note(104, 0, 0.95, 'sawtooth', 0.18);
      note(196, 0, 0.95, 'square', 0.06);
    }
    // מחיאות כפיים: הרבה "כפיים" קצרות של רעש מסונן, בצפיפות שעולה ויורדת
    if (kind === 'synth-applause' || kind === 'synth-applause-short') {
      const len = kind === 'synth-applause' ? 4.2 : 2.2;
      const n = Math.floor(len * 70);
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      for (let i = 0; i < n; i++) {
        const at = Math.random() * len;
        const env = Math.min(1, at / 0.35) * Math.min(1, (len - at) / 1.2); // עלייה מהירה, דעיכה רכה
        if (Math.random() > env) continue;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 0.7 + Math.random() * 0.7;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 900 + Math.random() * 1800;
        f.Q.value = 0.9;
        const g = ctx.createGain();
        g.gain.value = 0.18 + Math.random() * 0.22;
        src.connect(f).connect(g).connect(dest());
        src.start(t + at);
      }
    }
    // תיפוף לפני הכרזת המנצחות + "בום" בסוף כל ספרה
    if (kind === 'drum') {
      note(110, 0, 0.35, 'triangle', 0.35);
      note(55, 0, 0.45, 'sine', 0.4);
    }
    if (kind === 'drumroll') {
      for (let i = 0; i < 22; i++) note(150 + (i % 2) * 12, i * 0.045, 0.05, 'triangle', 0.08 + i * 0.006);
    }
    if (kind === 'fanfare') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.12, i === 3 ? 0.6 : 0.18, 'triangle', 0.15));
  } catch {
    /* דפדפן בלי תמיכה בקול */
  }
}
