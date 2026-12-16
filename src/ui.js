// Kleine DOM-Hilfsfunktionen, keine Frameworks nötig.

export function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  const kids = Array.isArray(children) ? children : [children];
  for (const c of kids) {
    if (c === null || c === undefined || c === false) continue;
    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return node;
}

// Einfache, selbst gezeichnete Monoline-Icons (statt Emoji) - pro Bewegungsart
// (nicht nur pro grobem Uebungstyp), damit unterschiedliche Uebungen sich auch
// optisch unterscheiden statt alle dasselbe Symbol zu teilen.
const ICON_PATHS = {
  push: '<path d="M7 12h10M4.5 9v6M2.5 10.2v3.6M19.5 9v6M21.5 10.2v3.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  dip: '<path d="M6 6v13M18 6v13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.7" stroke="currentColor" stroke-width="1.6"/><path d="M12 9.2v4M9 10 12 9.2 15 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M12 13.2v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  pull: '<path d="M5 5h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="9" r="1.7" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 5.8 12 9M15.5 5.8 12 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M12 10.7v9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  squat: '<circle cx="12" cy="4.5" r="1.7" stroke="currentColor" stroke-width="1.6"/><path d="M12 6.2v3.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 9.5h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 20l2-6.5 2 2 2-2 2 6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  hinge: '<circle cx="6" cy="17.5" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="6.5" r="2" stroke="currentColor" stroke-width="1.6"/><path d="M7.4 16.1 16.6 7.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  jump: '<path d="M12 20V9M7.5 13 12 8.5 16.5 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6 20h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  calf: '<path d="M12 16V9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M9 12l3-3 3 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><ellipse cx="12" cy="18.5" rx="5" ry="1.6" stroke="currentColor" stroke-width="1.5" fill="none"/>',
  core: '<path d="M5 5h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="9" r="1.7" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 5.8 12 9M15.5 5.8 12 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M12 10.7v3.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12 14 17 16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  rotate: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5M19.5 12a7.5 7.5 0 0 1-13 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M14.5 4.3 17.7 6l-1 3.2M9.5 19.7 6.3 18l1-3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  stretch: '<circle cx="12" cy="4.3" r="1.7" stroke="currentColor" stroke-width="1.6"/><path d="M12 6.2v5.3M12 11.5 6.3 15M12 11.5l5.7 3.5M6.3 15v5.5M17.7 14.5V20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  handstand: '<circle cx="12" cy="19.3" r="1.6" stroke="currentColor" stroke-width="1.6"/><path d="M12 17.6V4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8 20h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  cardio: '<path d="M3 12.5h3.3l1.7-5 3.3 10 2-8.5 1.3 3.5h4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  finisher: '<path d="M12 2.3c1 3.6-2.7 4.8-2.7 7.6a2.7 2.7 0 0 0 5.4 0c0-.8-.6-1.6-.7-2.4 1.7 1 2.7 2.7 2.7 4.6a4.7 4.7 0 0 1-9.4 0c0-3.8 2.9-5.6 4.7-9.8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/>',
};

// Echte zugeschnittene Icon-Grafiken (aus der Referenz-PDF/-Bildern) pro
// Uebungs-ID, statt handgezeichneter SVG-Naeherung, wo vorhanden.
const ICON_IMAGES = {
  'di-aslr': './assets/icons/di-aslr.png',
  'di-atg': './assets/icons/di-atg.png',
  'di-cardio': './assets/icons/di-cardio.png',
  'di-frontsplit': './assets/icons/di-frontsplit.png',
  'di-hipflexor': './assets/icons/di-hipflexor.png',
  'di-rdl-light': './assets/icons/di-rdl-light.png',
  'do-bench': './assets/icons/do-bench.png',
  'do-handstand': './assets/icons/do-handstand.png',
  'do-hipthrust': './assets/icons/do-hipthrust.png',
  'do-latstretch': './assets/icons/do-latstretch.png',
  'do-lsit': './assets/icons/do-lsit.png',
  'do-neck': './assets/icons/do-neck.png',
  'do-nordic': './assets/icons/do-nordic.png',
  'do-ohp': './assets/icons/do-ohp.png',
  'do-pancake': './assets/icons/do-pancake.png',
  'do-pikelift': './assets/icons/do-pikelift.png',
  'do-pistol': './assets/icons/do-pistol.png',
  'do-revnordic': './assets/icons/do-revnordic.png',
  'do-ringrow': './assets/icons/do-ringrow.png',
  'do-scappullup': './assets/icons/do-scappullup.png',
  'do-straddlegm': './assets/icons/do-straddlegm.png',
  'do-wallshoulder': './assets/icons/do-wallshoulder.png',
  'fr-adductor': './assets/icons/fr-adductor.png',
  'fr-cossack': './assets/icons/fr-cossack.png',
  'fr-frog': './assets/icons/fr-frog.png',
  'fr-horsestance': './assets/icons/fr-horsestance.png',
  'fr-laterallunge': './assets/icons/fr-laterallunge.png',
  'fr-middlesplit': './assets/icons/fr-middlesplit.png',
  'mi-9090': './assets/icons/mi-9090.png',
  'mi-catcow': './assets/icons/mi-catcow.png',
  'mi-cossack': './assets/icons/mi-cossack.png',
  'mi-hang': './assets/icons/mi-hang.png',
  'mi-shouldercars': './assets/icons/mi-shouldercars.png',
  'mi-squatpry': './assets/icons/mi-squatpry.png',
  'mi-thoracic': './assets/icons/mi-thoracic.png',
  'mi-wrist': './assets/icons/mi-wrist.png',
  'mo-calf': './assets/icons/mo-calf.png',
  'mo-dip': './assets/icons/mo-dip.png',
  'mo-extrot': './assets/icons/mo-extrot.png',
  'mo-gobletsquat': './assets/icons/mo-gobletsquat.png',
  'mo-jump': './assets/icons/mo-jump.png',
  'mo-neck': './assets/icons/mo-neck.png',
  'mo-nordic': './assets/icons/mo-nordic.png',
  'mo-pullup': './assets/icons/mo-pullup.png',
  'mo-rdl': './assets/icons/mo-rdl.png',
  'mo-splitsquat': './assets/icons/mo-splitsquat.png',
  'sa-cablerow': './assets/icons/sa-cablerow.png',
  'sa-explosivepullup': './assets/icons/sa-explosivepullup.png',
  'sa-finisher': './assets/icons/sa-finisher.png',
  'sa-leraise': './assets/icons/sa-leraise.png',
  'sa-neck': './assets/icons/sa-neck.png',
  'sa-pogo': './assets/icons/sa-pogo.png',
  'sa-revlunge': './assets/icons/sa-revlunge.png',
  'sa-ringpushup': './assets/icons/sa-ringpushup.png',
  'sa-rotpower': './assets/icons/sa-rotpower.png',
  'sa-tibialis': './assets/icons/sa-tibialis.png',
};

export function typeIcon(iconKey, exerciseId) {
  if (exerciseId && ICON_IMAGES[exerciseId]) {
    return h('img', { class: 'type-icon type-icon-img', src: ICON_IMAGES[exerciseId], alt: '' });
  }
  const svg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none">${ICON_PATHS[iconKey] || ICON_PATHS.push}</svg>`;
  return h('span', { class: 'type-icon', html: svg });
}

// Navigation: schlichte Outline-Icons statt bunter Emojis.
// Shared outline icons. Only static markup from this map goes into SVG.
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  progress: '<path d="M5 20v-7m7 7V4m7 16V9" stroke-width="2.4"/>',
  settings: '<path d="m9.5 3 .6-1h3.8l.6 2.4 2 .9 2.2-1.1 2.6 3.3-1.5 2 .5 2.1 2.1 1.3-1 4-2.6.1-1.3 1.6.2 2.2-3.7 1.5-1.5-2h-1.2l-1.6 2-3.8-1.8.4-2.4-1.2-1.5-2.6-.2-.9-3.9 2.2-1.4.4-1.8-1.4-2.2L5.5 4l2.2 1.2 1.7-.9z"/><circle cx="12" cy="12" r="3.5"/>',
  history: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  dumbbell: '<rect x="4" y="5" width="4" height="14" rx="1.5"/><rect x="16" y="5" width="4" height="14" rx="1.5"/><path d="M8 12h8M1.5 9v6m21-6v6"/>',
  run: '<circle cx="16" cy="3.5" r="1.6"/><path d="m5 10 3-3 5.2.6 3.3 4H21M13.2 7.6 10 14l5 2-2 6M2 18h4l3-4"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  check: '<path d="m5 12 4.5 4.5L19 7" stroke-width="2.3"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M12 14V9M9 2h6m-3 0v3m6.5 3L21 5.5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>',
  play: '<path d="M7 5v14l12-7z" fill="currentColor"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/>',
};

export function navIcon(key) {
  return h('span', { class: 'ui-icon', 'aria-hidden': 'true',
    html: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${ICONS[key] || ''}</svg>`,
  });
}

export function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function fmtDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

export function fmtMinSec(totalSec) {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function fmtRestRange(restSec) {
  if (!restSec) return '';
  const min = fmtMinSec(restSec.min);
  const max = fmtMinSec(restSec.max);
  return min === max ? `${min} min` : `${min}-${max} min`;
}

export function fmtRepRange(reps) {
  if (!reps) return '';
  return reps.min === reps.max ? `${reps.min}` : `${reps.min}-${reps.max}`;
}

export function matchBadge(match) {
  const cls = match === 'passend' ? 'badge badge-green' : 'badge badge-yellow';
  const text = match === 'passend' ? 'PASSEND' : 'ÄHNLICH';
  return h('span', { class: cls }, text);
}

export function renderBarChart(bars) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return h('div', { class: 'bar-chart' }, bars.map((b) => h('div', { class: 'bar-chart-col' }, [
    h('div', { class: 'bar-chart-track' }, [
      h('div', { class: 'bar-chart-fill' + (b.value > 0 ? ' bar-chart-fill-active' : ''), style: `height:${Math.round((b.value / max) * 100)}%` }),
    ]),
    h('div', { class: 'bar-chart-label' }, b.label),
  ])));
}

export function fmtDuration(startIso, endIso) {
  if (!startIso || !endIso) return null;
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const totalMin = Math.round(ms / 60000);
  const h_ = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h_ > 0 ? `${h_} h ${m} min` : `${m} min`;
}

// Auch auf dem iPhone geteilte Shorts-, Mobile-, Live- und Embed-Links erkennen.
export function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (!['https:', 'http:'].includes(u.protocol)) return null;
    const host = u.hostname.replace(/^www\./, '');
    const parts = u.pathname.split('/').filter(Boolean);
    let id = null;
    if (host === 'youtu.be') id = parts[0];
    else if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else if (['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch (e) { /* ungültige URL */ }
  return null;
}

function videoSeconds(value) {
  if (value == null || value === '') return null;
  if (/^\d+$/.test(String(value))) return Number(value);
  const m = String(value).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m && m[0] ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : null;
}

export function getVideoEmbedUrl(video, origin = window.location.origin) {
  const id = extractYouTubeId(video.url);
  if (!id) return null;
  const source = new URL(video.url);
  const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
  embed.searchParams.set('playsinline', '1');
  embed.searchParams.set('rel', '0');
  if (/^https?:\/\//.test(origin)) embed.searchParams.set('origin', origin);
  const start = videoSeconds(video.startSec ?? source.searchParams.get('start') ?? source.searchParams.get('t'));
  const end = videoSeconds(video.endSec ?? source.searchParams.get('end'));
  if (Number.isSafeInteger(start) && start > 0) embed.searchParams.set('start', String(start));
  if (Number.isSafeInteger(end) && end > (start || 0)) embed.searchParams.set('end', String(end));
  return embed.href;
}

let closeCurrentVideo = null;

// Der Player bleibt in der App. Ein externer Link ist nur ein freiwilliger
// Ausweg, falls ein Anbieter die Einbettung eines Videos nicht erlaubt.
export function openVideoModal(video) {
  closeCurrentVideo?.();
  const embedUrl = getVideoEmbedUrl(video);
  const previousFocus = document.activeElement;
  const backdrop = h('div', { class: 'overlay-backdrop' });
  const close = () => {
    backdrop.remove();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', close);
    if (previousFocus?.isConnected) previousFocus.focus();
    if (closeCurrentVideo === close) closeCurrentVideo = null;
  };
  const onKey = (event) => { if (event.key === 'Escape') close(); };
  closeCurrentVideo = close;
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  const modal = h('div', { class: 'video-modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': video.label, tabindex: '-1' });
  modal.appendChild(h('h3', {}, video.label));
  if (embedUrl) {
    modal.appendChild(h('div', { class: 'video-embed-wrap' }, [
      h('iframe', {
        src: embedUrl,
        title: video.label, frameborder: '0',
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        referrerpolicy: 'strict-origin-when-cross-origin',
        allowfullscreen: '',
      }),
    ]));
    modal.appendChild(h('details', { class: 'small' }, [
      h('summary', {}, 'Video lädt nicht?'),
      h('p', { class: 'muted small' }, 'Prüfe deine Internetverbindung. Manche Videos dürfen vom Anbieter nur direkt auf YouTube abgespielt werden.'),
      h('a', { href: video.url, target: '_blank', rel: 'noopener noreferrer', class: 'link-small' }, 'Optional auf YouTube öffnen ↗'),
    ]));
  } else {
    modal.appendChild(h('p', { class: 'small' }, video.text || video.note || 'Für diese Referenz ist noch kein direktes Video hinterlegt.'));
    try {
      const source = new URL(video.url);
      if (['https:', 'http:'].includes(source.protocol)) {
        modal.appendChild(h('a', { href: source.href, target: '_blank', rel: 'noopener noreferrer', class: 'link-small' }, 'Originalquelle öffnen ↗'));
      }
    } catch (e) { /* Kein Link für ungültige URLs. */ }
  }
  modal.appendChild(h('button', { class: 'btn btn-ghost btn-small', onclick: close }, 'Schließen'));
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', close);
  modal.focus();
}
