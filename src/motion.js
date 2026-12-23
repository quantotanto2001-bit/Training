import { POGO } from './program.js';
import { h } from './ui.js';
import { GENERATED_MOTIONS } from './motionCatalog.js';

// Schematic reminders: share assets only across the same exercise variant.
const LOOPS = {
  'mo-rdl~db': { directory: 'rdl-v2', file: 'loop.gif', durations: [900, 1000, 1200, 1000], labels: ['Aufrecht stehen', 'Hüfte zurück', 'Spannung an der Oberschenkelrückseite'],
    cues: ['Knie leicht gebeugt lassen; Hüfte nach hinten führen.', 'Hanteln körpernah; Kopf dem Rumpfwinkel folgen lassen, Blick beim Absenken schräg zum Boden.', 'Nur so tief gehen, wie du die Position kontrollieren kannst. Oben aufrecht stehen, nicht ins Hohlkreuz lehnen.'],
    description: 'Kurzhantel-RDL: drei schematische Bewegungsphasen. Rot markiert den Schwerpunkt Gesäß und Beinrückseite.' },
  'mo-gobletsquat': { directory: 'goblet-squat', file: 'loop.gif', labels: ['Aufrecht stehen', 'Hüfte und Knie beugen', 'Kontrollierte Tiefe'],
    cues: ['Eine Kurzhantel dicht vor der Brust halten.', 'Den ganzen Fuß belasten; Knie in Richtung der Zehen führen.', 'So tief gehen, wie du Rumpf und Fußkontakt kontrollieren kannst.'],
    description: 'Goblet Squat mit einer Kurzhantel: drei schematische Bewegungsphasen.' },
  'mo-calf': { directory: 'calf-raise', file: 'loop-paused.gif', durations: [1600, 800, 1000, 800], labels: ['Untere Position · kurz halten', 'Mittlere Position', 'Auf die Fußballen heben'],
    cues: ['Vorfüße stabil auf der Kante halten und leicht abstützen.', 'Knie weitgehend gestreckt lassen; die Bewegung kommt aus den Sprunggelenken.', 'Fersen kontrolliert in die verträgliche Tiefe senken, unten kurz halten und ohne Federn ganz anheben. Die Abbildung zeigt das Bewegungsprinzip ohne Zusatzgewicht.'],
    description: 'Beidbeiniges Wadenheben mit gestreckten Knien auf einer Stufe: drei schematische Bewegungsphasen ohne Zusatzgewicht.' },
};

// Display guidance is separate from the generated archive of illustrations.
// Each key identifies the exact apparatus and movement used by the animation.
const GUIDANCE = {
  pogo: {
    labels: ['Aufrecht und locker stehen', 'Kurz nach oben federn', 'Leise landen und direkt abheben'],
    cues: [POGO, 'Die Bilder zeigen einzelne Phasen in Zeitlupe. Beim Üben bleiben die Bodenkontakte kurz.'],
  },
  nordic: {
    labels: ['Kniestand · Füße sicher fixieren', 'Langsam vorlehnen · Hände bereit', 'Mit den Händen abfangen'],
    cues: ['Knie polstern und Unterschenkel sicher fixieren. Hände zum Abfangen bereithalten.',
      'Knie, Hüfte und Schultern in einer Linie halten. Nur so weit nach vorn neigen, wie du noch bremsen kannst.',
      'Mit den Händen abfangen und zurück in den Kniestand drücken.'],
  },
  'reverse-nordic': {
    cues: ['Im Kniestand Hüfte gestreckt halten und den Rumpf anspannen.',
      'Von den Knien aus langsam zurücklehnen. Im kontrollierbaren Bereich umkehren und aufrichten.'],
  },
  'explosive-pullup': { labels: ['Ruhiger Hang', 'Schnell hochziehen', 'Obere Position ohne Beinschwung'] },
  'wrist-rocks': { labels: ['Hände flach aufsetzen', 'Gewicht nach vorn verlagern', 'Handballen am Boden lassen'] },
  'squat-pry': { sequence: [0, 1, 0, 2] },
  'hip-9090': {
    sequence: [0, 1, 2, 3, 2, 1],
    labels: ['90/90-Sitz', 'Knie durch die Mitte führen', 'Andere Seite', 'Hinteren Fuß leicht anheben'],
    cues: ['Beide Knie langsam von einer Seite zur anderen führen. Stütze dich bei Bedarf mit den Händen ab.',
      'Für das Abheben das hintere Knie am Boden lassen. Fuß nur so weit anheben, wie das Becken ruhig bleibt.',
      'Erst den Fuß ablegen, dann die Seite wechseln. Beide Seiten üben.'],
  },
  'neck-isometric': {
    cues: ['Vier einzelne Haltepositionen. Vor jedem Handwechsel den Druck lösen.',
      'Kopf neutral und still halten. Leichten Gegendruck gegen die Hand langsam aufbauen und wieder lösen.'],
  },
  'reverse-lunge-db': {
    cues: ['Aus dem Stand einen Schritt nach hinten machen. Vorderen Fuß vollständig aufsetzen.',
      'Beide Knie beugen, Oberkörper stabil halten. Über das vordere Bein aufrichten und den hinteren Fuß wieder vorholen.',
      'Beide Seiten trainieren.'],
  },
  'split-squat-db': {
    cues: ['Beide Füße bleiben im Schrittstand, der hintere Vorfuß steht am Boden.',
      'Knie kontrolliert beugen und im selben Stand aufrichten. Das vordere Knie folgt der Fußrichtung.',
      'Beide Seiten trainieren.'],
  },
  'vertical-jump': {
    cues: ['Gezeigt ist der Sprung nach oben. Hüfte und Knie vor dem Absprung beugen.',
      'Kräftig nach oben strecken. Leise landen und die Landung mit Hüfte und Knien abfedern.',
      'Vor dem nächsten Sprung wieder stabil stehen.'],
  },
};

export function motionFor(exercise) {
  const id = exercise.id === 'mo-jump~vertical' ? 'mo-jump' : exercise.id;
  const motion = GENERATED_MOTIONS[id] || LOOPS[id];
  if (!motion) return null;
  const guide = GUIDANCE[motion.directory];
  if (!guide) return motion;
  const result = { ...motion, ...guide };
  if (guide.sequence) result.durations = guide.sequence.map(() => 1100);
  return result;
}

// A repeated still needs a different instruction on the way back.
const RETURN_CAPTION = {
  'ring-dip': 'In den Stütz zurückdrücken',
  'bench-db-v3': 'Hanteln gleichmäßig hochdrücken',
  'bench-guided': 'Stange kontrolliert hochdrücken',
  bulgarian: 'Über den vorderen Fuß aufrichten',
  'stepup-db': 'Hinteren Fuß langsam zum Boden führen',
  'rdl-guided': 'Hüfte strecken und aufrichten',
  'rdl-v2': 'Hüfte strecken und aufrichten',
  'goblet-squat': 'Über den ganzen Fuß aufstehen',
  'calf-raise': 'Fersen langsam absenken',
  nordic: 'Mit den Händen zurückdrücken',
  'external-rotation': 'Unterarm langsam zurückführen',
  aslr: 'Bein kontrolliert ablegen',
  'long-split-squat': 'Im Schrittstand aufrichten',
  'light-hamstring-hinge': 'Aus der Hüfte aufrichten',
  'ring-pushup': 'Als Einheit hochdrücken',
  'ring-row-v2': 'Arme strecken und langsam absenken',
  'cable-row': 'Griff langsam nach vorn führen',
  'db-overhead-press': 'Hanteln zur Schulter absenken',
  'hip-thrust': 'Becken kontrolliert senken',
  'reverse-nordic': 'Als Einheit zum Kniestand zurück',
  'scapular-pullup': 'Mit langen Armen in den Hang zurück',
  'wall-shoulder-liftoff': 'Hände sanft an die Wand zurückführen',
  'seated-compression': 'Fersen langsam ablegen',
  'straddle-goodmorning': 'Aus der Hüfte aufrichten',
  'thoracic-rotation': 'Brustkorb zur Mitte zurückdrehen',
  'wrist-rocks': 'Gewicht wieder zur Mitte verlagern',
  'towel-hang': 'Langsam in den langen Hang zurück',
  cossack: 'Zurück in den breiten Stand',
  'explosive-pullup': 'Kontrolliert in den Hang absenken',
  'cat-cow': 'Zurück durch die Mitte',
  'cable-rotation': 'Kontrolliert zurückdrehen',
  'reverse-lunge-db': 'Aufrichten und hinteren Fuß vorholen',
  'split-squat-db': 'Aufrichten, beide Füße bleiben stehen',
  'hanging-legraise': 'Beine ohne Schwung absenken',
  tibialis: 'Vorderfüße langsam senken',
  'adductor-liftoff': 'Bein kontrolliert ablegen',
  'lateral-lunge': 'Seitlich abdrücken und zurücktreten',
  'pullup-weighted': 'Kontrolliert in den Hang absenken',
};

// The last pose is a hold or a reset, not a cue to bounce into the next rep.
const PAUSE_AT_END = new Set([
  'hip-flexor-hold', 'front-split', 'tuck-lsit', 'handstand-wall',
  'pancake-hold', 'ring-lat-stretch', 'frog-hold', 'middle-split',
  'horse-stance', 'vertical-jump',
]);

export function motionSteps(motion) {
  const sequence = motion.sequence || [0, 1, 2, 1];
  return sequence.map((frame, i) => {
    if (motion.directory === 'hip-9090' && i === 4) return { frame, caption: 'Hinteren Fuß ablegen' };
    if (motion.directory === 'conditioning-example') {
      const exercise = ['Ringliegestütz', 'Ringrudern', 'Goblet Squat'][Math.floor(i / 5)];
      const cue = ['Start', 'Bewegung einleiten', 'Endposition', 'Kontrolliert zurück', 'Stabil abschließen'][i % 5];
      return { frame, caption: exercise + ' · ' + cue };
    }
    const returning = i === 3 && sequence.length === 4 && frame === sequence[1];
    const label = returning ? RETURN_CAPTION[motion.directory] : null;
    return { frame, caption: label || motion.labels[frame] };
  });
}

export function renderMotion(exercise, { expanded = false, autoplay = false } = {}) {
  const motion = motionFor(exercise);
  if (!motion) return null;
  const root = h(expanded ? 'div' : 'details', { class: expanded ? 'motion-card' : 'quiet-details motion-card' });
  if (!expanded) root.appendChild(h('summary', {}, 'Schnellansicht · Bewegung'));
  const paths = motion.labels.map((_, n) => `assets/motion/${motion.directory}/${n + 1}.png`);
  const img = h('img', { class: 'motion-image', src: paths[0], alt: motion.description, loading: 'lazy', width: '372', height: '408' });
  // Decode upcoming phases before their first transition, including in Safari.
  const preload = paths.slice(1).map(src => { const frame = new Image(); frame.src = src; return frame; });
  const steps = motionSteps(motion);
  const caption = h('p', { class: 'motion-caption', 'aria-live': 'off' }, steps[0].caption);
  let index = 0, timeout = null, playing = false;
  const advance = () => {
    index = (index + 1) % steps.length;
    const step = steps[index];
    img.src = paths[step.frame];
    caption.textContent = step.caption;
  };
  const stop = () => { playing = false; clearTimeout(timeout); timeout = null; play.textContent = 'Abspielen'; play.setAttribute('aria-pressed', 'false'); };
  const schedule = () => {
    timeout = setTimeout(() => {
      if (!playing) return;
      advance();
      if (index === steps.length - 1 && PAUSE_AT_END.has(motion.directory)) stop();
      else schedule();
    }, motion.durations?.[index] || 850);
  };
  const start = () => {
    if (index === steps.length - 1 && PAUSE_AT_END.has(motion.directory)) advance();
    playing = true;
    play.textContent = 'Pausieren'; play.setAttribute('aria-pressed', 'true');
    schedule();
  };
  const play = h('button', { class: 'btn btn-small', 'aria-pressed': 'false', onclick: () => {
    if (playing) stop(); else start();
  } }, 'Abspielen');
  root.addEventListener('toggle', () => { if (!root.open) stop(); });
  // The source drawings re-center the athlete. Keep the platform stationary.
  const stage = motion.directory === 'stepup-db' ? h('div', { class: 'stepup-stage' }, img) : img;
  root.append(stage, caption, h('div', { class: 'motion-controls' }, [play, h('button', { class: 'btn btn-small', onclick: () => { stop(); advance(); } }, 'Nächste Phase')]),
    h('ul', { class: 'motion-cues' }, motion.cues.map(c => h('li', {}, c))),
    h('p', { class: 'muted small' }, 'Schematische Bewegungsphasen als Technikerinnerung. Die Bilder zeigen einzelne Positionen. Tempo und Haltezeit richten sich nach deiner Trainingsvorgabe. Wähle eine Tiefe, die du kontrollieren kannst.'),
    h('a', { class: 'link-small', href: `assets/motion/${motion.directory}/${motion.file}`, download: `${motion.directory}.gif` }, 'GIF herunterladen'));
  const onVisibility = () => { if (document.visibilityState === 'hidden') stop(); };
  document.addEventListener('visibilitychange', onVisibility);
  root.dispose = () => { stop(); preload.length = 0; document.removeEventListener('visibilitychange', onVisibility); };
  if (autoplay && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  return root;
}
