import { buildSessionPlan, defaultMinutes, timeOptions, sessionExercises, plannedSets, remainingSeconds } from '../training.js';
import { h, navIcon } from '../ui.js';
import { PLAN, estimateDurationMin } from '../plan.js';
import { getCurrentDay, getCurrentProgramState, getRecoveryHint, skipCurrentDay } from '../state.js';
import { getActiveSession, clearActiveSession, getSettings, saveSettings, getAllSessionLogs } from '../db.js';
import { timingSettings, activeMilliseconds } from '../sessionClock.js';
import { navigate } from '../app.js';
import { dayTitle, daySubtitle } from '../presentation.js';

const SKIP_REASONS = ['Verletzung / Beschwerden', 'Equipment nicht verfügbar', 'Zeit', 'Sonstiges'];

export async function renderHome() {
  const [active, currentDay, programState] = await Promise.all([
    getActiveSession(), getCurrentDay(), getCurrentProgramState(),
  ]);
  const day = (active && PLAN.find(d => d.id === active.dayId)) || currentDay;

  const wrap = h('div', { class: 'view home-view' });
  wrap.appendChild(h('div', { class: 'header' }, [
    h('h1', {}, 'Hallo, Jona'),
    h('a', { class: 'calendar-link', href: '#/history', 'aria-label': 'Trainingskalender' }, navIcon('history')),
  ]));

  const overlayHost = h('div', {});
  wrap.appendChild(overlayHost);

  const settings = timingSettings(await getSettings(), await getAllSessionLogs());
  const planned = active?.planSnapshot || buildSessionPlan(day, defaultMinutes(day, settings), settings);
  const todayExercises = active ? sessionExercises(active) : planned.exercises;
  const exCount = todayExercises.length;
  const durationMin = planned.estimatedMinutes || estimateDurationMin(day);

  const units = `${exCount} ${exCount === 1 ? 'Übung' : 'Übungen'}`;
  const done = todayExercises.filter(ex =>
    active?.entries?.[ex.id]?.sets?.filter(s => !s.isWarmup).length >= plannedSets(ex)
  ).length;

  if (!active) {
    wrap.appendChild(h('div', { class: 'time-picker' }, [
      h('p', { class: 'section-title' }, 'Deine Zeit'),
      h('div', { class: 'time-options', role: 'group', 'aria-label': 'Zeit inklusive Aufwärmen und Satzpausen' },
        timeOptions(day).map(min => h('button', {
          class: 'time-option' + (planned.budgetMinutes === min ? ' selected' : ''),
          'aria-pressed': String(planned.budgetMinutes === min),
          onclick: async () => {
            await saveSettings({ [day.isFullBody ? 'strengthMinutes' : 'otherMinutes']: min });
            navigate('#/');
          },
        }, `${min} Min`))),
      planned.warning ? h('p', { class: 'hint-box small' }, planned.warning) : null,
    ]));
  }
  const action = active
    ? h('a', { href: '#/workout', class: 'btn btn-primary btn-block btn-noarrow' }, ['Training fortsetzen', navIcon('arrow')])
    : h('button', { class: 'btn btn-primary btn-block btn-noarrow', onclick: onStartClick }, ['Training ansehen', navIcon('arrow')]);
  wrap.appendChild(h('section', { class: 'today-card' }, [
    h('img', { class: 'today-photo', src: 'assets/photos/strength.webp', alt: '', fetchpriority: 'high' }),
    h('div', { class: 'today-cycle' }, [
      h('p', {}, active ? active.clock?.paused ? 'Training pausiert' : 'Training läuft'
        : `Zyklus ${programState.currentCycle} · Einheit ${day.order + 1} von ${PLAN.length}`),
      h('div', { class: 'cycle-segments', 'aria-hidden': 'true' },
        (active ? todayExercises : PLAN).map((_, i) => h('span', { class: i < (active ? done : day.order + 1) ? 'lit' : '' }))),
    ]),
    h('div', { class: 'today-info' }, [
      h('h2', {}, dayTitle(day)), h('p', { class: 'today-subtitle' }, daySubtitle(day)),
      h('p', { class: 'today-stat' }, [navIcon('clock'), active?.clock
        ? `${Math.floor(activeMilliseconds(active) / 60000)} Min aktiv · noch ca. ${Math.ceil(remainingSeconds(active, day) / 60)} Min`
        : `${durationMin} Min`]),
      h('p', { class: 'today-stat' }, [navIcon(day.isFullBody ? 'dumbbell' : 'run'), active ? `${done} von ${units} erledigt` : units]),
    ]),
    action,
  ]));

  if (active) {
    wrap.appendChild(h('button', {
      class: 'link-small link-button secondary-home-action',
      onclick: async () => {
        if (!window.confirm('Laufendes Training verwerfen? Bisherige Einträge dieser Einheit gehen verloren, der Trainingstag bleibt derselbe.')) return;
        await clearActiveSession();
        navigate('#/');
      },
    }, 'Training verwerfen'));
    return wrap;
  }

  const upcoming = [1, 2].map(offset => PLAN[(day.order + offset) % PLAN.length]);
  wrap.appendChild(h('section', { class: 'upcoming-card' }, [
    h('div', { class: 'upcoming-heading' }, [
      h('h2', {}, 'Als Nächstes'),
      h('a', { href: '#/plan', class: 'link-small' }, ['Zum Plan', navIcon('next')]),
    ]),
    ...upcoming.map(d => {
      const preview = buildSessionPlan(d, defaultMinutes(d, settings), settings);
      return h('a', { href: '#/plan/' + d.id, class: 'upcoming-row' }, [
        h('span', { class: 'upcoming-icon' }, navIcon(d.isFullBody ? 'dumbbell' : 'run')),
        h('div', { class: 'workout-exercise-row-main' }, [
          h('div', { class: 'exercise-name' }, dayTitle(d)),
          h('div', { class: 'muted small' }, `${preview.estimatedMinutes} Min · ${preview.exercises.length} Übungen`),
        ]),
        navIcon('next'),
      ]);
    }),
  ]));
  wrap.appendChild(h('button', { class: 'link-small link-button secondary-home-action', onclick: onSkipClick }, 'Einheit überspringen'));

  async function onStartClick() {
    const hint = await getRecoveryHint(day);
    if (hint) showRecoveryOverlay(hint);
    else window.location.hash = '#/workout';
  }

  function showRecoveryOverlay(hint) {
    overlayHost.innerHTML = '';
    overlayHost.appendChild(h('div', { class: 'overlay-backdrop' }, [
      h('div', { class: 'overlay-card' }, [
        h('p', {}, hint),
        h('div', { class: 'overlay-actions' }, [
          h('button', { class: 'btn', onclick: () => { overlayHost.innerHTML = ''; } }, 'Später trainieren'),
          h('button', { class: 'btn btn-primary', onclick: () => { navigate('#/workout'); } }, 'Trotzdem starten'),
        ]),
      ]),
    ]));
  }

  function onSkipClick() {
    overlayHost.innerHTML = '';
    let selectedReason = null;
    const reasonList = h('div', { class: 'reason-list' }, SKIP_REASONS.map((r) => {
      const btn = h('button', { class: 'reason-btn', onclick: () => {
        selectedReason = r;
        Array.from(reasonList.children).forEach((c) => c.classList.remove('reason-btn-selected'));
        btn.classList.add('reason-btn-selected');
      } }, r);
      return btn;
    }));

    overlayHost.appendChild(h('div', { class: 'overlay-backdrop' }, [
      h('div', { class: 'overlay-card' }, [
        h('h3', {}, `${dayTitle(day)} wirklich überspringen?`),
        h('p', { class: 'muted small' }, 'Grund (optional):'),
        reasonList,
        h('div', { class: 'overlay-actions' }, [
          h('button', { class: 'btn', onclick: () => { overlayHost.innerHTML = ''; } }, 'Abbrechen'),
          h('button', {
            class: 'btn btn-primary',
            onclick: async () => {
              overlayHost.innerHTML = '';
              const { cycleJustCompleted, completedCycleNumber } = await skipCurrentDay(selectedReason);
              if (cycleJustCompleted) navigate(`#/cycle-complete/${completedCycleNumber}`);
              else navigate('#/');
            },
          }, 'Überspringen'),
        ]),
      ]),
    ]));
  }

  return wrap;
}
