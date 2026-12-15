// Vnitřní svoboda pro podnikatele: měření a Meta Pixel (13. 12. 2026).
// Anonymní: návštěvník = náhodné ID prohlížeče. Odpovědi z kvízu se nikam neposílají, jen skóre (agregace v adminu).
// Data jdou na /vnitrni-svoboda/api/track (rewrite na start.coachville.eu). Chyba měření nikdy nerozbije stránku.
(() => {
  const PIXEL_ID = '884397061610419';
  const TRACK = '/vnitrni-svoboda/api/track';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'placement'];
  const ls = () => { try { return window.localStorage; } catch { return null; } };
  const ss = () => { try { return window.sessionStorage; } catch { return null; } };

  function vid() {
    const s = ls();
    let v = s?.getItem('cv_vid') || '';
    if (!v) {
      v = (crypto.randomUUID && crypto.randomUUID()) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      try { s?.setItem('cv_vid', v); } catch {}
    }
    return v;
  }
  function utm() {
    const s = ls();
    const sp = new URLSearchParams(location.search);
    let u = {};
    for (const k of UTM_KEYS) { const v = sp.get(k); if (v) u[k] = v.slice(0, 120); }
    if (Object.keys(u).length) { try { s?.setItem('cv_mvs_utm', JSON.stringify(u)); } catch {} }
    else { try { u = JSON.parse(s?.getItem('cv_mvs_utm') || '{}'); } catch { u = {}; } }
    return u;
  }
  function internal() {
    const s = ls();
    if (new URLSearchParams(location.search).get('interni') === '1') { try { s?.setItem('cv_mvs_internal', '1'); } catch {} }
    return s?.getItem('cv_mvs_internal') === '1';
  }
  const device = () => (matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop');

  function track(kind, data) {
    const body = JSON.stringify({ vid: vid(), kind, utm: utm(), device: device(), internal: internal(), hero: document.documentElement.getAttribute('data-hero') || undefined, ...(data || {}) });
    try {
      return fetch(TRACK, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => null);
    } catch { return Promise.resolve(null); }
  }

  // Meta Pixel (oficiální zavaděč). Bez cookie lišty, stejně jako ostatní stránky CoachVille (pokyn Aleše 3. 11. 2026).
  function loadPixel() {
    if (window.fbq) return;
    const n = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    window.fbq = n; window._fbq = n;
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  const sent = new Set();
  /** Vlastní událost pixelu, každá nejvýš jednou za načtení stránky. */
  function px(name, params, once = true) {
    if (once && sent.has(name)) return;
    sent.add(name);
    try { loadPixel(); window.fbq('trackCustom', name, { content_name: 'Vnitrni svoboda', ...(params || {}) }); } catch {}
  }
  function pxStd(name, params, eventID) {
    try { loadPixel(); window.fbq('track', name, { content_name: 'Vnitrni svoboda', ...(params || {}) }, eventID ? { eventID } : undefined); } catch {}
  }

  // Jednotné místo pro kroky cesty: měření + pixel.
  const STEP_PX = {
    quiz_start: 'MvsKvizStart',
    quiz_done: 'MvsKvizDokoncen',
    video_play: 'MvsVideoStart',
    cue: 'MvsVyzva',
    form_open: 'MvsFormularZobrazen',
    form_start: 'MvsFormular',
  };
  const once = new Set();
  function step(kind, data) {
    // Každý krok se do databáze posílá jednou za zobrazení výsledku / průchod (server stejně ukládá jen první čas).
    const key = kind + (data && data.round ? ':' + data.round : '');
    if (kind !== 'quiz_q' && kind !== 'video' && once.has(key)) return;
    once.add(key);
    track(kind, data);
    if (STEP_PX[kind]) px(STEP_PX[kind], kind === 'quiz_done' ? { score: data?.score } : undefined);
  }

  window.mvs = { vid, utm, internal, device, track, step, px, pxStd, loadPixel };
})();
