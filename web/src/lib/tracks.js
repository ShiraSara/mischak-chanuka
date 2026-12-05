// מנגינות שהועלו (נטען פעם אחת). 'auto' = המנגינה הראשונה שהועלתה, ואם אין – מנגינה מובנית
let cache = null;
export function getTracks() {
  if (!cache)
    cache = fetch('/api/music')
      .then((r) => r.json())
      .then((d) => d.tracks || [])
      .catch(() => []);
  return cache;
}
export function resolveStyle(style, tracks) {
  // מנגינה שנבחרה ועדיין קיימת ברשימה – נשארת; אחרת (או מנגינה מובנית כשיש מנגינות שהועלו) – הראשונה ברשימה
  if (style?.startsWith('track:') && tracks.some((t) => 'track:' + t.id === style)) return style;
  if (style && style !== 'auto' && !style.startsWith('track:') && !tracks.length) return style;
  return tracks[0] ? 'track:' + tracks[0].id : 'quiz';
}
