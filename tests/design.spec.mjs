import { test, expect } from '@playwright/test';

test('focused training keeps real inputs, timers and navigation reachable on narrow phones', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Hallo, Jona' })).toBeVisible();
  await page.locator('.today-photo').evaluate(img => img.decode());
  await page.screenshot({ path: `test-results/previews/design-start-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Training ansehen' }).click();
  await page.getByRole('button', { name: /^Klimmzug mit Zusatzgewicht/ }).click();
  await expect(page.locator('.bottom-nav')).toBeHidden();
  await expect(page.locator('.workout-dock')).toBeVisible();
  const reps = page.getByLabel('Satz 1 Wiederholungen', { exact: true });
  await expect(reps).toHaveValue('');
  await expect(reps).toHaveAttribute('placeholder', '–');
  await expect(page.locator('.set-target').first()).toHaveText('4–7');
  await expect(page.getByLabel('Verfügbarer Gewichtsschritt (Zusatz-kg)')).toBeHidden();
  await page.locator('.exercise-thumbnail img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await page.screenshot({ path: `test-results/previews/design-training-${info.project.name}.png` });
  await reps.fill('7');
  await expect(page.locator('.workout-dock')).toBeVisible();
  await page.getByLabel('Satz 1 Gewicht', { exact: true }).fill('5');
  await page.getByRole('button', { name: 'Satz 1 speichern', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Satz 1 wieder öffnen', exact: true })).toBeVisible();
  await expect(page.locator('.workout-dock')).toBeVisible();
  await expect(page.locator('.workout-dock').getByText('Satzpause', { exact: true })).toBeVisible();
  await expect(page.locator('.set-table-row-current').getByRole('button')).toHaveAccessibleName('Satz 2 speichern');
  await page.screenshot({ path: `test-results/previews/design-timer-${info.project.name}.png` });
  await page.getByRole('button', { name: '‹ Übersicht', exact: true }).click();
  await expect(page.locator('.bottom-nav')).toBeVisible();
  await expect(page.locator('.workout-dock')).toHaveCount(0);
  await page.getByRole('button', { name: /^Bulgarian Split Squat mit Kurzhanteln/ }).click();
  await page.setViewportSize({ width: 320, height: 680 });
  await expect(page.getByLabel('Satz 1 Wiederholungen links', { exact: true })).toBeVisible();
  const bounds = await page.locator('.set-table-row-current input').evaluateAll(inputs => inputs.map(input => ({ width: input.getBoundingClientRect().width, height: input.getBoundingClientRect().height })));
  expect(bounds.every(b => b.width >= 40 && b.height >= 44)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.exercise-thumbnail img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await page.screenshot({ path: `test-results/previews/design-320-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Pausieren', exact: true }).click();
  await expect(page.locator('.bottom-nav')).toBeVisible();
  const stored = await page.evaluate(async () => (await (await import('/src/db.js')).getActiveSession()).entries['mo-pullup'].sets);
  expect(stored).toHaveLength(1);
  expect(stored[0].reps).toBe(7);
  expect(stored[0].weightKg).toBe(5);
});

test('calendar, cycle progress and upcoming days are connected to the plan', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cycle-segments span')).toHaveCount(6);
  await expect(page.locator('.cycle-segments .lit')).toHaveCount(1);
  await page.getByRole('link', { name: 'Trainingskalender' }).click();
  await expect(page.locator('.calendar-grid')).toBeVisible();
  await page.getByRole('link', { name: 'Training', exact: true }).click();
  await page.getByRole('link', { name: /Ganzkörper B/ }).click();
  await expect(page.locator('.plan-day[open] .plan-day-title')).toHaveText('Ganzkörper B');
  expect(await page.evaluate(async () => (await import('/src/db.js')).getActiveSession())).toBeNull();
});

test('save bar uses the selected row, carries weights and controls rest', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Training ansehen' }).click();
  await page.getByRole('button', { name: /^Klimmzug mit Zusatzgewicht/ }).click();
  await page.locator('.wide-preview.has-photo img').evaluate(img => img.decode());
  const button = name => page.getByRole('button', { name, exact: true });
  const input = (i, label) => page.getByLabel(`Satz ${i} ${label}`, { exact: true });
  const save = button('Satz speichern');
  await input(1, 'Gewicht').fill('20');
  await input(1, 'Wiederholungen').fill('6');
  await save.click();
  await expect(input(2, 'Gewicht')).toHaveValue('20');
  await expect(input(2, 'Wiederholungen')).toHaveValue('');
  await expect(button('Satz 1 wieder öffnen')).toBeVisible();
  await expect(page.locator('.workout-dock [role=timer]')).toBeVisible();
  const active = page.locator('.set-table-row-current');
  await expect(active).toHaveCount(1);
  const dock = await page.locator('.workout-dock').boundingBox();
  const row = await active.boundingBox();
  expect(row.y + row.height).toBeLessThanOrEqual(dock.y);
  await page.screenshot({ path: `test-results/previews/active-set-${info.project.name}.png` });
  await button('Satzpause anhalten').click();
  const readClock = async () => {
    const [min, sec] = (await page.getByRole('timer').innerText()).split(':').map(Number);
    return 60 * min + sec;
  };
  const time = await readClock();
  await button('+30 s').click();
  expect(await readClock()).toBe(time + 30);
  await button('Satzpause fortsetzen').click();
  await button('Satzpause beenden').click();
  await expect(page.getByRole('timer')).toHaveCount(0);
  await input(2, 'Gewicht').fill('22.5');
  await input(2, 'Wiederholungen').fill('5');
  await save.click();
  await expect(input(3, 'Gewicht')).toHaveValue('22.5');
  await page.reload();
  await expect(input(3, 'Gewicht')).toHaveValue('22.5');
  await input(3, 'Wiederholungen').fill('4');
  await save.click();
  await expect(button('Nächste Übung')).toBeVisible();
  await expect(save).toHaveCount(0);
  await button('Satz 2 wieder öffnen').click();
  await expect(input(2, 'Gewicht')).toHaveValue('22.5');
  await save.click();
  await expect(button('Satz 2 wieder öffnen')).toBeVisible();
  await button('Nächste Übung').click();
  await expect(page.getByRole('heading', { name: 'Ring-Dips mit Zusatzgewicht' })).toBeVisible();
  await expect(input(1, 'Gewicht')).toHaveValue('');
  await button('Vorherige Übung').click();
  await expect(input(1, 'Gewicht')).toHaveValue('20');
});

test('each exercise and equipment variant shows one original pose from its own animation', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Training ansehen' }).click();
  const thumb = page.locator('.exercise-thumbnail[data-exercise-id="mo-splitsquat"] img');
  await expect(thumb).toHaveAttribute('src', 'assets/motion/bulgarian/3.png');
  await expect(thumb).toHaveCSS('filter', 'none');
  await expect(thumb).toHaveCSS('mix-blend-mode', 'normal');
  await page.getByRole('button', { name: /^Training beginnen/ }).click();
  await page.getByRole('button', { name: '‹ Übersicht', exact: true }).click();
  await page.getByRole('button', { name: /^Bulgarian Split Squat mit Kurzhanteln/ }).click();
  const wide = page.locator('.wide-preview img');
  await expect(wide).toHaveCount(1);
  await expect(wide).toHaveAttribute('src', 'assets/motion/bulgarian/3.png');
  await expect(wide).toHaveCSS('filter', 'none');
  await expect(wide).toHaveCSS('object-fit', 'contain');
  await wide.evaluate(img => img.decode());
  await page.screenshot({path: `test-results/previews/illustration-${info.project.name}.png`});

  // Keep a contact sheet of original frames for checking the poses and playback order.
  const count = await page.evaluate(async () => {
    const { PLAN, allExercises } = await import('/src/plan.js');
    const { buildSessionPlan, timeOptions, alternativesFor, resolveExercise } = await import('/src/training.js');
    const { renderExerciseThumbnail } = await import('/src/exerciseMedia.js');
    const { motionFor } = await import('/src/motion.js');
    const exercises = PLAN.flatMap(day => {
      const plan = buildSessionPlan(day, timeOptions(day).at(-1));
      return [...plan.exercises, ...plan.optional];
    });
    exercises.push(...allExercises().flatMap(ex => alternativesFor(ex.id).map(a => resolveExercise(ex.id, a.key))));
    const byId = new Map(exercises.map(ex => [ex.id, ex]));
    const seen = new Set();
    const sheet = document.createElement('div');
    sheet.id = 'contact-sheet';
    for (const ex of byId.values()) {
      const motion = motionFor(ex);
      const button = renderExerciseThumbnail(ex);
      if (ex.activity) {
        if (motion || !button.querySelector('svg') || !ex.note) throw new Error('Missing cardio protocol ' + ex.id);
        continue;
      }
      const images = button.querySelectorAll('img');
      const paths = motion.labels.map((_, i) => `assets/motion/${motion.directory}/${i + 1}.png`);
      const frame = paths.indexOf(images[0]?.getAttribute('src'));
      if (images.length !== 1 || frame < 0) throw new Error('Wrong illustration for ' + ex.id);
      if (seen.has(motion.directory)) continue;
      seen.add(motion.directory);
      const row = document.createElement('div');
      row.textContent = motion.directory + ' · ' + (frame + 1);
      const strip = document.createElement('div');
      for (const path of paths) {
        const image = new Image(94, 95);
        image.style.cssText = 'object-fit:contain;background:white';
        image.src = path;
        strip.append(image);
      }
      row.append(strip);
      sheet.append(row);
    }
    document.body.replaceChildren(sheet);
    await Promise.all([...sheet.querySelectorAll('img')].map(img => img.decode()));
    return byId.size;
  });
  expect(count).toBe(64);
  await page.locator('#contact-sheet').screenshot({path: `test-results/previews/poses-${info.project.name}.png`, scale: 'css'});
});

test('a stretch settles into the hold and restarts only on request', async ({page}) => {
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(async () => {
    const {openExerciseMedia} = await import('/src/exerciseMedia.js');
    const {resolveExercise} = await import('/src/training.js');
    openExerciseMedia(resolveExercise('di-hipflexor'));
  });
  const image = page.getByRole('dialog').locator('.motion-image');
  const play = page.getByRole('button', {name:'Abspielen', exact:true});
  await page.clock.runFor(4500);
  await expect(image).toHaveAttribute('src', /hip-flexor-hold\/3.png$/);
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await page.clock.runFor(6000);
  await expect(image).toHaveAttribute('src', /hip-flexor-hold\/3.png$/);
  await play.click();
  await expect(image).toHaveAttribute('src', /hip-flexor-hold\/1.png$/);
});

test('step-up keeps the box in place on the way up and back', async ({page}, info) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.evaluate(async () => {
    const {openExerciseMedia} = await import('/src/exerciseMedia.js');
    const {resolveExercise} = await import('/src/training.js');
    openExerciseMedia(resolveExercise('do-pistol', 'stepup'));
  });
  const image = page.getByRole('dialog').locator('.motion-image');
  const boxCenters = [];
  for (const frame of [1, 2, 3, 2]) {
    await expect(image).toHaveAttribute('src', 'assets/motion/stepup-db/' + frame + '.png');
    await image.evaluate(img => img.decode());
    const rect = await image.boundingBox();
    boxCenters.push(rect.x + rect.width * [245, 221, 195][frame - 1] / 372);
    await page.locator('.stepup-stage').screenshot({path: `test-results/previews/stepup-${frame}-${info.project.name}.png`});
    await page.getByRole('button', {name:'Nächste Phase'}).click();
  }
  expect(Math.max(...boxCenters) - Math.min(...boxCenters)).toBeLessThan(2);
});
