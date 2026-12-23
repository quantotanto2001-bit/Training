// What should change next? Keep cues independent of loads and saved plan versions.
const GUIDES = {
  'mo-pullup': 'Aus demselben ruhigen Hang bis zur gleichen Höhe ziehen. Oben im Zielbereich zuerst wenig Zusatzgewicht am Gürtel ergänzen.',
  'mo-dip': 'Ringabstand und kontrollierte Tiefe beibehalten. Erst bei sicherem Stütz am oberen Wiederholungsziel Zusatzgewicht ergänzen.',
  'mo-splitsquat': 'Gleiche Schrittlänge und Tiefe auf beiden Seiten. Erst wenn beide Beine das Ziel erreichen, je Hantel steigern.',
  'mo-gobletsquat': 'Tiefe und aufliegende Füße beibehalten. Am oberen Ziel die einzelne Hantel schwerer wählen. Wenn der Griff begrenzt, dies im Aufbau vermerken.',
  'mo-rdl': 'Den Umkehrpunkt am Schienbein merken. Bei gleichem Hüftknick und stabiler Rückenposition die Last erhöhen.',
  'mo-nordic': 'Die Stelle merken, ab der du dich mit den Händen abfängst. Erst bei gleicher Kontrolle weiter absenken oder weniger Bandhilfe nutzen. Eine neue Hilfe als anderen Aufbau erfassen.',
  'mo-calf': 'Mit gleicher Stufenhöhe unten kurz pausieren und jedes Mal gleich hoch kommen. Erst dann Zusatzlast erhöhen.',
  'mo-extrot': 'Oberarm ruhig halten. Erst den vollen kontrollierten Winkel wiederholen, dann den kleinsten Kabelschritt testen.',
  'do-pistol': 'Bei gleichbleibender Tiefe die Handhilfe reduzieren. Erst ohne Ausweichen die Schwierigkeit erhöhen.',
  'do-bench': 'Gleiche Bankneigung und Tiefe nutzen. Wenn alle Sätze sauber gelingen, am oberen Wiederholungsziel die Last erhöhen.',
  'do-ohp': 'Ohne Schwung oder stärkeres Hohlkreuz bis zur gleichen Höhe drücken. Erst danach je Hantel steigern.',
  'do-ringrow': 'Fußposition markieren und die Brust bis zur gleichen Höhe ziehen. Oben im Zielbereich die Ringe etwas tiefer stellen. Neue Ringhöhe als eigenen Aufbau speichern.',
  'do-hipthrust': 'Oben die Hüfte vollständig strecken und kurz halten. Bei gleicher Endposition zuerst Wiederholungen, dann Gesamtlast erhöhen.',
  'do-revnordic': 'Mit gestreckter Hüfte schrittweise weiter zurücklehnen. Den aktuellen Winkel erst sicher beherrschen, bevor du die Hilfe verringerst.',
  'do-scappullup': 'Mit gestreckten Armen oben kurz halten. Erst kontrollierte Wiederholungen ergänzen, dann die Pause bei gleicher Höhe verlängern.',
  'do-lsit': 'Saubere Sekunden pro Satz sammeln. Nach stabilen Haltezeiten am oberen Ziel vom Tuck über ein gestrecktes Bein zum L-Sit wechseln. Die Variante unter Aufbau festhalten.',
  'do-handstand': 'Die beste saubere Haltezeit und die gelungenen Versuche eintragen. An der Wand erst die Linie halten, dann kurz die Füße lösen. Wand und freien Stand getrennt vergleichen.',
  'sa-revlunge': 'Gleichen Rückschritt und gleiche Tiefe auf beiden Seiten nutzen. Zuerst die schwächere Seite verbessern, dann je Hantel steigern.',
  'sa-ringpushup': 'Ringhöhe und Fußposition markieren. Nach sauberen Sätzen am oberen Ziel die Ringe etwas absenken oder die Füße erhöhen. Den neuen Winkel als Aufbau speichern.',
  'sa-cablerow': 'Gleicher Griff, gleicher Sitzabstand, kein Zurücklehnen. Bei vollständigem Zug das Gewicht am Kabel schrittweise erhöhen.',
  'sa-leraise': 'Ohne Schwung die gleiche Höhe erreichen und das Becken einrollen. Vom Knieheben zu zunehmend gestreckten Beinen wechseln. Die Variante im Aufbau festhalten.',
  'sa-tibialis': 'Fersen am Boden lassen. Wenn alle Sätze sauber gelingen, die Füße etwas weiter von der Wand entfernen und den Abstand notieren.',
  'sa-pogo': 'Mit 10 leisen Kontakten je Satz starten. Wenn alle gleich kurz und federnd bleiben, 1–2 Kontakte je Satz ergänzen, bis 20 erreicht sind. Bei schwerer Landung aufhören.',
  'sa-rotpower': 'Gleiche Station, gleiche Drehstrecke und zügige Rotation auf beiden Seiten. Erst dann den kleinsten Lastschritt testen. Griff festhalten und kontrolliert zurückführen.',
  'sa-explosivepullup': 'Gleiche Ausgangsposition, ohne Beinschwung. Die erreichte Höhe an Kinn oder Brust merken. Nur gleich schnelle Züge ergänzen. Bei Höhenverlust stoppen.',
  'sa-finisher': 'Gleiche Übungen, Arbeitszeit und Pausen verwenden. Erst die vorgegebenen Runden gleichmäßig schaffen, dann saubere Wiederholungen pro Runde notieren.',
  'di-atg': 'Bei aufliegender Ferse etwas mehr Weg zulassen. Erst danach die Stütze reduzieren. Die Belastung bleibt leicht.',
  'di-rdl-light': 'Bei gleichem Kniewinkel die erreichte Stelle am Schienbein vergleichen. Nur mit stabiler Hüfte etwas mehr Bewegungsweg nutzen.',
  'di-aslr': 'Bei ruhigem Becken das gestreckte Bein aus eigener Kraft etwas höher heben. Oben kurz halten.',
  'di-hipflexor': 'Das Becken ruhig und das Gesäß angespannt halten. Erst die Zeit verlängern, dann den hinteren Fuß etwas weiter zurücksetzen.',
  'di-frontsplit': 'Je Seite den Abstand vom Becken zum Boden bei gleicher Hüftausrichtung messen. Bei entspannter Kontrolle etwas weniger Stütze nutzen. Tiefe nie erzwingen.',
  'do-straddlegm': 'Bei gleicher Grätschbreite aus der Hüfte weiter nach vorn neigen. Erst den Weg, später gegebenenfalls die leichte Last ändern.',
  'do-pikelift': 'Bei gleicher Handposition beide Fersen höher vom Boden lösen und oben kurz halten.',
  'do-pancake': 'Bei gleicher Grätschbreite den Abstand der Brust zum Boden messen. Nur so weit nach vorn neigen, wie sich das Becken mitbewegt.',
  'do-wallshoulder': 'Die Hände bei ruhigen Rippen weiter von der Wand abheben. Ohne Hohlkreuz oben kurz halten.',
  'do-latstretch': 'Griffhöhe gleich lassen und ruhig atmen. Erst die Position beherrschen, dann bei stabilen Rippen mehr Schulterbewegung zulassen.',
  'mi-shouldercars': 'Den Kreis allmählich vergrößern. Rippen und Becken bleiben ruhig. Die Bewegung in beide Richtungen kontrollieren.',
  'mi-9090': 'Erst mit weniger Handstütze die Seite wechseln, dann den hinteren Fuß höher abheben. Das Becken bleibt ruhig.',
  'mi-cossack': 'Flüssig von Seite zu Seite wechseln. Die Tiefe nur bei stabiler Ferse vergrößern.',
  'mi-squatpry': 'Bei gleicher Fußstellung mit weniger Stütze entspannt unten bleiben. Beide Fersen behalten Bodenkontakt.',
  'mi-thoracic': 'Bei festem Becken die Brustwirbelsäule etwas weiter drehen. Beide Seiten mit gleicher Handposition vergleichen.',
  'mi-catcow': 'Die Wirbelsäule abschnittsweise bewegen. Weniger Ausweichbewegung und gleichmäßige Kontrolle sind hier das Ziel.',
  'mi-wrist': 'Bei gleichbleibender Handposition das Gewicht etwas weiter vorverlagern. Die Handballen am Boden lassen.',
  'mi-hang': 'Gleiche Handtuchdicke nutzen. Erst die Haltezeit ausbauen, danach die Schulterblätter mit gestreckten Armen kontrolliert bewegen.',
  'fr-cossack': 'Gleiche Standbreite nutzen. Erst auf beiden Seiten kontrolliert tiefer kommen. Erst bei gleicher Tiefe und sicherer Rückkehr die Zusatzlast erhöhen.',
  'fr-laterallunge': 'Schrittlänge markieren. Bei gleicher Tiefe auf beiden Seiten mit weniger Hilfe aufrichten, dann die Last vorsichtig steigern.',
  'fr-horsestance': 'Bei gleicher Standbreite und Höhe länger halten. Erst anschließend kontrolliert etwas tiefer gehen.',
  'fr-adductor': 'Das Bein ohne Schwung anheben. Erst die Höhe bei ruhigem Becken verbessern, dann oben kurz halten.',
  'fr-frog': 'Bei gleicher Kniebreite entspannt halten. Knie nur schrittweise weiter öffnen und nie in den Schmerz drücken.',
  'fr-middlesplit': 'Beckenhöhe bei gleicher Fußausrichtung und Stütze messen. Nur bei kontrollierter Rückkehr den Abstand zum Boden verkleinern.',
};
const VARIANTS = {
  stepup: 'Dieselbe Stufenhöhe verwenden. Ohne Abstoß vom unteren Fuß aufsteigen und kontrolliert absenken. Am oberen Ziel auf beiden Seiten je Hantel steigern.',
  bulgarian: GUIDES['mo-splitsquat'], 'split-squat': GUIDES['mo-splitsquat'],
  'ring-row': GUIDES['do-ringrow'], 'cable-row': GUIDES['sa-cablerow'],
  'ring-pushup': GUIDES['sa-ringpushup'], 'bench-db': GUIDES['do-bench'],
  'bench-guided': GUIDES['do-bench'], 'rdl-guided': GUIDES['mo-rdl'],
};
export function guideFor(ex) {
  if (ex.jumpMode) return 'Den besten stabil gelandeten Versuch je Satz in cm eintragen. Gleiche Messmethode und gleiche Anzahl Versuche verwenden. Bei deutlichem Leistungsabfall aufhören.';
  if (ex.activity === 'rope') return 'Zuerst den Rhythmus finden. Nach gut vertragenen Einheiten eine weitere Runde im gleichen Takt ergänzen. Bei längeren Sprungphasen die Intervalllänge anpassen. Nur eine Größe auf einmal ändern.';
  if (ex.activity === 'boxing') return 'Bei ruhiger Atmung flüssigere Kombinationen und weniger Pausen schaffen. Die Dauer bei ähnlicher Anstrengung vergleichen.';
  if (ex.activity) return 'Bei gleicher Strecke und ähnlich leichter Anstrengung die benötigte Zeit vergleichen. Alternativ in derselben Zeit etwas weiter kommen.';
  const [slot, variant] = ex.id.split('~');
  return VARIANTS[variant] || GUIDES[slot === 'do-nordic' ? 'mo-nordic' : slot] || '';
}
export function measuresFor(ex) {
  if (ex.jumpMode) return [['jumpCm', ex.jumpMode === 'broad' ? 'Weite' : 'Höhe']];
  if (ex.id === 'di-frontsplit') return [['gapLeftCm', 'Abstand links'], ['gapRightCm', 'Abstand rechts']];
  if (['fr-middlesplit','do-pancake'].includes(ex.id)) return [['gapCm', 'Abstand']];
  return [];
}
export function metricError(ex, values) {
  for (const [k] of measuresFor(ex)) {
    if (values[k] != null && (!Number.isFinite(values[k]) || values[k] < 0 || (k === 'jumpCm' && values[k] === 0))) return 'Abstände ab 0 cm und Sprünge über 0 cm eintragen oder das Feld frei lassen.';
  }
  if (ex.activity === 'rope') {
    if (!Number.isInteger(values.rounds) || values.rounds < 0 || !Number.isInteger(values.intervalSec) || values.intervalSec < 1) return 'Ganze Runden und positive Sekunden je Sprungphase eintragen.';
    if (values.rounds * values.intervalSec > values.durationSec) return 'Die reine Sprungzeit ist länger als der gesamte Ausdauerblock.';
  }
  return null;
}
