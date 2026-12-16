import { renderSettings } from './views/settings.js';
import { h, navIcon } from './ui.js';
import { renderHome } from './views/home.js';
import { renderWorkout } from './views/workout-v4.js';
import { renderHistoryList, renderHistoryDetail } from './views/history.js';
import { renderProgressList, renderProgressDetail } from './views/progress-v4.js';
import { renderPlanOverview } from './views/planOverview.js';
import { renderCycleComplete } from './views/cycleComplete.js';

const root = document.getElementById('app');
const main = h('main', { class: 'main', id: 'main' });
const nav = buildNav();
root.appendChild(h('div', { class: 'app-shell' }, [main, nav]));

function buildNav() {
  const items = [
    { href: '#/', label: 'Training', icon: 'home' },
    { href: '#/progress', label: 'Fortschritt', icon: 'progress' },
    { href: '#/settings', label: 'Einstellungen', icon: 'settings' },
  ];
  const nav = h('nav', { class: 'bottom-nav' },
    items.map((it) => h('a', { href: it.href, class: 'nav-item', 'data-href': it.href }, [
      h('span', { class: 'nav-icon' }, navIcon(it.icon)),
      h('span', { class: 'nav-label' }, it.label),
    ])));
  return nav;
}

function setActiveNav(hash) {
  const route = hash.split('/')[1] || '';
  const base = ['history', 'progress'].includes(route) ? '#/progress' : route === 'settings' ? '#/settings' : '#/';
  document.querySelectorAll('.nav-item').forEach((a) => {
    const current = a.getAttribute('data-href') === base;
    a.classList.toggle('active', current);
    if (current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

let routeToken = 0;
let activeView = null;

async function route() {
  const myToken = ++routeToken;
  const hash = window.location.hash || '#/';
  setActiveNav(hash);
  const parts = hash.replace('#/', '').split('/').filter(Boolean);

  try {
    let view;
    if (parts.length === 0) {
      view = await renderHome();
    } else if (parts[0] === 'settings') {
      view = await renderSettings();
    } else if (parts[0] === 'workout') {
      view = await renderWorkout(parts[1]);
    } else if (parts[0] === 'history' && parts[1]) {
      view = await renderHistoryDetail(parts[1]);
    } else if (parts[0] === 'history') {
      view = await renderHistoryList();
    } else if (parts[0] === 'progress' && parts[1]) {
      view = await renderProgressDetail(parts[1]);
    } else if (parts[0] === 'progress') {
      view = await renderProgressList();
    } else if (parts[0] === 'plan') {
      view = await renderPlanOverview(parts[1]);
    } else if (parts[0] === 'cycle-complete' && parts[1]) {
      view = await renderCycleComplete(parts[1]);
    } else {
      view = await renderHome();
    }
    if (myToken !== routeToken) { view.dispose?.(); return; }
    activeView?.dispose?.();
    activeView = view;
    main.innerHTML = '';
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    main.appendChild(view);
  } catch (err) {
    console.error(err);
    main.appendChild(h('div', { class: 'card' }, [
      h('h2', {}, 'Etwas ist schiefgelaufen'),
      h('p', {}, String(err && err.message ? err.message : err)),
    ]));
  }
}

// Für Aktionen, die den Zustand ändern, aber nicht zwingend den Hash (z.B.
// Skip von der Startseite aus): erzwingt ein Neu-Rendern der aktuellen Route.
export function rerender() {
  route();
}

// Navigiert zu einem Hash; wenn der Hash bereits aktiv ist, feuert
// 'hashchange' nicht von selbst -> dann manuell neu rendern.
export function navigate(hash) {
  if (window.location.hash === hash) {
    route();
  } else {
    window.location.hash = hash;
  }
}

// Module-Skripte laufen erst nach dem HTML-Parsing (wie defer), ein zusätzlicher
// DOMContentLoaded-Listener würde zu einer Race Condition mit doppeltem Rendern führen.
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  let reloadedOnce = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadedOnce) return;
    // Mitten in einer Übung könnten noch nicht bestätigte Eingaben (Gewicht/Wdh.
    // getippt, aber Haekchen noch nicht angeklickt) durch den Reload verloren
    // gehen - dann lieber noch mit der alten Version weiterarbeiten und die neue
    // erst beim naechsten regulären Öffnen laden (Cache ist da schon aktuell).
    if ((window.location.hash || '').startsWith('#/workout')) return;
    reloadedOnce = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      // Browser prüfen von selbst oft erst nach langer Zeit auf eine neue
      // sw.js - explizit bei jedem Start und jeder Rückkehr aus dem
      // Hintergrund nachfragen, damit Updates zuverlässig ankommen statt
      // "einmal schliessen und neu öffnen" nötig zu machen.
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  });
}
