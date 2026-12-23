// Configuration for new sessions. Saved workouts keep their own prescription.
export const PROGRAM_VERSION = '5.0';
export const supportsPlanning = version => ['4.0', '4.1', PROGRAM_VERSION].includes(version);
export const JUMPS = [['vertical', 'Vertikalsprung aus dem Stand'], ['broad', 'Standweitsprung']];
export const ENDURANCE = [
  ['rope', 'Seilspringen mit Gehpausen'], ['walk', 'Zügiges Gehen'],
  ['bike', 'Locker Rad fahren'], ['boxing', 'Lockeres Schattenboxen'],
];
export const DAY_NOTES = {
  mo: ['Absprung, Zugkraft und Beinrückseite', '5–8 Min dynamisch aufwärmen. Sprunggelenke, Hüfte und Schultern bewegen. Vor maximalen Sprüngen kleine Probesprünge machen.'],
  di: ['Kondition und vorderer Spagat', 'Beginne ruhig. Die angegebene Ausdauerzeit umfasst die Erholung zwischen den Intervallen. Danach kontrolliert in die Dehnungen gehen.'],
  do: ['Balance, Stützkraft und Überkopfdrücken', 'Handgelenke und Schultern mobilisieren. Bei den Skills vor deutlichem Technikverlust aufhören.'],
  mi: ['Grundlagenausdauer, Schulter und Hüfte', 'Locker beginnen und ein Tempo wählen, bei dem du in ganzen Sätzen sprechen kannst.'],
  sa: ['Kurze Bodenkontakte, explosive Züge und Rotation', 'Sprunggelenke und Schultern aufwärmen. Mit kleinen beidbeinigen Sprüngen und leichten Zügen beginnen. Zwischen schnellen Sätzen gut erholen.'],
  fr: ['Seitlicher Spagat, Grätschsitz und Waden', 'Mit lockeren Gewichtsverlagerungen beginnen. Tiefe nur so weit steigern, wie du sie selbst kontrollieren kannst.'],
};

export const POGO = 'Beidbeinig auf der Stelle. Knie leicht gebeugt lassen und aus den Sprunggelenken kurz nach oben federn. Leise und kurz aufsetzen, sofort wieder abheben. Ein Sprung zählt als ein Kontakt.';
const CARDIO_CUES = {
  rope: '2 Min gehen. Dann bis zu 5 Runden mit je 30 s kleinen Seilsprüngen und 60 s Gehen. Das Seil aus den Handgelenken drehen. Die übrige Zeit zügig gehen. Bei empfindlichen Waden zum Gehen wechseln.',
  walk: 'Zügig mit natürlichem Armschwung gehen. Wähle eine Strecke, die du unter ähnlichen Bedingungen wiederholen kannst.',
  bike: 'Mit wenig Widerstand beginnen und gleichmäßig treten. Wähle eine Stufe, auf der du noch in ganzen Sätzen sprechen kannst.',
  boxing: 'Ohne Zusatzgewichte locker boxen. Kleine Schritte, Knie weich, Hände zurück zur Deckung. Arme nicht ruckartig durchstrecken. Bei Bedarf Gehpausen machen.',
};
export function configureExercise(ex, settings) {
  const slot = ex.slotId;
  if (slot === 'sa-pogo') {
    ex.note = POGO;
    ex.warmup = null; // Progressive hops are included in the general warm-up.
  }
  if (slot === 'mo-jump') {
    const [mode, name] = JUMPS.find(([key]) => key === settings.jump) || JUMPS[0];
    ex.id = slot + '~' + mode;
    ex.name = name;
    ex.jumpMode = mode;
    ex.video = null; // The old link demonstrates ankle hops, not a maximal jump.
    ex.note = mode === 'broad'
      ? 'Beidbeinig hinter der Linie starten. Hüfte und Knie beugen, Arme vorschwingen und weit nach vorn springen. Beidbeinig stabil landen. Von der Linie bis zur hinteren Ferse messen. Vor jedem Sprung neu aufstellen.'
      : 'Beidbeinig starten. Mit kurzem Ausholen aus Hüfte und Knien kraftvoll nach oben springen. Leise landen, abfedern und vor jedem Sprung neu aufstellen. Sprunghöhe ist die Differenz zwischen Reichhöhe im Sprung und im Stand.';
  }
  if (ex.type === 'cardio') {
    const first = slot === 'di-cardio';
    const [mode, name] = ENDURANCE.find(([key]) => key === (first ? settings.cardio2 : settings.cardio4) && (first || key !== 'rope')) || ENDURANCE[first ? 0 : 1];
    ex.id = slot + '~' + mode;
    ex.activity = mode;
    ex.name = name;
    ex.video = null;
    delete ex.hrZonePct;
    ex.note = CARDIO_CUES[mode];
  }
  return ex;
}
