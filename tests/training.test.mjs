import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAN, TYPES, allExercises } from '../src/plan.js';
import { buildSessionPlan, timeOptions, alternativesFor, resolveExercise, plannedSets, historyKey, sessionExercises } from '../src/training.js';
import { progressionFor, setDefaults } from '../src/progression.js';
import { weeklySummary } from '../src/views/progress-v4.js';
import { motionFor } from '../src/motion.js';
import { posterIdFor } from '../src/exerciseMedia.js';
import { statSync, readFileSync } from 'node:fs';

test('preview posters do not substitute a different apparatus or movement',()=>{
  for(const id of ['mo-splitsquat~stepup','do-pistol~stepup','sa-revlunge~split-squat','mo-rdl~rdl-guided','do-bench~bench-guided']) assert.equal(posterIdFor({id,iconId:'mo-splitsquat'}),null,id);
  assert.equal(posterIdFor({id:'sa-cablerow~ring-row'}),'do-ringrow');
  assert.equal(posterIdFor({id:'mo-dip~bench-db'}),'do-bench');
});

test('all durations retain the complete core, honest time estimates and power-first ordering', () => {
  for (const focus of ['allround','splits','skills']) for (const day of PLAN) {
    let core;
    for (const minutes of timeOptions(day)) {
      const p = buildSessionPlan(day, minutes, {focus});
      const ids = p.exercises.filter(e => e.core).map(e => e.slotId).sort();
      core ? assert.deepEqual(ids, core) : core = ids;
      assert.ok(p.estimatedMinutes <= minutes || p.warning, `${day.id} ${minutes}`);
      assert.equal(new Set(p.exercises.map(e => e.id)).size,p.exercises.length);
      assert.ok(p.exercises.every(e => plannedSets(e) >= 1));
      if(day.isFullBody){const rank=e=>e.type===TYPES.POWER?0:e.type===TYPES.SKILL?1:e.type===TYPES.STRENGTH?2:3;const ranks=p.exercises.map(rank);assert.deepEqual(ranks,[...ranks].sort());}
    }
  }
});

test('the shortest cycle includes all main movement tasks, calf and shoulder rotation', () => {
  const groups=new Set(PLAN.flatMap(d=>buildSessionPlan(d,timeOptions(d)[0]).exercises.map(e=>e.group)));
  for(const group of ['verticalPull','row','chestPush','shoulderPush','knee','hinge','kneeFlexion','calf','rotation','core','cardio','power','skill']) assert.ok(groups.has(group),group);
});

test('replacements retain task and have separate identities; mixed legacy entries remain separate',()=>{
  for(const ex of allExercises())for(const choice of alternativesFor(ex.id)){
    const base=resolveExercise(ex.id), alt=resolveExercise(ex.id,choice.key);
    assert.equal(alt.group,base.group);assert.equal(alt.slotId,ex.id);assert.notEqual(alt.id,base.id);assert.ok(alt.alternativeNote);
  }
  assert.notEqual(resolveExercise('mo-rdl').id,'mo-rdl');
  assert.notEqual(resolveExercise('do-bench').id,'do-bench');
  assert.notEqual(historyKey('mo-pullup',{substituteName:'Rudern'}),'mo-pullup');
  assert.equal(historyKey('slot',{exercise:{id:'own'}}),'own');
});

test('saved plan snapshots survive plan changes and old sessions retain original exercises',()=>{
  const old={dayId:'mo'};assert.deepEqual(sessionExercises(old),PLAN[0].blocks.flatMap(b=>b.exercises));
  const saved={dayId:'mo',planSnapshot:{exercises:[{id:'custom',sets:7}]}};assert.deepEqual(sessionExercises(saved),saved.planSnapshot.exercises);
});

const ex={id:'test',type:TYPES.STRENGTH,sets:3,reps:{min:6,max:10}};
const last=()=>({sets:Array.from({length:3},()=>({reps:10,weightKg:20,rir:null})),plannedSets:3,status:'completed',rirReliable:true});
test('strength suggestions require full comparable sets and respect explicit effort and quality',()=>{
  assert.equal(progressionFor(ex,last(),1).suggestedWeight,21);
  for(const change of [l=>l.sets.pop(),l=>l.sets[0].reps=8,l=>l.sets[0].weightKg=15,l=>l.feedback='limit',l=>l.quality='loss',l=>l.sets[0].technikverlust=true,l=>l.sets[0].rir='0']){const l=last();change(l);assert.equal(progressionFor(ex,l).status,'keep');}
  assert.equal(progressionFor({...ex,sets:4},last()).status,'keep');
  const legacy=last();legacy.rirReliable=false;legacy.sets[0].rir='0';assert.equal(progressionFor(ex,legacy).status,'increase');
});
test('power, neck, skill and cardio cannot inherit strength load progression',()=>{
  assert.equal(progressionFor({...ex,type:TYPES.POWER},last()).status,'quality');
  assert.equal(progressionFor({...ex,tracking:'neck'},last()).status,'hold');
  assert.equal(progressionFor({...ex,type:TYPES.SKILL},last()).status,'skill');
  assert.equal(progressionFor({...ex,type:TYPES.CARDIO},last()).status,'cardio');
});
test('prefill copies load only, without fabricating reps or RIR',()=>{
  const defaults=setDefaults(ex,[],last());assert.equal(defaults.weightKg,20);assert.equal(defaults.reps,undefined);assert.equal(defaults.rir,undefined);
  assert.equal(setDefaults(ex,[{weightKg:22}],last()).weightKg,22);
});
test('weekly totals use actual work, exclude skips, warmups and future dates',()=>{
  const row=(date,status,sets)=>({finishedAt:date,status,entries:{x:{exercise:ex,sets}}});
  const stats=weeklySummary([row('2026-09-28T12:00:00','partial',[{reps:5},{reps:5,isWarmup:true}]),row('2026-09-29T12:00:00','skipped',[{reps:5}]),row('2026-10-02T12:00:00','completed',[{reps:5}])],new Date('2026-09-30T12:00:00'));
  assert.equal(stats.count,1);assert.equal(stats.partial,1);assert.equal(stats.strengthSets,1);
});

test('a completed exercise in a shortened workout can progress, but an unknown weight step is not invented',()=>{
  const l=last();l.status='partial';assert.equal(progressionFor(ex,l,0.5).suggestedWeight,20.5);
  assert.equal(progressionFor(ex,l).status,'increase');assert.equal(progressionFor(ex,l).suggestedWeight,undefined);
  delete l.plannedSets;assert.equal(progressionFor(ex,l).status,'keep');
});

test('three sets of seven at five kg trigger progression only at the upper rep target',()=>{
 const e={...ex,reps:{min:4,max:7}},l={...last(),sets:Array.from({length:3},()=>({weightKg:5,reps:7}))};
 assert.equal(progressionFor(e,l,0.5).suggestedWeight,5.5);
 assert.equal(progressionFor({...e,reps:{min:6,max:10}},l,0.5).status,'keep');
 assert.equal(progressionFor({...e,sets:4},l,0.5).status,'keep');
});

test('all 67 legacy movements and the new prescription keep accurate offline media',()=>{
 const exercises=[...PLAN.flatMap(day=>{const p=buildSessionPlan(day,timeOptions(day).at(-1));return [...p.exercises,...p.optional];}),...allExercises().flatMap(ex=>alternativesFor(ex.id).map(a=>resolveExercise(ex.id,a.key)))];
 const ids=[...new Set(exercises.map(ex=>ex.id))];
 assert.equal(ids.length,63);
 // Cardio uses a protocol, not the legacy running animation.
 assert.deepEqual(ids.filter(id=>!motionFor({id})).sort(),['di-cardio~rope','mi-cardio~walk']);
 const animated = ids.filter(id=>motionFor({id}));
 const legacy = [...animated.filter(id=>id!=='mo-jump~vertical'),'mo-jump','mo-neck','do-neck','sa-neck','sa-rotpower','di-cardio','mi-cardio'];
 assert.equal(new Set(legacy).size,67);
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 for(const id of new Set([...animated, ...legacy])){
  const m=motionFor({id});assert.ok(m,id);
  for(const name of [...m.labels.map((_,i)=>`${i+1}.png`),m.file]){
   const path=`assets/motion/${m.directory}/${name}`;
   assert.ok(statSync(new URL(`../${path}`,import.meta.url)).size>1000,`${id}: ${name}`);
   assert.ok(sw.includes(`'./${path}'`),`offline: ${path}`);
  }
  const seq=m.sequence||[0,1,2,1];assert.ok(seq.every(i=>i>=0&&i<m.labels.length),id);
  if(m.durations)assert.equal(m.durations.length,seq.length,id);
 }
 for(const id of ['mo-rdl','unknown-variant'])assert.equal(motionFor({id}),null);
 assert.equal(motionFor({id:'do-bench~db'}).directory,motionFor({id:'mo-dip~bench-db'}).directory);
 assert.notEqual(motionFor({id:'do-pistol~stepup'}).directory,motionFor({id:'do-pistol~bulgarian'}).directory);
 assert.notEqual(motionFor({id:'sa-revlunge~split-squat'}).directory,motionFor({id:'sa-revlunge~reverse'}).directory);
});

test('both step-up slots and saved snapshots use the step-up reference',async()=>{
 const {currentExerciseMedia}=await import('../src/training.js');
 for(const slot of ['mo-splitsquat','do-pistol']){
  const ex=resolveExercise(slot,'stepup');
  assert.equal(ex.video.url,'https://www.youtube.com/watch?v=ORE0cd7k85c');
  assert.ok(!ex.video.label.toLowerCase().includes('pistol'));
  const old={...ex,sets:5,video:{url:'https://www.youtube.com/watch?v=vq5-vdgJc0I'}};
  const fixed=currentExerciseMedia(old);
  assert.equal(fixed.sets,5);assert.equal(fixed.video.url,ex.video.url);
  assert.notEqual(old.video.url,fixed.video.url);
 }
});

test('return instructions follow the direction of travel even when a still repeats', async () => {
  const { motionSteps } = await import('../src/motion.js');
  const steps = id => motionSteps(motionFor({id}));
  const all = PLAN.flatMap(day => {
    const plan = buildSessionPlan(day, timeOptions(day).at(-1));
    return [...plan.exercises, ...plan.optional];
  });
  all.push(...allExercises().flatMap(ex => alternativesFor(ex.id).map(a => resolveExercise(ex.id, a.key))));
  for (const { id, activity } of all) {
    if (activity) { assert.equal(motionFor({id}),null); continue; }
    const seq = steps(id);
    assert.ok(seq.every(step => step.caption && step.frame >= 0 && step.frame < motionFor({id}).labels.length), id);
    if (seq.length === 4 && seq[3].frame === seq[1].frame) {
      assert.notEqual(seq[1].caption, seq[3].caption, id);
    }
  }
  assert.match(steps('mo-rdl~db')[3].caption, /aufrichten/);
  assert.match(steps('mo-nordic')[3].caption, /Händen/);
  assert.match(steps('mo-splitsquat~stepup')[3].caption, /Boden/);
  assert.match(steps('sa-revlunge~split-squat')[3].caption, /bleiben stehen/);
  assert.match(steps('sa-revlunge~reverse')[3].caption, /vorholen/);
  assert.match(steps('mo-pullup')[3].caption, /absenken/);
});

test('older sessions get current Nordic guidance without changing their saved prescription', async () => {
  const { currentExerciseMedia } = await import('../src/training.js');
  for (const id of ['mo-nordic', 'do-nordic']) {
    const old = { id, sets: 2, video: {cues: 'alt'} };
    const shown = currentExerciseMedia(old);
    assert.equal(shown.sets, 2);
    assert.match(shown.video.cues, /Händen abfangen/);
    assert.equal(old.video.cues, 'alt');
  }
});
