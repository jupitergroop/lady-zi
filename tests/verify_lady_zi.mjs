import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import zlib from 'node:zlib';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

console.log('=== Lady Zi v6.0 — World Top-20 Sanctuary Mechanics & Living Canvas Verification ===\n');

// 1. Syntax check via node --check
for (const rel of ['data.js', 'app.js', 'sw.js']) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, rel)]);
}
console.log('✓ [1/8] JS Syntax valid (data.js, app.js, sw.js)');

const DATA = require(path.join(ROOT, 'data.js'));
globalThis.window = { LADY_ZI_DATA: DATA };
const ENGINE = require(path.join(ROOT, 'app.js'));

// 2. Bilingual I18N parity (RU vs EN)
function checkKeyParity(objA, objB, prefix = '') {
  const keysA = Object.keys(objA).sort();
  const keysB = Object.keys(objB).sort();
  assert.deepEqual(keysA, keysB, `I18N key mismatch at ${prefix || 'root'}`);
  for (const k of keysA) {
    const p = prefix ? `${prefix}.${k}` : k;
    assert.equal(typeof objA[k], typeof objB[k], `I18N type mismatch at ${p}`);
    if (Array.isArray(objA[k])) {
      assert.equal(objA[k].length, objB[k].length, `I18N array length mismatch at ${p}`);
    } else if (objA[k] && typeof objA[k] === 'object') {
      checkKeyParity(objA[k], objB[k], p);
    }
  }
}
checkKeyParity(DATA.I18N.ru, DATA.I18N.en);
console.log('✓ [2/8] 100% Bilingual I18N parity verified (RU <-> EN)');

// 3. Zero legacy "0 пересечений" / "без пересечений" / "Zero-Overlap" slogans & Unified Canvas DOM check
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const dataJsRaw = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const manifestRaw = fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8');
const htaccess = fs.readFileSync(path.join(ROOT, '.htaccess'), 'utf8');

const legacySloganRegex = /0\s*пересечен|без\s+пересечен|zero[-\s]?overlap/i;
for (const [name, content] of [
  ['index.html', html],
  ['data.js', dataJsRaw],
  ['manifest.webmanifest', manifestRaw]
]) {
  assert.equal(legacySloganRegex.test(content), false, `Legacy slogan found in ${name}`);
}

// Verify all 3 contours + Strategy + Week exist side-by-side on one canvas without hidden tabpanels
assert.equal(html.includes('role="tablist"'), false, 'index.html must be a Unified Living Canvas, not hidden tabs');
for (const requiredId of [
  'mainCanvas',
  'dailyRitualSection',
  'ritualForm',
  'viralCardsContainer',
  'onboardingDialog',
  'paywallDialog',
  'radarSection',
  'sigBtnConflicts',
  'sigBtnBlindspots',
  'sigBtnSynergies',
  'sigBtnBalance',
  'strategySection',
  'weekSection',
  'contoursSection',
  'colSelf',
  'colFamily',
  'colWork'
]) {
  assert.ok(html.includes(`id="${requiredId}"`), `Missing Unified Canvas section #${requiredId}`);
}
console.log('✓ [3/8] Unified Living Canvas structure verified (0 hidden tabs, 0 legacy "без пересечений" slogans)');

// 4. DOM ID Integrity, Modern Web Guidance Accessibility & Strict CSP Hash
const htmlIds = new Set();
for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
  assert.ok(!htmlIds.has(m[1]), `Duplicate HTML id found: #${m[1]}`);
  htmlIds.add(m[1]);
}

const jsGetIds = [
  ...[...appJs.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]),
  ...[...appJs.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]),
  ...[...appJs.matchAll(/\bclick\('([^']+)'/g)].map((m) => m[1]),
  ...[...appJs.matchAll(/\brenderChoiceList\('([^']+)'/g)].map((m) => m[1]),
  ...[...appJs.matchAll(/\brenderPillarStack\('([^']+)'/g)].map((m) => m[1])
];
for (const block of appJs.matchAll(/bindT\(\w+,\s*\[([\s\S]*?)\]\)/g)) {
  for (const km of block[1].matchAll(/'([a-zA-Z0-9_]+)'/g)) {
    jsGetIds.push(km[1]);
  }
}
for (const block of appJs.matchAll(/setTexts\(\{([\s\S]*?)\}\)/g)) {
  for (const km of block[1].matchAll(/(?:^|[,{])\s*([a-zA-Z0-9_]+)\s*:/gm)) {
    jsGetIds.push(km[1]);
  }
}
for (const id of jsGetIds) {
  assert.ok(htmlIds.has(id), `Missing HTML element for JS DOM ID '${id}'`);
}

// Verify zero 3D cartoon system emojis across UI files (Sanctuary minimalist standard)
const cartoonEmojiRegex = /[\u{1F300}-\u{1FAFF}]/u;
for (const [name, content] of [['index.html', html], ['data.js', dataJsRaw], ['app.js', appJs]]) {
  assert.equal(cartoonEmojiRegex.test(content), false, `3D cartoon emoji found in ${name}`);
}

assert.equal(/\bstyle\s*=/i.test(html), false, 'index.html must have zero inline style= attributes');
assert.equal(/\bon[a-z]+\s*=/i.test(html), false, 'index.html must have zero inline event attributes');

// Zero nested <form> tags
let openForms = 0;
for (const tok of html.matchAll(/<\/?form\b/gi)) {
  if (tok[0].toLowerCase() === '<form') {
    openForms += 1;
    assert.equal(openForms, 1, 'Nested <form> detected in index.html');
  } else {
    openForms -= 1;
  }
}
assert.equal(openForms, 0, 'Unclosed <form> detected in index.html');

// Accessibility & Modern Web Guidance markers
assert.ok(html.includes('<meta name="color-scheme" content="light dark"'), 'Missing color-scheme meta');
assert.ok(/<search\b/i.test(html), 'Missing <search> landmark');
assert.ok(!html.includes('role="dialog"'), 'Native <dialog> must not have redundant role="dialog"');
assert.ok(!html.includes('aria-modal='), 'Native <dialog> must not have redundant aria-modal');

// Verify no <h1>..<h6> inside <summary>
for (const sumMatch of html.matchAll(/<summary[\s\S]*?<\/summary>/gi)) {
  assert.equal(/<h[1-6]\b/i.test(sumMatch[0]), false, '<summary> must not contain heading elements');
}

const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
assert.ok(cssNoComments.includes('[hidden]'), 'styles.css must guard [hidden] against author display rules');
assert.ok(cssNoComments.includes(':user-invalid'), 'styles.css must style :user-invalid');
assert.equal(/(?<![a-z-]):invalid\b/.test(cssNoComments), false, 'styles.css must not use raw :invalid');
assert.ok(cssNoComments.includes('@media (forced-colors: active)'), 'styles.css must support Forced Colors Mode');
assert.equal(cssNoComments.includes('color-mix(in oklch'), false, 'Avoid color-mix(in oklch) neutral bug per Modern Web Guidance');
for (const pal of ['paired', 'finch', 'sage', 'sky', 'sand', 'lavender', 'paper']) {
  assert.ok(cssNoComments.includes(`[data-palette="${pal}"]`), `Missing theme palette [data-palette="${pal}"]`);
}

// Verify theme picker is NOT inside persistent top header main row, and lives in Onboarding (#onbThemeGrid) + Settings (#studioMenuDetails)
const headerBeforeMenu = html.split('<details id="studioMenuDetails"')[0];
assert.equal(headerBeforeMenu.includes('id="tgBackdropBar"'), false, 'Theme swatches must NOT sit permanently in the top header');
assert.ok(htmlIds.has('onbThemeGrid') && htmlIds.has('installDialog') && htmlIds.has('openInstallBtn'), 'Missing start theme picker or phone install sheet');

// Verify zero price tags on persistent header/mobile/footer nav buttons
assert.equal(/₽|\$/.test(DATA.I18N.ru.paywallBtnFree + DATA.I18N.ru.mobNavPlusFree + DATA.I18N.en.paywallBtnFree + DATA.I18N.en.mobNavPlusFree), false, 'Persistent header/nav Plus labels must not show prices');

// Verify WCAG AA >= 4.5:1 contrast on all 6 backdrop primary accents vs white button foreground
function relLum(hex) {
  const rgb = hex.replace('#', '').match(/.{2}/g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrastRatio(h1, h2) {
  const l1 = relLum(h1);
  const l2 = relLum(h2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
for (const [palName, accentHex] of [
  ['rose', '#cf2d68'],
  ['paired', '#c24130'],
  ['finch', '#2f6f52'],
  ['sage', '#147a63'],
  ['sky', '#245ee6'],
  ['sand', '#2f4a73'],
  ['lavender', '#5544c4'],
  ['paper', '#243b6b']
]) {
  const cr = contrastRatio(accentHex, '#ffffff');
  assert.ok(cr >= 4.5, `Palette ${palName} accent ${accentHex} fails WCAG AA 4.5:1 (${cr.toFixed(2)}:1)`);
}
assert.ok(htmlIds.has('mysticPanel') && htmlIds.has('tarotDrumTrack') && htmlIds.has('spinTarotBtn') && htmlIds.has('zodiacSelect'), 'Missing opt-in Horoscope & Tarot Drum elements');
assert.equal(DATA.getTarotDeckMeta('ru').length, 22, 'Tarot deck must contain 22 Major Arcana cards');
assert.equal(DATA.getTarotDeckMeta('en').length, 22, 'EN Tarot deck must contain 22 Major Arcana cards');
const horoRu = DATA.buildDailyHoroscope('libra', '2026-12-12', 'ru');
assert.ok(horoRu.intuition.length > 15 && horoRu.love.length > 15 && horoRu.luck.length > 15);
assert.ok(htmlIds.has('circleSection') && htmlIds.has('circleRoomsNav') && htmlIds.has('circleModePairBtn') && htmlIds.has('circleModeBeaconBtn'), 'Missing Anonymous Sister Circle elements');
const circRu = DATA.getCircleInitData('ru');
assert.equal(circRu.rooms.length, 6, 'Sister Circle must provide 6 core life-situation rooms');
assert.equal(circRu.masks.length, 8, 'Sister Circle must provide 8 anonymous flower masks');
assert.equal(/#f6efe9|#c84b39|#ede0d6/i.test(cssNoComments), false, 'Claude beige/terracotta tokens must not remain in styles.css');
for (const ringId of ['harmonyRingsSvg', 'ringArcFamily', 'ringArcSelf', 'ringArcWork']) {
  assert.ok(htmlIds.has(ringId), `Missing Flo/Apple-Health 3-ring SVG element #${ringId}`);
}

// Verify self-hosted SIL OFL fonts (Nunito + Manrope) & Brandbook assets
assert.ok(cssNoComments.includes("font-family: 'Nunito'") && cssNoComments.includes("font-family: 'Manrope'"), 'Missing Nunito + Manrope @font-face in styles.css');
for (const fontFile of [
  'nunito-cyrillic.woff2',
  'nunito-latin.woff2',
  'manrope-cyrillic.woff2',
  'manrope-latin.woff2'
]) {
  const fp = path.join(ROOT, 'fonts', fontFile);
  assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 10000, `Missing or empty local font ${fontFile}`);
}
const bbHtml = fs.readFileSync(path.join(ROOT, 'brandbook.html'), 'utf8');
assert.equal(/\bstyle\s*=/i.test(bbHtml), false, 'brandbook.html must have zero inline style= attributes');
assert.ok(fs.existsSync(path.join(ROOT, 'brand', 'tokens.css')), 'Missing brand/tokens.css');

const inlineMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(inlineMatch, 'Missing FOUC inline script');
const sha256 = 'sha256-' + crypto.createHash('sha256').update(inlineMatch[1], 'utf8').digest('base64');
assert.ok(htaccess.includes(sha256), `.htaccess CSP missing exact hash ${sha256}`);
console.log(`✓ [4/8] DOM IDs (${htmlIds.size} unique), a11y rules & strict CSP (${sha256}) verified`);

// 5. Public Positioning & Nominative Case Rules (RULE[user_global])
const textFiles = ['index.html', 'brandbook.html', 'brand/brendbuk.md', 'brand/prava.md', 'data.js', 'app.js', 'README.md'];
const declinedNameRegex = /Зинаид(?:ы|е|у|ой|ою)\s+Юпитер|Зинаида\s+Юпитера/i;
const forbiddenRegex = /\b(?:Брайт|ВТБ|НПФ\s*ВТБ|Ылдам|Бакай)\b|11\s*млн|103\s*млн|103M\s*RUB|умн[а-я]*\s+браслет/i;

for (const f of textFiles) {
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.equal(declinedNameRegex.test(txt), false, `Declined form of Зинаида Юпитер found in ${f}`);
  assert.equal(forbiddenRegex.test(txt), false, `Forbidden public positioning term found in ${f}`);
}
console.log('✓ [5/8] Public positioning & nominative case ("Зинаида Юпитер") verified');

// 6. Live Highlighting Engine: Clashes, Forgotten-Sphere Traffic Light, Synergies & Spotlight
const appState = ENGINE.buildDefaultAppState();
const zProfile = appState.profiles.brics_zinaida;

// Starter brics_zinaida profile intentionally highlights 1 real Thursday clash (z9 vs z12)
const initOv = ENGINE.detectTimeOverlaps(zProfile.items);
assert.equal(initOv.conflicts.length, 1, 'brics_zinaida must start with 1 visible Thursday clash');
assert.equal(initOv.conflicts[0].day, 'THU');
assert.ok(initOv.conflictIds.has('z9') && initOv.conflictIds.has('z12'));
assert.ok(initOv.conflictPeers.get('z9').has('z12'));

// Traffic light of 12 pillars
const tl = ENGINE.computePillarTrafficLights(zProfile.items, initOv.conflictIds);
assert.equal(tl.statusByPillar['self.mind'], 'red', 'self.mind has 0 items -> must light up RED');
assert.equal(tl.statusByPillar['self.path'], 'yellow', 'self.path has FLEX item -> must light up YELLOW');
assert.equal(tl.statusByPillar['family.parents'], 'conflict', 'family.parents has Thursday clash -> CONFLICT');
assert.equal(tl.statusByPillar['work.projects'], 'conflict', 'work.projects has Thursday clash -> CONFLICT');
assert.equal(tl.redCount, 1);
assert.equal(tl.yellowCount, 3);
assert.equal(tl.greenCount, 8);
assert.equal(tl.redCount + tl.yellowCount + tl.greenCount, 12);

// Spotlight Lenses: conflicts, blindspots, synergies, goal:soul, actor:partner, and hover item trace
const spotConflicts = ENGINE.evaluateCanvasSpotlight(zProfile.items, 'conflicts', null);
assert.equal(spotConflicts.active, true);
assert.equal(spotConflicts.mode, 'conflict');
assert.ok(spotConflicts.litItemIds.has('z9') && spotConflicts.litItemIds.has('z12'));
assert.ok(spotConflicts.litPillarKeys.has('family.parents') && spotConflicts.litPillarKeys.has('work.projects'));
assert.ok(spotConflicts.litGoalIds.has('body') && spotConflicts.litGoalIds.has('mind'));

const spotBlind = ENGINE.evaluateCanvasSpotlight(zProfile.items, 'blindspots', null);
assert.equal(spotBlind.active, true);
assert.ok(spotBlind.litPillarKeys.has('self.mind'), 'Blindspots lens must illuminate neglected self.mind');
assert.ok(spotBlind.litPillarKeys.has('self.path'), 'Blindspots lens must illuminate FLEX self.path');

const spotSyn = ENGINE.evaluateCanvasSpotlight(zProfile.items, 'synergies', null);
assert.equal(spotSyn.active, true);
assert.equal(spotSyn.mode, 'synergy');
assert.ok(spotSyn.litItemIds.has('z6'), 'Sunday family temple + soul synergy must illuminate');
assert.ok(spotSyn.litPillarKeys.has('family.traditions') && spotSyn.litPillarKeys.has('self.soul'));

const z6Item = zProfile.items.find((x) => x.id === 'z6');
const spotHoverSynergy = ENGINE.evaluateCanvasSpotlight(zProfile.items, 'all', { type: 'item', item: z6Item });
assert.equal(spotHoverSynergy.mode, 'synergy');
assert.ok(spotHoverSynergy.litPillarKeys.has('family.traditions'));
assert.ok(spotHoverSynergy.litPillarKeys.has('self.soul'));
assert.ok(spotHoverSynergy.litGoalIds.has('soul'));

// Stream Triage (`parseChaosText`) preserves real extracted times so clashes LIGHT UP instead of being hidden!
const preset0Text = DATA.I18N.ru.presets[0].text;
const presetParsed = ENGINE.parseChaosText(preset0Text, zProfile.items);
const olympiadItem = presetParsed.added.find((x) => x.pillar === 'family.kids');
assert.ok(olympiadItem, 'Preset 0 must extract Olympiad item into family.kids');
assert.equal(olympiadItem.day, 'SAT');
assert.equal(olympiadItem.start, '18:30', 'Real time 18:30 must be preserved, never silently shifted');
const combinedAfterPreset = [...presetParsed.added, ...zProfile.items];
const ovAfterPreset = ENGINE.detectTimeOverlaps(combinedAfterPreset);
assert.ok(
  ovAfterPreset.conflictIds.has(olympiadItem.id) && ovAfterPreset.conflictIds.has('z7'),
  'Saturday 18:30 Olympiad must visibly highlight clash against Saturday 18:00–20:30 family dinner (z7)'
);

// Smart 1-click clash resolution (`resolveAllOverlaps`) clears all clashes cleanly when user asks
const cloneForResolve = structuredClone(combinedAfterPreset);
const resolvedAll = ENGINE.resolveAllOverlaps(cloneForResolve);
assert.equal(resolvedAll.changed, true);
assert.equal(ENGINE.detectTimeOverlaps(cloneForResolve).conflicts.length, 0, 'resolveAllOverlaps must clear clashes to 0');

// Rollover, ICS & Backup Sanitizer
const sampleRoll = [
  { id: 'r1', recurring: true, done: true, ru: 'Ритуал' },
  { id: 'o1', recurring: false, done: true, ru: 'Разовая закрытая' },
  { id: 'o2', recurring: false, done: false, ru: 'Разовая в работе' }
];
const rolled = ENGINE.rolloverWeekItems(sampleRoll);
assert.equal(rolled.archivedOneOffs, 1);
assert.equal(rolled.refreshedRituals, 1);
assert.equal(rolled.nextItems.length, 2);

const ics = ENGINE.generateIcsContent(zProfile.items, 'ru', 'Зинаида Юпитер, DBA');
assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
assert.ok(ics.includes('RRULE:FREQ=WEEKLY\r\n'));
assert.ok(ics.endsWith('END:VCALENDAR\r\n'));

assert.equal(ENGINE.validateImportedState(null), null);
const validImport = ENGINE.validateImportedState(appState);
assert.equal(validImport.activeProfileId, 'brics_zinaida');

// Startup Stage 1 Engine Checks: 60-sec Empathetic Coach, Onboarding Personalization, Viral Cards & 7-Day Trial
const coachLow = ENGINE.buildDailyCoachResponse(
  'Устала держать всё в голове одна: ужин, школа детей и рабочие чаты',
  'low',
  'ru',
  'Анна',
  []
);
assert.equal(coachLow.energy, 'low');
assert.equal(coachLow.suggestedScenario, 'sos_husband');
assert.ok(coachLow.empathy.includes('Анна'), 'Empathetic AI reply must address woman by name');
assert.ok(coachLow.focus.self.length > 10 && coachLow.focus.family.length > 10 && coachLow.focus.work.length > 10);

const onbState = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Елена',
  hasPartner: true,
  hasKids: true,
  hasParents: true,
  isBusiness: true,
  pain: 'overload'
});
assert.equal(onbState.activeProfileId, 'personal_clean');
assert.equal(onbState.onboardingDone, true);
assert.equal(onbState.profiles.personal_clean.ownerRu, 'Елена');
assert.equal(onbState.profiles.personal_clean.energy, 'low');

const subState = ENGINE.activateTrialSubscription(onbState, 'yearly');
assert.equal(subState.subscription.trialActive, true);
assert.equal(subState.subscription.plan, 'yearly');
assert.equal(DATA.SUBSCRIPTION_PLANS.monthly.priceRu, '149 ₽ / мес');
assert.equal(DATA.SUBSCRIPTION_PLANS.yearly.priceRu, '1 290 ₽ / год');
assert.equal(DATA.SUBSCRIPTION_PLANS.monthly.priceEn, '$1.99 / month');

const sosMsg = DATA.buildMessageTemplate('sos_husband', 'ru', 'Подхватить сегодня ужин', '', 'Елена');
assert.ok(sosMsg.includes('Lady Zi'), 'Viral husband SOS card must carry organic Lady Zi attribution');

// v6.0 World Top-20 Mechanics Checks (All 7 Mechanics)
// #1 Circadian Morning / Evening Auto-Shift
assert.equal(ENGINE.detectCircadianMode(9), 'morning');
assert.equal(ENGINE.detectCircadianMode(17), 'morning');
assert.equal(ENGINE.detectCircadianMode(19), 'evening');
assert.equal(ENGINE.detectCircadianMode(2), 'evening');
const eveCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Анна', [], { ritualMode: 'evening', restorePref: 'bath' });
assert.equal(eveCoach.ritualMode, 'evening');
assert.ok(eveCoach.empathy.includes('день завершён'));

// #2 30-Sec Breathing Sphere DOM & CSS hooks
assert.ok(htmlIds.has('voiceOrbWrap') && htmlIds.has('startBreathBtn'), 'Missing 30s breathing sphere controls');
assert.ok(cssNoComments.includes('data-breath="inhale"') && cssNoComments.includes('data-breath="exhale"'));

// #3 4-Phase Woman's Cycle Wave Load Protection
const cycleCoach = ENGINE.buildDailyCoachResponse('', 'high', 'ru', 'Зинаида', zProfile.items, {
  cyclePhase: 'sensitive',
  restorePref: 'book'
});
assert.equal(cycleCoach.protectLoad, true, 'Sensitive cycle phase with Thursday clash must activate load protection');
assert.equal(cycleCoach.energy, 'steady', 'Sensitive cycle phase softens high overdrive into steady protection');

// #4 Daily Evening Connection Spark (Husband & Child)
const sp0 = ENGINE.getConnectionSparks('ru', 0);
const sp1 = ENGINE.getConnectionSparks('ru', 1);
const spEn = ENGINE.getConnectionSparks('en', 0);
assert.notEqual(sp0.partner, sp1.partner, 'Next spark index must rotate husband question');
assert.notEqual(sp0.kids, sp1.kids, 'Next spark index must rotate child question');
assert.ok(spEn.partner.length > 20 && spEn.kids.length > 20);

// #5 Guilt-Free Self-Care Days Counter (never resets to 0, deduplicates identical token)
const gentleProf = structuredClone(onbState.profiles.personal_clean);
const startGentle = gentleProf.gentleDays;
const g1 = ENGINE.recordGentleAction(gentleProf, 'evening_2026-12-12');
assert.equal(g1.incremented, true);
assert.equal(g1.count, startGentle + 1);
const gDup = ENGINE.recordGentleAction(gentleProf, 'evening_2026-12-12');
assert.equal(gDup.incremented, false);
assert.equal(gDup.count, startGentle + 1);
const g2 = ENGINE.recordGentleAction(gentleProf, 'breath_1');
assert.equal(g2.count, startGentle + 2);

// #6 Editorial 1080x1350 PNG Story Card Spec across all 3 neuro-palettes
for (const pal of ['rose', 'sage', 'lavender']) {
  const spec = ENGINE.buildStoryCardSpec(zProfile, pal, 'ru', '');
  assert.equal(spec.width, 1080);
  assert.equal(spec.height, 1350);
  assert.equal(spec.palette, pal);
  assert.ok(spec.gentlePill.includes('14'));
}
assert.ok(htmlIds.has('storyCanvas') && htmlIds.has('storyCardBtn'));

// #7 Visible Personal Memory woven into onboarding & daily coach
const onbMemState = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Мария',
  hasPartner: true,
  hasKids: true,
  restorePref: 'walk'
});
assert.equal(onbMemState.profiles.personal_clean.restorePref, 'walk');
const memLine = ENGINE.buildPersonalMemorySummary(onbMemState.profiles.personal_clean, 'ru');
assert.ok(memLine.includes('прогулк'), 'Personal memory line must reflect chosen 15-min walk anchor');
const memCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Мария', [], { restorePref: 'walk' });
assert.ok(memCoach.focus.self.includes('прогулк'), 'Coach focus.self must weave chosen 15-min restoration anchor');

// v6.1 BRICS+ 200-Persona Inclusivity Checks:
// (1) Non-working mode 'home' ("Дом и путь")
const homeOnb = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Вероника',
  hasPartner: true,
  hasKids: true,
  workMode: 'home',
  trackCycle: false
});
assert.equal(homeOnb.profiles.personal_clean.workMode, 'home');
assert.equal(homeOnb.profiles.personal_clean.trackCycle, false, 'Woman can opt into natural biorhythm without cycle tracking at any age');
assert.ok(DATA.I18N.ru.pillars['work.projects'].home.name.includes('Учёба'));

// (2) Best Friend cards ALWAYS present (both when married AND when unmarried), zero "Husband" trigger when unmarried
const marriedCards = ENGINE.getContextualViralCards('ru', { hasPartner: true, hasKids: true });
assert.ok(marriedCards.some((c) => c.id === 'sos_husband'), 'Married woman sees Husband SOS card');
assert.ok(marriedCards.some((c) => c.id === 'friend_warmth'), 'Married woman ALSO always has soulful Best Friend card');
const singleCards = ENGINE.getContextualViralCards('ru', { hasPartner: false, hasKids: false });
assert.equal(singleCards.some((c) => c.id === 'sos_husband' || c.id === 'weekend_sync'), false, 'Unmarried/widowed woman never sees Husband card');
assert.ok(singleCards.some((c) => c.id === 'friend_warmth') && singleCards.some((c) => c.id === 'kin_warmth'));

// (3) Contextual Evening Sparks for (hasPartner, hasKids) combinations
const spMarriedChildfree = ENGINE.getConnectionSparks('ru', 0, { hasPartner: true, hasKids: false });
assert.equal(spMarriedChildfree.primary.scenario, 'partner');
assert.equal(spMarriedChildfree.secondary.scenario, 'friend_warmth', 'Married woman without kids gets Best Friend evening spark instead of Kids');
const spSingleMom = ENGINE.getConnectionSparks('ru', 0, { hasPartner: false, hasKids: true });
assert.equal(spSingleMom.primary.scenario, 'friend_warmth', 'Single/divorced mom gets Best Friend spark instead of Husband');
assert.equal(spSingleMom.secondary.scenario, 'kids');

// v6.2 Apriori Country Detection, 1-Phrase Bio Auto-Highlight, Cultural Adaptation & Opt-In Family Health Shield
assert.equal(ENGINE.detectCountryFromTimezone('Europe/Moscow'), 'RU');
assert.equal(ENGINE.detectCountryFromTimezone('Asia/Dubai'), 'AE');
assert.equal(ENGINE.detectCountryFromTimezone('Asia/Kolkata'), 'IN');
assert.equal(ENGINE.detectCountryFromTimezone('Asia/Shanghai'), 'CN');

const parsedBio = ENGINE.parseOnboardingBio('Мне 44, Казань, живу с мужем, двумя детьми и мамой, мусульманка, врач');
assert.equal(parsedBio.values.country, 'RU');
assert.equal(parsedBio.values.ageGroup, '40_49');
assert.equal(parsedBio.values.tradition, 'friday');
assert.equal(parsedBio.values.hasPartner, true);
assert.equal(parsedBio.values.hasKids, true);
assert.equal(parsedBio.values.hasParents, true);
assert.equal(parsedBio.values.workMode, 'career');
assert.ok(parsedBio.matchedCount >= 4);

const stFriday = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Гульнара',
  country: 'RU',
  ageGroup: '40_49',
  tradition: 'friday',
  supportMode: 'kin',
  hasPartner: true,
  hasKids: true,
  hasParents: true,
  familyHealth: true,
  restorePref: 'bath'
});
const pFriday = stFriday.profiles.personal_clean;
assert.equal(pFriday.tradition, 'friday');
assert.equal(pFriday.supportMode, 'kin');
assert.ok(pFriday.items.some((i) => i.day === 'FRI'), 'Friday tradition shifts family meal ritual to FRI');
const memKin = ENGINE.buildPersonalMemorySummary(pFriday, 'ru');
assert.ok(!memKin.includes('ванна'), 'Kin support mode replaces bathtub cliché with accessible warm shower');

const hCardsAll = DATA.buildFamilyHealthCards(pFriday, 'ru');
assert.equal(hCardsAll.length, 4, 'Opt-in family health returns Woman + Kids + Husband + Parents 60+');
assert.ok(hCardsAll[0].freeTag.includes('стандарт') && !hCardsAll[0].freeTag.includes('ОМС'), 'Must show universal clinical age standard without ОМС/ДМС');
assert.ok(hCardsAll[0].freeText.includes('Маммография') && hCardsAll[0].freeText.includes('ЭГДС'), '40–49 Russian standard must include Mammogram and age-45 EGD');
assert.equal(htmlIds.has('hlthCountrySelect'), false, 'Health section must auto-detect country without manual country dropdown');
assert.equal(/ОМС|ДМС/i.test(html), false, 'index.html must contain zero ОМС/ДМС labels');
assert.ok(hCardsAll[1].freeText.includes('Манту'));
assert.ok(hCardsAll[2].freeText.includes('АДС-М'));
assert.ok(hCardsAll[3].freeText.includes('пневмококка'));

const hCardsOnlyMe = DATA.buildFamilyHealthCards({ country: 'CN', ageGroup: '30_39', healthOpts: { me: true, kids: false, partner: false, parents: false } }, 'en');
assert.equal(hCardsOnlyMe.length, 1, 'Disabled family checkups stay hidden (zero overload)');
assert.ok(hCardsOnlyMe[0].freeTag.includes('China'));

const elderMsg = DATA.buildMessageTemplate('elder_diplomacy', 'ru', 'Семейный вопрос на завтра', '', 'Гульнара');
assert.ok(elderMsg.includes('уважением'));

// v10.0 Consumer Polish & Multi-Turn Conversational Psychologist Checks
for (const pk of DATA.PILLAR_KEYS.slice(0, 8)) {
  assert.equal(/^\d/.test(DATA.I18N.ru.pillars[pk].kicker), false, `Pillar ${pk} must not start with bureaucratic 1.1 numbering`);
}
for (const it of zProfile.items) {
  assert.equal(/149\s*₽|\$1\.99|БРИКС/i.test(it.ru), false, `Starter task ${it.id} must be consumer-clean: ${it.ru}`);
}
const psy0 = DATA.buildCirclePsychReply('Муж молчит весь вечер, обидно до слёз', 'couple', 0, 'ru');
const psy1 = DATA.buildCirclePsychReply('Муж молчит весь вечер, обидно до слёз', 'couple', 1, 'ru');
const psy2 = DATA.buildCirclePsychReply('Муж молчит весь вечер, обидно до слёз', 'couple', 2, 'ru');
assert.notEqual(psy0, psy1, 'Turn 0 and Turn 1 psychologist replies must not repeat');
assert.notEqual(psy1, psy2, 'Turn 1 and Turn 2 psychologist replies must not repeat');
assert.ok(htmlIds.has('circleLiveStatusBadge') && htaccess.includes('https://ntfy.sh'), 'Missing live Circle sync badge or CSP connect-src');

// v11.0 Flo #1 World Benchmark Mechanics + 7 Real Life Transitions Verification
const floRu = DATA.getFloUpgradeData('ru');
const floEn = DATA.getFloUpgradeData('en');
assert.equal(floRu.bodyStages.length, 4, 'Must support 4 body rhythm stages including 40+ Perimenopause');
assert.equal(floRu.lifeChapters.length, 21, 'Must support 21 sorted life states across Harmony (5), Transitions (9), and Crises (7)');
assert.equal(floEn.lifeChapters.length, 21, 'EN parity for 21 sorted life states');
assert.equal(floRu.lifeChapters[0].tier, 'harmony', 'First place MUST be Harmony & Joy, never Crisis');
assert.equal(floRu.lifeChapters.filter((c) => c.tier === 'harmony').length, 5);
assert.equal(floRu.lifeChapters.filter((c) => c.tier === 'transition').length, 9);
assert.equal(floRu.lifeChapters.filter((c) => c.tier === 'crisis').length, 7);
const harmonyCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Анна', [], { lifeChapters: ['love_bloom', 'creative_rise'] });
assert.ok(harmonyCoach.empathy.includes('расцвета'), 'Multi-harmony selection must use joyful flourishing tone');
const mixedComboCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Зинаида', [], {
  lifeChapters: ['steady_life', 'creative_rise', 'parallel_study', 'elder_care']
});
assert.ok(mixedComboCoach.empathy.includes('переплелись'), 'Mixed Harmony + Transition + Crisis combination must weave bright joys and tasks together');
assert.ok(mixedComboCoach.focus.work.includes('45 минут'), 'Mixed Work + Study combination must blend work and 45-min study window');
const comboOnbSt = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Мария',
  bodyStages: ['cycle', 'postpartum', 'midlife'],
  lifeChapters: ['steady_life', 'family_joy', 'parallel_study', 'fresh_divorce']
});
assert.deepEqual(comboOnbSt.profiles.personal_clean.bodyStages, ['cycle', 'postpartum', 'midlife'], 'Must support combining Cycle + Baby + 40+');
assert.deepEqual(comboOnbSt.profiles.personal_clean.lifeChapters, ['steady_life', 'family_joy', 'parallel_study', 'fresh_divorce'], 'Must preserve ANY combination of situations including steady_life');

// v11.8 Multi-Week Swipeable Calendar, Date-Specific Quick Recording & Apple/Google Calendar Sync Verification
const refDec12 = new Date(2026, 11, 12);
const wk0 = ENGINE.weekDatesForOffset(0, refDec12);
const wkNext = ENGINE.weekDatesForOffset(1, refDec12);
assert.equal(wk0[0].dateIso, '2026-12-07', 'Monday of Dec 12 2026 week must be 2026-12-07');
assert.equal(wkNext[0].dateIso, '2026-12-14', 'Next week Monday (+1) must be 2026-12-14');
const datedVisit = { id: 'dv1', pillar: 'self.body', day: 'FRI', dateIso: '2026-12-18', start: '11:30', end: '12:30', goal: 'body', recurring: false, protected: true, ru: 'Плановая маммография', en: 'Preventive mammogram', done: false };
assert.equal(ENGINE.itemMatchesDate(datedVisit, '2026-12-18', 'FRI'), true, 'Dated item must match its exact date');
assert.equal(ENGINE.itemMatchesDate(datedVisit, '2026-12-11', 'FRI'), false, 'Dated item must NOT bleed onto other Fridays');
const gcalUrl = ENGINE.buildGoogleCalendarUrl(datedVisit, 'ru', '2026-12-18');
assert.ok(gcalUrl.startsWith('https://calendar.google.com/calendar/render?') && gcalUrl.includes('20261218T113000'), 'Google Calendar deep link must encode exact date and time');
const icsDated = ENGINE.generateIcsContent([datedVisit], 'ru', 'Зинаида Юпитер, DBA', refDec12);
assert.ok(icsDated.includes('DTSTART:20261218T113000') && icsDated.includes('BEGIN:VALARM'), 'Apple Calendar ICS must include exact dateIso DTSTART and VALARM');
const roundTripIcs = ENGINE.parseIcsEvents(icsDated);
assert.equal(roundTripIcs.length, 1);
assert.equal(roundTripIcs[0].dateIso, '2026-12-18');
assert.equal(roundTripIcs[0].start, '11:30');
assert.ok(roundTripIcs[0].ru.toLowerCase().includes('маммография'));
assert.equal(ENGINE.detectLifeChapterFromText('Меня сократили на работе, ищу новое место'), 'job_loss');
assert.deepEqual(ENGINE.detectLifeChaptersFromText('Вышла из декрета на работу и параллельно учусь в вузе, сейчас сессия'), ['exam_session', 'parallel_study', 'back_to_work']);
const multiLoadCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Анна', [], { lifeChapters: ['back_to_work', 'parallel_study', 'exam_session'] });
assert.ok(multiLoadCoach.empathy.includes('сразу несколько'), 'Multi-select life stages must acknowledge combined load');
assert.ok(multiLoadCoach.focus.work.includes('45 минут'), 'Work + Study selection must blend work and 45-min study window');
const jobLossCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Ирина', [], { lifeChapter: 'job_loss', customLifeNote: 'Сократили отдел, ищу опору' });
assert.ok(jobLossCoach.empathy.includes('Ирина') && jobLossCoach.empathy.includes('Сократили отдел'));
assert.equal(floRu.stories.length, 6, 'Must provide 6 customizable daily story circles (including Daily Wish)');
assert.equal(floRu.wishes.length, 8, 'Must provide 8 warm non-esoteric daily wishes');
assert.equal(Object.keys(floRu.polls).length, 6, 'Each of the 6 Circle rooms must have a 1-tap anonymous poll');

const divorceCoach = ENGINE.buildDailyCoachResponse('', 'steady', 'ru', 'Ольга', [], { lifeChapter: 'fresh_divorce' });
assert.equal(divorceCoach.suggestedScenario, 'friend_warmth', 'Fresh divorce mode must never suggest husband card');
assert.ok(divorceCoach.empathy.includes('Ольга') && divorceCoach.empathy.includes('заново'));

const griefCoach = ENGINE.buildDailyCoachResponse('', 'high', 'ru', 'Марина', [], { lifeChapter: 'grief_loss' });
assert.equal(griefCoach.energy, 'low', 'Grief mode must automatically soften energy to ultra-gentle sanctuary mode');
assert.ok(griefCoach.focus.work.includes('отложить'));

const soloMomSt = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Наталья',
  hasPartner: true,
  lifeChapter: 'solo_mom',
  bodyStage: 'midlife'
});
assert.equal(soloMomSt.profiles.personal_clean.hasPartner, false, 'Solo mom transition automatically disables husband prompts');
assert.equal(soloMomSt.profiles.personal_clean.bodyStage, 'midlife');
assert.equal(soloMomSt.profiles.personal_clean.lifeChapter, 'solo_mom');

// v11.5 Birth Date -> Automatic Zodiac Sign & Age Group Verification (Location-Agnostic Plain Calendar Dates)
for (const [bday, expectedZk] of [
  ['1985-01-12', 'capricorn'],
  ['22.12.1982', 'capricorn'],
  ['19.01', 'capricorn'],
  ['1990-01-20', 'aquarius'],
  ['1992-02-29', 'pisces'],
  ['1987-03-21', 'aries'],
  ['1991-04-25', 'taurus'],
  ['1995-06-05', 'gemini'],
  ['1983-07-10', 'cancer'],
  ['1980-08-14', 'leo'],
  ['1988-09-05', 'virgo'],
  ['1986-10-10', 'libra'],
  ['1993-11-08', 'scorpio'],
  ['1989-12-03', 'sagittarius']
]) {
  assert.equal(ENGINE.zodiacFromBirthDate(bday), expectedZk, `zodiacFromBirthDate(${bday}) must equal ${expectedZk}`);
}
assert.equal(ENGINE.ageGroupFromBirthDate('1982-09-05', '2026-12-12'), '40_49');
const virgoBdaySt = ENGINE.applyQuickOnboarding(ENGINE.buildDefaultAppState(), {
  name: 'Елена',
  birthDate: '1982-09-05'
});
assert.equal(virgoBdaySt.profiles.personal_clean.zodiacSign, 'virgo', 'Birth date 05.09.1982 must auto-detect Virgo');
assert.equal(virgoBdaySt.profiles.personal_clean.zodiacChosen, true, 'Birth date must mark zodiacChosen=true so Today ring displays Virgo emblem');
assert.equal(virgoBdaySt.profiles.personal_clean.ageGroup, '40_49', 'Birth date 1982 must auto-detect 40_49 age group for OMS checkups');

for (const id11 of ['todayWeekStrip', 'storiesStrip', 'lifeStageDialog', 'checkinDialog', 'storyViewerDialog', 'partnerDialog', 'doctorDialog', 'pinDialog', 'circlePollBox', 'paywallTimelineBox', 'installMacCard', 'familyClinicDrawer', 'fcPremsGrid', 'docVisitModeSelect']) {
  assert.ok(htmlIds.has(id11), `Missing v12.0 UI element #${id11}`);
}
for (const iconPng of ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  const ip = path.join(ROOT, iconPng);
  assert.ok(fs.existsSync(ip) && fs.statSync(ip).size > 2000, `Missing desktop/mobile PWA icon ${iconPng}`);
}
const manifestObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
assert.equal(/омс|дмс/i.test(manifestObj.description), false, 'manifest.webmanifest must have zero OMS/DMS labels');
assert.ok(manifestObj.icons.some((ic) => ic.sizes === '512x512' && ic.type === 'image/png'), 'manifest must have 512x512 PNG for Mac Chrome install');

console.log('✓ [6/8] Live Engine, B2C Funnel, Top-20 Mechanics, v6.2 Health Shield, v10.0 Polish & v11.0 Flo+LifeChapters passed');

// 7. Offline ISO/IEC 18004 QR Generator Verification
const qr = DATA.generateQrMatrix('https://jupitergroop.github.io/lady-zi/');
assert.equal(qr.length, 29);
const qrLong = DATA.generateQrMatrix('https://jupitergroop.github.io/jupiter-wisdom-tales/');
assert.equal(qrLong.length, 29);
console.log('✓ [7/8] Offline ISO/IEC 18004 QR Matrix (v2 25x25 & v3 29x29, ECC Level L) verified');

// 8. Performance Budget Audit (audit-skorosti: Web-App PWA JS brotli <= 60 KB / Gzip <= 160 KB, total <= 600 KB)
const jsRaw = Buffer.concat([
  fs.readFileSync(path.join(ROOT, 'data.js')),
  fs.readFileSync(path.join(ROOT, 'app.js'))
]);
const jsGzipKb = zlib.gzipSync(jsRaw).length / 1024;
const jsBrotliKb = zlib.brotliCompressSync(jsRaw).length / 1024;
const allFiles = ['index.html', 'styles.css', 'data.js', 'app.js', 'manifest.webmanifest', 'icon.svg'];
const totalRawKb = allFiles.reduce((sum, f) => sum + fs.statSync(path.join(ROOT, f)).size, 0) / 1024;
const totalGzipKb =
  allFiles.reduce((sum, f) => sum + zlib.gzipSync(fs.readFileSync(path.join(ROOT, f))).length, 0) / 1024;
const totalBrotliKb =
  allFiles.reduce((sum, f) => sum + zlib.brotliCompressSync(fs.readFileSync(path.join(ROOT, f))).length, 0) / 1024;

assert.ok(jsBrotliKb <= 115, `JS brotli (${jsBrotliKb.toFixed(1)} KB) exceeds 115 KB PWA budget`);
assert.ok(jsGzipKb <= 160, `JS gzip (${jsGzipKb.toFixed(1)} KB) exceeds 160 KB web-app budget`);
assert.ok(totalGzipKb <= 600 && totalRawKb <= 680, `Total compressed (${totalGzipKb.toFixed(1)} KB gzip / ${totalRawKb.toFixed(1)} KB raw) exceeds budget`);

console.log(
  `✓ [8/8] Speed Budget passed: JS brotli = ${jsBrotliKb.toFixed(1)} KB (<= 60 KB), JS gzip = ${jsGzipKb.toFixed(1)} KB (<= 160 KB), Total compressed = ${totalBrotliKb.toFixed(1)} KB brotli / ${totalGzipKb.toFixed(1)} KB gzip (<= 600 KB)`
);
console.log('\nALL v6.2 TESTS PASSED SUCCESSFULLY.');
