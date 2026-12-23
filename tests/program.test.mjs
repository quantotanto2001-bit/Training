import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAN, allExercises } from '../src/plan.js';
import { buildSessionPlan, timeOptions, alternativesFor, resolveExercise, DEFAULT_SETTINGS } from '../src/training.js';
import { guideFor } from '../src/coaching.js';
import { ENDURANCE, JUMPS, supportsPlanning } from '../src/program.js';
import { progressionFor, comparePerformance } from '../src/progression.js';
import { validateSet } from '../src/measurements.js';
import { formatLoggedSet } from '../src/setForms.js';
import { motionFor } from '../src/motion.js';

const session = (day, settings = {}) => buildSessionPlan(PLAN[day], PLAN[day].isFullBody ? 60 : 30, { ...DEFAULT_SETTINGS, ...settings });
const first = (day, settings) => session(day, settings).exercises[0];
const row = (exercise, data, extra = {}) => ({ exercise, sets: [data], ...extra });

test('60/30 reserves distinct athletic tasks and realistic time', () => {
  const [a,d,b,m,c,f] = PLAN.map((day,i) => session(i).exercises);
  assert.deepEqual(a.map(e=>e.sets),[2,3,3,3,2,2]);
  assert.equal(a[0].jumpMode,'vertical');
  assert.equal(motionFor(a[0]).directory,'vertical-jump');
  assert.equal(d[0].activity,'rope');
  assert.equal(m[0].activity,'walk');
  for(const cardio of [d[0],m[0]]) assert.equal(cardio.durationSec.min,900);
  assert.deepEqual(b.slice(0,2).map(e=>e.id),['do-handstand','do-lsit']);
  assert.deepEqual(c.slice(0,3).map(e=>e.id),['sa-pogo','sa-explosivepullup','mo-gobletsquat']);
  assert.deepEqual(c.map(e=>e.sets),[2,3,3,3,3,3]);
  assert.ok(m.some(ex => ex.id === 'mo-extrot'));
  assert.equal(c[0].sets,2); assert.equal(motionFor(c[0]).directory,'pogo');
  assert.ok(f.some(e=>e.id==='do-pancake'));
  for(const [i,day] of PLAN.entries()) assert.ok(session(i).estimatedMinutes <= (day.isFullBody ? 60 : 30));
});

test('each new exercise has progression guidance, with no neck blocks even in extras', () => {
  for (const day of PLAN) for (const min of timeOptions(day)) for (const focus of ['allround','skills','splits']) for (const timingFactor of [1,1.1,1.2,1.5]) {
    const p = buildSessionPlan(day,min,{focus,timingFactor});
    assert.ok(p.estimatedMinutes<=min || p.warning);
    const all=p.exercises.concat(p.optional);
    assert.equal(new Set(all.map(ex=>ex.id)).size,all.length);
    for(const ex of all) {
      assert.notEqual(ex.slotId,'sa-rotpower'); assert.notEqual(ex.group,'neck'); assert.ok(!ex.directions);
      assert.ok(guideFor(ex), ex.id);
    }
  }
  for(const ex of allExercises()) for(const alt of alternativesFor(ex.id)) assert.ok(guideFor(resolveExercise(ex.id,alt.key)),alt.key);
  for(const version of ['4.0','4.1','5.0','5.1']) assert.ok(supportsPlanning(version));
});

test('jump distance, height and pogo contacts are independent and require comparable attempts', () => {
  const [v,w] = JUMPS.map(([jump])=>first(0,{jump}));
  assert.notEqual(v.id,w.id);
  assert.equal(motionFor(w),null);
  assert.equal(validateSet(w,{reps:3,jumpCm:0})?.length>0,true);
  assert.equal(validateSet(w,{reps:3,jumpCm:213}),null);
  assert.equal(validateSet(w,{reps:3}),null);
  const x = row(w,{reps:3,jumpCm:201}), y = row(w,{reps:3,jumpCm:199});
  assert.equal(comparePerformance(w,x,y).delta,2);
  assert.match(formatLoggedSet(w,x.sets[0]),/Weite 201 cm/);
  for (const r of [row(v,{reps:3,jumpCm:43}),row(w,{reps:2,jumpCm:211}),{...y,quality:'loss'},{...y,setup:'anderer Boden'},row(w,{reps:3})]) assert.equal(comparePerformance(w,x,r), null);
  const pogo = first(4);
  const contacts = reps => row(pogo,{reps},{quality:'clean'});
  assert.equal(comparePerformance(pogo,contacts(12),contacts(10)).delta,2);
  assert.equal(comparePerformance(pogo,contacts(12),row(pogo,{reps:10})),null);
  assert.equal(progressionFor(pogo,contacts(20),5).suggestedWeight,undefined);
});

test('rope rounds and activity keys preserve the difference between training time and jumps', () => {
  const ex=first(1);
  const s={durationSec:900,rounds:5,intervalSec:30};
  assert.equal(validateSet(ex,s), null);
  for(const bad of [{durationSec:60},{rounds:1.5},{intervalSec:0},{rounds:null}])assert.ok(validateSet(ex,{...s,...bad}));
  assert.match(formatLoggedSet(ex,s), /5 × 30 s/);
  assert.equal(comparePerformance(ex,row(ex,s),row(ex,{...s,rounds:4})).delta,30);
  assert.equal(comparePerformance(ex,row(ex,s),row(ex,{...s,intervalSec:45})),null);
  assert.equal(new Set(ENDURANCE.map(([cardio2])=>first(1,{cardio2}).id)).size,4);
  assert.equal(first(3,{cardio4:'rope'}).activity,'walk');
});

test('front split allows zero, compares each side separately, handstand tracks best clean time', () => {
  const ex=session(1).exercises.find(e=>e.id==='di-frontsplit');
  const s={holdSecLeft:30,holdSecRight:35,gapLeftCm:0,gapRightCm:5};
  assert.equal(validateSet(ex,s),null);
  assert.ok(validateSet(ex,{...s,gapRightCm:-1}));
  assert.match(comparePerformance(ex,row(ex,s),row(ex,{...s,gapLeftCm:3})).text,/3 → 0 cm/);
  const hs=first(2);
  assert.equal(comparePerformance(hs,row(hs,{holdSec:11}),row(hs,{holdSec:7})).delta,4);
  assert.equal(comparePerformance(hs,row(hs,{holdSec:11},{quality:'loss'}),row(hs,{holdSec:7})),null);
});

test('rope interval timer follows real second boundaries and does not add minutes',async()=>{
  const {blockPhase}=await import('../src/program.js');
  const ex=first(1);
  assert.deepEqual(blockPhase(ex,119.9),{label:'Locker gehen',remaining:1});
  assert.deepEqual(blockPhase(ex,120),{label:'Springen · 1 von 5',remaining:30});
  assert.deepEqual(blockPhase(ex,150),{label:'Gehen · 1 von 5',remaining:60});
  assert.equal(blockPhase(ex,480).label,'Springen · 5 von 5');
  assert.equal(blockPhase(ex,570).remaining,330);
  assert.equal(blockPhase(ex,900).remaining,0);
  assert.equal(blockPhase(first(2),300).remaining,0);
  assert.equal(first(2,{focus:'skills'}).durationSec.min,600);
});

test('strength goals fit today’s set count, reward real effort and respect reported RIR',()=>{
  const pull = session(0).exercises.find(e=>e.id==='mo-pullup');
  const previous = (n,reps,rir) => ({sets:Array.from({length:n},()=>({reps,rir,weightKg:5,weightConvention:'added'})),rirReliable:true,plannedSets:n});
  assert.match(progressionFor(pull,previous(3,5,'2')).text,/16 saubere/);
  assert.match(progressionFor(pull,previous(3,5,'4+')).text,/mindestens drei/);
  assert.match(progressionFor(pull,previous(4,6,'2')).text,/Satzzahl/);
  assert.equal(progressionFor(pull,previous(3,7,'1'),1.25).suggestedWeight,6.25);
  assert.equal(progressionFor(pull,previous(3,7,'0'),1.25).suggestedWeight,undefined);
});
