import { DAY_NOTES } from '../program.js';
import { guideFor } from '../coaching.js';
import { buildSessionPlan, defaultMinutes } from '../training.js';
import { getSettings, getAllSessionLogs } from '../db.js';
import { timingSettings } from '../sessionClock.js';
import { h, navIcon, fmtRestRange, matchBadge, openVideoModal } from '../ui.js';
import { PLAN, TYPE_LABELS } from '../plan.js';
import { getCurrentProgramState } from '../state.js';
import { getActiveSession } from '../db.js';
import { renderExerciseThumbnail, closeExerciseMedia } from '../exerciseMedia.js';
import { dayTitle, daySubtitle, exerciseTitle, presentedExercise } from '../presentation.js';

export async function renderPlanOverview(requestedDay) {
  const [programState, active] = await Promise.all([getCurrentProgramState(), getActiveSession()]);

  const wrap = h('div', { class: 'view' });
  wrap.dispose = closeExerciseMedia;
  wrap.appendChild(h('div', { class: 'header' }, [
    h('h1', {}, 'Der Plan'),
    h('p', { class: 'muted' }, 'Flexibler Sechserzyklus. Die Auswahl folgt deinem Zeitbudget. Die Dosierung ist ein Startpunkt und wird anhand deiner Fortschritte angepasst.'),
  ]));

  wrap.appendChild(h('div', { class: 'card cycle-status-card' }, [
    h('div', { class: 'card-label' }, `Aktuell: Trainingstag ${programState.currentDayOrder + 1} von ${PLAN.length} · Zyklus ${programState.currentCycle}`),
    h('div', { class: 'cycle-checklist' }, PLAN.map((d) => {
      const isCurrent = d.order === programState.currentDayOrder;
      const isDone = d.order < programState.currentDayOrder;
      const marker = isCurrent ? navIcon('arrow') : isDone ? navIcon('check') : String(d.order + 1);
      const row = h('div', { class: 'cycle-check-row' + (isCurrent ? ' cycle-check-current' : '') }, [
        h('span', { class: 'cycle-check-marker', 'aria-hidden': 'true' }, marker),
        h('span', { class: 'cycle-check-label' }, `Einheit ${d.order + 1} · ${dayTitle(d)}`),
        isCurrent && active ? h('span', { class: 'badge badge-yellow' }, 'In Bearbeitung') : null,
      ]);
      return row;
    })),
  ]));

  const settings = timingSettings(await getSettings(), await getAllSessionLogs());
  for (const originalDay of PLAN) {
    const planned = buildSessionPlan(originalDay, defaultMinutes(originalDay, settings), settings);
    const [mobilitySkillFocus, warmupGeneral] = DAY_NOTES[originalDay.id];
    const day = { ...originalDay, mobilitySkillFocus, warmupGeneral, blocks: [{ title: 'Geplant für dein Zeitbudget', exercises: planned.exercises }, { title: 'Optionale Ergänzungen', exercises: planned.optional }] };
    const details = h('details', { class: 'card plan-day' });
    details.appendChild(h('summary', {}, [
      h('span', { class: 'plan-day-title' }, dayTitle(day)),
      h('span', { class: 'muted small' }, daySubtitle(day)),
    ]));
    details.appendChild(h('p', { class: 'small' }, 'Ca. ' + planned.estimatedMinutes + ' Min · ' + planned.exercises.length + ' Übungen'));
    if (planned.warning) details.appendChild(h('p', { class: 'hint-box small' }, planned.warning));
    if (day.mobilitySkillFocus) {
      details.appendChild(h('p', { class: 'muted small' }, '' + day.mobilitySkillFocus));
    }
    if (day.warmupGeneral) {
      details.appendChild(h('p', { class: 'small' }, day.warmupGeneral));
    }
    for (const block of day.blocks) {
      if (block.title) details.appendChild(h('h3', { class: 'block-title' }, block.title));
      const list = h('div', { class: 'exercise-list' });
      for (const exArr of [block.exercises]) {
        for (const exx of exArr) {
          list.appendChild(renderExerciseDetail(exx));
        }
      }
      details.appendChild(list);
    }
    wrap.appendChild(details);
    if (day.id === requestedDay) {
      details.open = true;
      requestAnimationFrame(() => { if (details.isConnected) details.scrollIntoView({ block: 'start' }); });
    }
  }

  return wrap;
}

function renderExerciseDetail(exx) {
  const row = h('div', { class: 'plan-exercise-media-row' }, [renderExerciseThumbnail(presentedExercise(exx))]);
  const item = h('details', { class: 'exercise-detail' });
  item.appendChild(h('summary', {}, [
    h('div', { class: 'exercise-icon-row' }, [
      h('div', {}, [
        h('div', { class: 'exercise-name' }, exerciseTitle(exx)),
        h('div', { class: 'muted small' }, [
          exx.dosage || '', exx.restSec ? ` · Pause ${fmtRestRange(exx.restSec)}` : '',
        ].join('')),
      ]),
    ]),
    h('div', { class: 'exercise-row-right' }, [
      h('span', { class: 'badge badge-neutral' }, TYPE_LABELS[exx.type] || exx.type),
      exx.video ? matchBadge(exx.video.match) : null,
    ]),
  ]));

  const body = h('div', { class: 'exercise-detail-body' });
  if (exx.note) body.appendChild(h('p', { class: 'small' }, exx.note));
  if (guideFor(exx)) body.appendChild(h('p', { class: 'training-goal' }, [h('strong', {}, 'So steigerst du dich'), h('span', {}, guideFor(exx))]));
  if (exx.video) {
    body.appendChild(h('button', { class: 'btn btn-small video-link-btn', onclick: () => openVideoModal(exx.video) }, exx.video.kind === 'article' ? 'Referenz ansehen' : 'Video ansehen'));
    body.appendChild(h('p', { class: 'muted small' }, exx.video.label));
    if (exx.video.match === 'ähnlich' && exx.video.note) {
      body.appendChild(h('div', { class: 'adaptation-note' }, [
        h('strong', {}, 'Ähnliche Ausführung — für deinen Plan folgende Änderungen vornehmen:'),
        h('p', {}, exx.video.note),
      ]));
    } else if (exx.video.note) {
      body.appendChild(h('p', { class: 'small' }, exx.video.note));
    }
    if (exx.video.cues) body.appendChild(h('p', { class: 'small cues' }, exx.video.cues));
  }
  item.appendChild(body);
  row.appendChild(item);
  return row;
}
