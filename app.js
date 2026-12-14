(() => {
'use strict';
const DATA = typeof window !== 'undefined' && window.LADY_ZI_DATA
? window.LADY_ZI_DATA
: typeof require === 'function' ? require('./data.js') : null;
if (!DATA) throw new Error('LADY_ZI_DATA missing');
const { PILLAR_KEYS, DAYS, SUBSCRIPTION_PLANS, COUNTRY_DEFAULTS, I18N, buildFamilyHealthCards, buildDailyHoroscope, buildTarotCard, getTarotDeckMeta, pickDailyTarotIdx, getCircleInitData, buildCirclePsychReply, getFloUpgradeData, buildOpportunities, buildProfilePresets, buildMessageTemplate, generateQrMatrix } = DATA;
const STORAGE_KEY = 'lady_zi_state_v5';
const LEGACY_KEY = 'lady_zi_state_v4';
const GEMINI_KEY = 'lady_zi_gemini_key';
const PIN_KEY = 'lady_zi_pin_v1';
const BODY_STAGES = ['cycle', 'postpartum', 'midlife', 'biorhythm'];
const ALL_STORY_KEYS = ['wish', 'tarot', 'horo', 'spark', 'partner', 'health'];
const ZODIAC_SVG_PATHS = {
aries: 'M12 20V9M12 9c0-3.2-2.5-5-4.5-4.2-1.6.6-2 2.6-.8 4M12 9c0-3.2 2.5-5 4.5-4.2 1.6.6 2 2.6.8 4',
taurus: 'M12 11a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM6.5 5.5C7.2 8.8 9.4 11 12 11s4.8-2.2 5.5-5.5',
gemini: 'M6 5c3.8 1.4 8.2 1.4 12 0M6 19c3.8-1.4 8.2-1.4 12 0M9.5 6v12M14.5 6v12',
cancer: 'M8.5 9.5a3 3 0 1 0 0 .01M8.5 6.5c4.5-1 8.5.5 10 3M15.5 14.5a3 3 0 1 0 0 .01M15.5 17.5c-4.5 1-8.5-.5-10-3',
leo: 'M8.5 15.5a3 3 0 1 1 2.6-4.5c1.1-3.5 4.8-5.5 6.9-3 1.5 1.8.2 5.2-1 7.8-.7 1.5.2 2.9 1.8 2.4',
virgo: 'M5 7v9M5 9.5c0-2 2.8-2 2.8 0V16M7.8 9.5c0-2 2.8-2 2.8 0V16M10.6 9.5c0-2 3.2-2 3.2.5 0 3.5-1.5 6.5-3.3 8.5M13.8 11c2.4-1.5 4.6.8 3.2 3.6-1 2-3.4 3.4-5.5 4',
libra: 'M4.5 18.5h15M4.5 14.5h4.2a3.8 3.8 0 1 1 6.6 0h4.2',
scorpio: 'M4.5 7.5v8.5M4.5 9.8c0-2.2 3-2.2 3 0V16M7.5 9.8c0-2.2 3-2.2 3 0V16M10.5 9.8c0-2.2 3-2.2 3 0v5.2c0 2 2.4 2.8 4.5 1.2M16.2 14.2l2.3 1.8-1 2.5',
sagittarius: 'M6 18L18 6M11.5 6H18v6.5M7.5 11.5l5 5',
capricorn: 'M5.5 7.5l3.5 9 3.2-7c.8-1.8 3.3-1.5 3.3.8v4.2a3.2 3.2 0 1 0 3.2-3.2c-1.8 0-3.2 1.4-3.2 3.2 0 2.5-1.5 4.2-3.8 4.8',
aquarius: 'M4 10l2.7-2.2L9.3 10 12 7.8 14.7 10l2.6-2.2L20 10M4 15.5l2.7-2.2 2.6 2.2 2.7-2.2 2.7 2.2 2.6-2.2 2.7 2.2',
pisces: 'M7 4.5c3.2 4.2 3.2 10.8 0 15M17 4.5c-3.2 4.2-3.2 10.8 0 15M5 12h14'
};
const LIFE_CHAPTERS = [
'steady_life', 'love_bloom', 'creative_rise', 'family_joy', 'self_renewal',
'baby_expecting', 'back_to_work', 'new_job', 'parallel_study', 'exam_session', 'work_peak', 'new_start', 'empty_nest', 'solo_mom',
'acute_burnout', 'fresh_divorce', 'crisis_couple', 'job_loss', 'elder_care', 'health_recovery', 'grief_loss'
];
function detectLifeChaptersFromText(raw = '') {
const low = String(raw || '').toLowerCase(), hits = [];
if (!low.trim()) return hits;
for (const [id, rx] of [
['love_bloom', /влюбл|романтик|свидан|медов.*месяц|falling in love|romance|honeymoon/],
['creative_rise', /творческ.*подъ|вдохновен|окрылен|любим.*дел|creative flow|inspired/],
['family_joy', /радост.*материн|счастлив.*мам|успех.*дет|joyful mom|kids milestone/],
['self_renewal', /отпуск|путешеств|красот|спорт.*энерг|перезагрузк|vacation|travel|self-care/],
['baby_expecting', /беремен|жду малыш|ожидан.*малыш|груднич|новорожден|pregnan|expecting.*baby|newborn/],
['exam_session', /сесси|экзамен|защит.*диплом|защит.*диссертац|зачет|зачёт|билет|exam|finals|thesis defense/],
['parallel_study', /параллельн.*уч|учусь|учеб|учёб|вуз|мгу|mba|dba|магистрат|переквалиф|курс.*обуч|studying|degree|coursework/],
['work_peak', /две работ|2 работ|аврал|дедлайн|пиков.*проект|больш.*запуск|переработ|two jobs|heavy deadline|major launch/],
['job_loss', /увол|сократ|потерял.*работ|ищу работ|без работ|закрыл.*бизнес|laid off|lost.*job|unemploy|job search/],
['back_to_work', /из декрет|после декрет|maternity leave/],
['new_job', /нов.*работ|вышла на работ|повышен|нов.*должност|нов.*проект|своё дело|new job|new role|promot/],
['grief_loss', /гор[ея]|умер|потер.*близк|утрат|похорон|вдов|grief|bereave|passed away|loss of/],
['fresh_divorce', /развод|развел|расстал|ушел муж|ушёл муж|divorc|breakup/],
['crisis_couple', /кризис.*брак|кризис.*пар|на грани развод|измен|холод в отнош|marriage crisis|relationship crisis/],
['solo_mom', /ращу одн|ращу.*сама|одна.*дет|мать-одиноч|одна с двум|solo mom|single mom/],
['empty_nest', /выросл.*дет|уехал.*учит|пуст.*гнезд|поступил.*вуз|вылетел.*гнезд|empty nest|left for college/],
['acute_burnout', /выгоран|истощен|не вывож|сил больше нет|на нуле|burnout|exhausted|running on empty/],
['health_recovery', /операц|диагноз|лечен|после болезн|больниц|surgery|diagnosis|medical recover/],
['elder_care', /боле.*мам|боле.*пап|боле.*родител|инсульт|сиделк|frail parent|sick mom/],
['new_start', /переезд|переехал|ремонт|нов.*город|нов.*стран|эмиграц|relocat|moved to|renovat/]
]) if (rx.test(low)) hits.push(id);
return hits;
}
const detectLifeChapterFromText = (raw = '') => detectLifeChaptersFromText(raw)[0] || '';
function normalizeLifeChapters(list, single = '') {
const arr = Array.isArray(list) ? list : (single ? [single] : []);
const uniq = [...new Set(arr.filter((k) => LIFE_CHAPTERS.includes(k)))];
return uniq.length === 1 && uniq[0] === 'steady_life' ? [] : uniq;
}
function normalizeBodyStages(list, single = '', trackCycle = true) {
const arr = Array.isArray(list) && list.length ? list : [single || (trackCycle === false ? 'biorhythm' : 'cycle')];
let uniq = [...new Set(arr.filter((k) => BODY_STAGES.includes(k)))];
if (uniq.includes('biorhythm') && uniq.includes('cycle')) uniq = uniq.filter((k) => k !== 'cycle');
if (!uniq.length) uniq = [trackCycle === false ? 'biorhythm' : 'cycle'];
return uniq;
}
const SVG_NS = 'http://www.w3.org/2000/svg';
const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DELEGATES = ['me', 'partner', 'kids', 'caregiver', 'ai'];
const GOALS = ['soul', 'mind', 'body', 'path'];
const ENERGIES = ['low', 'steady', 'high'];
const PAINS = ['overload', 'noself', 'clashes', 'couple'];
const PALETTES = ['rose', 'paired', 'finch', 'sage', 'sky', 'sand', 'lavender', 'paper'];
const WORK_MODES = ['business', 'career', 'home'];
const CYCLES = ['rise', 'peak', 'sensitive', 'rest'];
const RESTORES = ['tea', 'walk', 'bath', 'book'];
const COUNTRIES = ['RU', 'BR', 'IN', 'CN', 'ZA', 'EG', 'ET', 'IR', 'AE', 'ID'];
const AGE_GROUPS = ['18_29', '30_39', '40_49', '50_plus'];
const TRADITIONS = ['secular', 'sunday', 'friday', 'eastern', 'dharma'];
const SUPPORTS = ['kin', 'helpers'];
const ZODIAC_KEYS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const QUIZ_KEYS = ['q_ai', 'q_strategy', 'q_soul', 'q_care', 'q_income'];
const STORY_THEMES = {
rose: ['#fcf6fb', '#ebe2ff', '#1b1626', '#645c7a', '#cf2d68', '#f2ebff', '#5b36b8'],
paired: ['#fdf6f2', '#ffe7dc', '#211a18', '#6a5a54', '#c24130', '#fde8e3', '#9e3122'],
finch: ['#faf6ee', '#e4f3eb', '#1a241e', '#5c6b61', '#2f6f52', '#e4f3eb', '#22543d'],
sage: ['#f0faf6', '#d8f5ea', '#14221e', '#556b64', '#147a63', '#e2f7f1', '#0e5e4c'],
sky: ['#f1f6fd', '#dcebff', '#161e2e', '#58657a', '#245ee6', '#e8f0ff', '#1b49b8'],
sand: ['#f7f2ea', '#e8eef7', '#161920', '#5c6270', '#2f4a73', '#e6ecf5', '#213657'],
lavender: ['#f5f4fd', '#e6e2ff', '#1a182b', '#5f5b78', '#5544c4', '#edeaff', '#4132a0'],
paper: ['#f5f6fa', '#e6ebf5', '#161821', '#5e6373', '#243b6b', '#eaeff8', '#192a4f']
};
function detectCountryFromTimezone(tz = '', langHint = '') {
const z = String(tz || (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '') || '').toLowerCase();
for (const [c, rx] of [['RU', /moscow|kaliningrad|samara|volgograd|saratov|astrakhan|ulyanovsk|kirov|yekaterinburg|omsk|novosibirsk|barnaul|tomsk|novokuznetsk|krasnoyarsk|irkutsk|chita|yakutsk|khandyga|vladivostok|ust-nera|magadan|sakhalin|srednekolymsk|kamchatka|anadyr|simferopol/], ['BR', /sao_paulo|fortaleza|recife|manaus|belem|cuiaba|bahia/], ['IN', /kolkata|calcutta/], ['CN', /shanghai|chongqing|harbin|urumqi|hong_kong/], ['ZA', /johannesburg/], ['EG', /cairo/], ['ET', /addis_ababa/], ['IR', /tehran/], ['AE', /dubai|muscat/], ['ID', /jakarta|makassar|jayapura|pontianak/]]) if (rx.test(z)) return c;
const lg = String(langHint || (typeof navigator !== 'undefined' ? navigator.language : '') || '').toLowerCase();
for (const [c, rx] of [['RU', /^ru/], ['BR', /pt-br/], ['CN', /^zh/], ['IN', /^hi|-in$/], ['ID', /^id/], ['IR', /^fa/], ['AE', /-ae$/], ['EG', /-eg$/], ['ZA', /-za$/], ['ET', /^am|-et$/]]) if (rx.test(lg)) return c;
return 'RU';
}
function parseBirthParts(raw = '') {
const s = String(raw || '').trim();
if (!s) return null;
let y = null, m = 0, d = 0, mm = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
if (mm) { y = Number(mm[1]); m = Number(mm[2]); d = Number(mm[3]); }
else if ((mm = s.match(/^--(\d{1,2})-(\d{1,2})$/))) { m = Number(mm[1]); d = Number(mm[2]); }
else if ((mm = s.match(/\b(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?\b/))) { d = Number(mm[1]); m = Number(mm[2]); y = mm[3] ? Number(mm[3]) : null; }
if (m < 1 || m > 12 || d < 1 || d > 31) return null;
const maxD = [0, 31, (!y || (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
if (d > maxD || (y !== null && (y < 1920 || y > 2026))) return null;
const pad = (n) => String(n).padStart(2, '0');
return {
year: y, month: m, day: d,
iso: y ? `${y}-${pad(m)}-${pad(d)}` : `--${pad(m)}-${pad(d)}`,
displayRu: y ? `${pad(d)}.${pad(m)}.${y}` : `${pad(d)}.${pad(m)}`,
displayEn: y ? `${y}-${pad(m)}-${pad(d)}` : `${pad(m)}/${pad(d)}`
};
}
function zodiacFromMonthDay(m, d) {
if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 'aries';
if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 'taurus';
if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return 'gemini';
if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return 'cancer';
if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 'leo';
if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 'virgo';
if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 'libra';
if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 'scorpio';
if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 'sagittarius';
if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 'capricorn';
if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 'aquarius';
if ((m === 2 && d >= 19) || (m === 3 && d <= 20)) return 'pisces';
return '';
}
function zodiacFromBirthDate(raw = '') {
const p = parseBirthParts(raw);
return p ? zodiacFromMonthDay(p.month, p.day) : '';
}
function ageGroupFromBirthDate(raw = '', refIso = '2026-12-12') {
const p = parseBirthParts(raw), r = parseBirthParts(refIso);
if (!p || !p.year) return '';
const ry = r?.year || 2026, rm = r?.month || 12, rd = r?.day || 12;
const age = ry - p.year - (rm < p.month || (rm === p.month && rd < p.day) ? 1 : 0);
if (age < 14 || age > 105) return '';
return age >= 50 ? '50_plus' : age >= 40 ? '40_49' : age >= 30 ? '30_39' : '18_29';
}
function parseOnboardingBio(raw = '') {
const s = String(raw || '').trim(), low = s.toLowerCase(), v = {}, f = new Set();
if (!s) return { matchedCount: 0, fields: [], values: v };
const bpBio = parseBirthParts(s);
if (bpBio) {
v.birthDate = bpBio.iso;
v.zodiacSign = zodiacFromMonthDay(bpBio.month, bpBio.day);
const agB = ageGroupFromBirthDate(bpBio.iso);
if (agB) { v.ageGroup = agB; f.add('onbFieldAge'); }
}
const am = !v.ageGroup && low.match(/\b(1[89]|[2-7]\d|8[0-5])\b/);
if (am) { const a = Number(am[1]); v.ageGroup = a < 30 ? '18_29' : a < 40 ? '30_39' : a < 50 ? '40_49' : '50_plus'; f.add('onbFieldAge'); }
for (const [c, tr, rx] of [
['RU', 'friday', /казан|уф[ае]|махачкал|грозн|татар|башкир|дагест|kazan|ufa/],
['RU', null, /москв|питер|спб|росси|тул|екатерин|новосиб|краснодар|сочи|moscow|russia/],
['AE', 'friday', /дуба[йе]|абу-даби|шардж|оаэ|dubai|abu dhabi|sharjah|\buae\b/],
['IN', 'dharma', /инди|мумба|дели|бангалор|india|mumbai|delhi|jaipur|bengaluru/],
['CN', 'eastern', /кита|пекин|шанха|шэньчжэн|china|beijing|shanghai|shenzhen/],
['EG', 'friday', /каир|егип|александр|cairo|egypt/],
['IR', 'friday', /тегеран|иран|исфахан|tehran|iran/],
['ID', 'friday', /джакарт|бали|индонез|jakarta|bali|indonesia/],
['BR', 'sunday', /бразил|сан-паул|рио|brazil|sao paulo|rio/],
['ZA', 'sunday', /юар|кейптаун|йоханнес|south africa|cape town/],
['ET', 'sunday', /эфиоп|аддис|ethiopia|addis/]
]) if (rx.test(low)) { v.country = c; f.add('onbFieldCountry'); if (tr) { v.tradition = tr; f.add('onbFieldTradition'); } break; }
for (const [tr, rx] of [['friday', /мусульман|ислам|пятниц|намаз|рамадан|muslim|islam|friday|ramadan/], ['sunday', /православ|христиан|храм|церков|воскресн|orthodox|christian|church/], ['dharma', /индуиз|пудж|дхарм|аюрвед|hindu|puja|dharma/], ['eastern', /яншэн|цигун|конфуц|4-2-1|yangsheng/], ['secular', /светск|агностик|без религ|secular/]]) if (rx.test(low)) { v.tradition = tr; f.add('onbFieldTradition'); break; }
if (/не замуж|одна|развод|развед|вдов|single|divorc|widow|unmarried/.test(low)) { v.hasPartner = false; f.add('onbFsFamily'); }
else if (/муж|замуж|супруг|married|husband|spouse/.test(low)) { v.hasPartner = true; f.add('onbFsFamily'); }
if (/без дет|нет дет|no kids|childfree/.test(low)) { v.hasKids = false; f.add('onbFsFamily'); }
else if (/дет|ребен|ребён|сын|доч|малыш|двое|трое|декрет|kid|child|son|daughter|toddler/.test(low)) { v.hasKids = true; f.add('onbFsFamily'); }
if (/мам|пап|родител|свекров|бабуш|старш|parent|mother|father|in-law|elder/.test(low)) { v.hasParents = true; f.add('onbFsFamily'); }
if (/нян|сиделк|домработн|помощниц|nanny|caregiver|helper|maid/.test(low)) { v.supportMode = 'helpers'; f.add('onbFieldSupport'); }
else if (/сама|своими сил|скромн|без нян|соседк|общин|modest|no nanny|kin/.test(low)) { v.supportMode = 'kin'; f.add('onbFieldSupport'); }
if (/студент|вуз|декрет|домохоз|не работа|пенси|student|homemaker|retired|maternity/.test(low)) { v.workMode = 'home'; f.add('onbFsWork'); }
else if (/бизнес|своё дело|стартап|ип|основател|founder|business|startup/.test(low)) { v.workMode = 'business'; f.add('onbFsWork'); }
else if (/врач|учител|работ|офис|найм|менедж|инженер|doctor|teacher|manager|engineer/.test(low)) { v.workMode = 'career'; f.add('onbFsWork'); }
const detLc = detectLifeChapterFromText(s);
if (detLc) v.lifeChapter = detLc;
return { matchedCount: f.size, fields: [...f], values: v };
}
const parseMinutes = (s) => {
if (typeof s !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)) return null;
const [h, m] = s.split(':').map(Number);
return h * 60 + m;
};
const formatMinutes = (m) => {
const c = Math.max(0, Math.min(1439, Math.round(m)));
return `${String(Math.floor(c / 60)).padStart(2, '0')}:${String(c % 60).padStart(2, '0')}`;
};
function normalizeInterval(day, start, end, dur = 60) {
if (!day || day === 'FLEX' || !WEEKDAYS.includes(day)) return { day: 'FLEX', start: '', end: '', startMin: null, endMin: null };
const sMin = parseMinutes(start);
if (sMin === null) return { day, start: '', end: '', startMin: null, endMin: null };
let eMin = parseMinutes(end);
if (eMin === null || eMin <= sMin) eMin = Math.min(1439, sMin + dur);
return { day, start: formatMinutes(sMin), end: formatMinutes(eMin), startMin: sMin, endMin: eMin };
}
const uid = (p) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
const makeStep = (o) => ({
id: uid('s'), pillar: 'work.projects', synergyPillars: [], day: 'FLEX', dateIso: '', start: '', end: '',
goal: 'path', recurring: false, protected: false, ru: '', en: '', noteRu: '', noteEn: '', delegate: 'me', done: false, ...o
});
const localIsoOf = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
function isoToLocalDate(iso = '') {
const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function weekdayOfIso(iso = '') {
const dt = isoToLocalDate(iso);
if (!dt) return '';
const jd = dt.getDay();
return WEEKDAYS[jd === 0 ? 6 : jd - 1];
}
function weekDatesForOffset(weekOff = 0, refDate = new Date()) {
const jd = refDate.getDay();
const mon = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() + (jd === 0 ? -6 : 1 - jd) + Math.trunc(Number(weekOff) || 0) * 7);
return WEEKDAYS.map((dk, idx) => {
const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + idx);
return { dk, dt, dateIso: localIsoOf(dt), dayNum: dt.getDate(), monthIdx: dt.getMonth(), year: dt.getFullYear() };
});
}
const itemMatchesDate = (it, dateIso, dk) => (it.dateIso && !it.recurring ? it.dateIso === dateIso : it.day === dk);
const detectCircadianMode = (h = new Date().getHours()) => (Number(h) >= 18 || Number(h) < 6 ? 'evening' : 'morning');
function recordGentleAction(prof, token = '') {
if (!prof || typeof prof !== 'object') return { count: 1, incremented: false };
const cur = Math.max(0, Number(prof.gentleDays) || 0);
if (token && prof.lastGentleToken === token) return { count: cur, incremented: false };
prof.gentleDays = cur + 1;
if (token) prof.lastGentleToken = String(token).slice(0, 64);
return { count: prof.gentleDays, incremented: true };
}
function getConnectionSparks(lang = 'ru', sparkIndex = 0, opts = {}) {
const t = I18N[lang] || I18N.ru, cs = t.connectionSparks;
const hasP = opts.hasPartner !== false, hasK = opts.hasKids !== false;
const total = cs.partner.length;
const idx = ((Math.trunc(Number(sparkIndex) || 0) % total) + total) % total;
const primary = hasP
? { badge: t.sparkPartnerBadge, text: cs.partner[idx], btn: t.sparkSendPartnerBtn, scenario: 'partner', delegate: 'partner' }
: { badge: t.sparkFriendBadge, text: cs.friend[idx], btn: t.sparkSendFriendBtn, scenario: 'friend_warmth', delegate: 'partner' };
const secondary = hasK
? { badge: t.sparkKidsBadge, text: cs.kids[idx], btn: t.sparkSendKidsBtn, scenario: 'kids', delegate: 'kids' }
: hasP
? { badge: t.sparkFriendBadge, text: cs.friend[idx], btn: t.sparkSendFriendBtn, scenario: 'friend_warmth', delegate: 'partner' }
: { badge: t.sparkKinBadge, text: cs.kin[idx], btn: t.sparkSendKinBtn, scenario: 'kin_warmth', delegate: 'caregiver' };
return { partner: cs.partner[idx], kids: cs.kids[idx], friend: cs.friend[idx], kin: cs.kin[idx], primary, secondary, index: idx, total };
}
function getContextualViralCards(lang = 'ru', opts = {}) {
const t = I18N[lang] || I18N.ru, [sosH, frW, kidW, frG] = t.viralCards, alt = t.viralAltCards;
const hasP = opts.hasPartner !== false, hasK = opts.hasKids !== false;
return hasP ? [sosH, frW, hasK ? kidW : alt.weekendPartner, frG] : [frW, hasK ? kidW : alt.kinCare, alt.politeBoundary, frG];
}
const restoreTextOf = (t, rk, supportMode) => (rk === 'bath' && supportMode === 'kin' ? t.kinBathAnchor : t.restoreAnchors[rk]);
function buildPersonalMemorySummary(prof, lang = 'ru') {
const t = I18N[lang] || I18N.ru;
const tm = (prof && prof.team && prof.team[lang]) || t.delegatesDefault;
const rk = RESTORES.includes(prof && prof.restorePref) ? prof.restorePref : 'tea';
const parts = [prof?.hasPartner === false ? null : tm.partner, prof?.hasKids === false ? null : tm.kids].filter(Boolean);
return t.memoryLine(parts.length ? parts.join(' · ') : tm.me, restoreTextOf(t, rk, prof?.supportMode));
}
function detectTimeOverlaps(items) {
const byDay = new Map();
for (const item of items) {
if (item.done || item.day === 'FLEX') continue;
const n = normalizeInterval(item.day, item.start, item.end);
if (n.startMin !== null) {
if (!byDay.has(n.day)) byDay.set(n.day, []);
byDay.get(n.day).push({ item, ...n });
}
}
const conflicts = [];
const conflictIds = new Set();
const conflictPeers = new Map();
const link = (a, b) => { if (!conflictPeers.has(a)) conflictPeers.set(a, new Set()); conflictPeers.get(a).add(b); };
for (const [day, list] of byDay) {
list.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
for (let i = 0; i < list.length; i += 1) for (let j = i + 1; j < list.length; j += 1) {
const a = list[i], b = list[j];
if (a.startMin < b.endMin && a.endMin > b.startMin) {
conflictIds.add(a.item.id); conflictIds.add(b.item.id);
link(a.item.id, b.item.id); link(b.item.id, a.item.id);
conflicts.push({ day, interval: `${formatMinutes(Math.max(a.startMin, b.startMin))}–${formatMinutes(Math.min(a.endMin, b.endMin))}`, items: [a.item, b.item] });
}
}
}
return { conflicts, conflictIds, conflictPeers };
}
function computePillarTrafficLights(items, conflictIds = null) {
const cIds = conflictIds || detectTimeOverlaps(items).conflictIds;
const statusByPillar = {};
let redCount = 0, yellowCount = 0, greenCount = 0;
for (const pk of PILLAR_KEYS) {
const pItems = items.filter((i) => i.pillar === pk);
const act = pItems.filter((i) => !i.done);
const st = pItems.length === 0 ? 'red'
: act.some((i) => cIds.has(i.id)) ? 'conflict'
: act.length > 0 && act.every((i) => i.day === 'FLEX' || !i.start) ? 'yellow'
: pk.startsWith('work.') && act.filter((i) => i.delegate === 'me').length >= 2 ? 'overload' : 'green';
statusByPillar[pk] = st;
if (st === 'red') redCount += 1; else if (st === 'green') greenCount += 1; else yellowCount += 1;
}
return { statusByPillar, redCount, yellowCount, greenCount };
}
const getItemSynergies = (it) => (it && Array.isArray(it.synergyPillars) ? it.synergyPillars.filter((pk) => PILLAR_KEYS.includes(pk) && pk !== it.pillar) : []);
function evaluateCanvasSpotlight(items, activeLens = 'all', hoverTrace = null) {
const { conflictIds, conflictPeers } = detectTimeOverlaps(items);
const { statusByPillar } = computePillarTrafficLights(items, conflictIds);
const litItemIds = new Set(), litPillarKeys = new Set(), litGoalIds = new Set();
let mode = 'normal';
const light = (it) => {
litItemIds.add(it.id); litPillarKeys.add(it.pillar);
if (it.goal) litGoalIds.add(it.goal);
for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
};
const pack = (active) => ({ active, mode, litItemIds, litPillarKeys, litGoalIds, totalLitCount: litItemIds.size + litPillarKeys.size + litGoalIds.size });
if (hoverTrace && hoverTrace.type) {
if (hoverTrace.type === 'item' && hoverTrace.item) {
const it = hoverTrace.item;
light(it);
if (conflictIds.has(it.id)) {
mode = 'conflict';
for (const pid of conflictPeers.get(it.id) || []) {
litItemIds.add(pid);
const peer = items.find((x) => x.id === pid);
if (peer) { litPillarKeys.add(peer.pillar); if (peer.goal) litGoalIds.add(peer.goal); }
}
} else if (getItemSynergies(it).length > 0) mode = 'synergy';
} else if (hoverTrace.type === 'goal' && hoverTrace.goalId) {
litGoalIds.add(hoverTrace.goalId);
for (const it of items) if (it.goal === hoverTrace.goalId) light(it);
} else if (hoverTrace.type === 'pillar' && hoverTrace.pillarKey) {
const pk = hoverTrace.pillarKey;
litPillarKeys.add(pk);
for (const it of items) if (it.pillar === pk || getItemSynergies(it).includes(pk)) light(it);
}
return pack(true);
}
if (!activeLens || activeLens === 'all') return pack(false);
if (activeLens === 'conflicts') {
mode = 'conflict';
for (const it of items) if (conflictIds.has(it.id)) { litItemIds.add(it.id); litPillarKeys.add(it.pillar); if (it.goal) litGoalIds.add(it.goal); }
} else if (activeLens === 'blindspots') {
const dg = { 'self.body': 'body', 'self.mind': 'mind', 'self.soul': 'soul', 'self.path': 'path', 'family.council': 'path', 'family.traditions': 'soul', 'family.kids': 'mind', 'family.parents': 'body', 'work.income': 'path', 'work.team': 'path', 'work.projects': 'mind', 'work.impact': 'path' };
for (const pk of PILLAR_KEYS) if (statusByPillar[pk] !== 'green') { litPillarKeys.add(pk); litGoalIds.add(dg[pk]); }
for (const it of items) if (!it.done && (conflictIds.has(it.id) || it.day === 'FLEX' || !it.start || (it.pillar.startsWith('work.') && it.delegate === 'me'))) {
litItemIds.add(it.id); litPillarKeys.add(it.pillar); if (it.goal) litGoalIds.add(it.goal);
}
} else if (activeLens === 'synergies') {
mode = 'synergy';
for (const it of items) if (getItemSynergies(it).length > 0) light(it);
} else if (activeLens.startsWith('goal:')) {
const gid = activeLens.slice(5); litGoalIds.add(gid);
for (const it of items) if (it.goal === gid) light(it);
} else if (activeLens.startsWith('actor:')) {
const a = activeLens.slice(6);
for (const it of items) if (it.delegate === a || (a === 'kids' && it.pillar === 'family.kids') || (a === 'caregiver' && it.pillar === 'family.parents') || (a === 'partner' && (it.pillar === 'family.council' || it.pillar === 'family.traditions'))) light(it);
}
return pack(true);
}
function findFreeSlotForWork(items, excludeIds = new Set(), dur = 60) {
for (const day of ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']) {
const busy = items.filter((i) => !i.done && !excludeIds.has(i.id) && i.day === day).map((i) => normalizeInterval(i.day, i.start, i.end)).filter((n) => n.startMin !== null);
for (const s of [600, 660, 720, 840, 900, 960, 1020]) {
if (!busy.some((b) => s < b.endMin && s + dur > b.startMin)) return { day, start: formatMinutes(s), end: formatMinutes(s + dur) };
}
}
return { day: 'MON', start: '16:00', end: '17:00' };
}
function resolveFirstOverlap(items) {
const { conflicts } = detectTimeOverlaps(items);
if (!conflicts.length) return { changed: false, movedItem: null };
const pair = conflicts[0].items;
const mov = pair.find((i) => i.pillar.startsWith('work.') && !i.protected) || pair.find((i) => !i.protected) || pair[pair.length - 1];
const n = normalizeInterval(mov.day, mov.start, mov.end);
const nextSlot = findFreeSlotForWork(items, new Set([mov.id]), n.startMin !== null ? Math.max(30, n.endMin - n.startMin) : 60);
Object.assign(mov, nextSlot);
if (mov.pillar.startsWith('work.') && mov.delegate === 'me') mov.delegate = 'ai';
return { changed: true, movedItem: mov, nextSlot };
}
function resolveAllOverlaps(items) {
let last = { changed: false, movedItem: null, nextSlot: null }, g = 0;
while (detectTimeOverlaps(items).conflicts.length > 0 && g++ < 20) {
const r = resolveFirstOverlap(items);
if (!r.changed) break;
last = r;
}
return last;
}
function computeReclaimedHours(items, bonus = 0) {
const w = { ai: 1.2, caregiver: 2.5, partner: 0.9, kids: 0.5 };
let tot = Number(bonus) || 0;
for (const i of items) tot += w[i.delegate] || 0;
return Math.round(tot * 10) / 10;
}
function computeHarmonyScore(items, ovCount) {
if (!items || !items.length) return 75;
const { redCount } = computePillarTrafficLights(items);
let s = 58 + (items.some((i) => i.pillar.startsWith('self.')) ? 8 : 0) + (items.some((i) => i.pillar.startsWith('family.')) ? 10 : 0) + (items.some((i) => i.pillar.startsWith('work.')) ? 8 : 0);
s += Math.min(8, items.filter((i) => getItemSynergies(i).length > 0).length * 2);
s += Math.min(10, Math.round((items.filter((i) => i.delegate !== 'me').length / items.length) * 16));
return Math.max(15, Math.min(100, s - ovCount * 12 - Math.max(0, redCount - ovCount) * 5));
}
const fpOf = (s) => String(s || '').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, ' ').trim().slice(0, 56);
const DAY_RX = [
['MON', /понедельн|\bпн\b|monday|\bmon\b/i], ['TUE', /вторни|\bвт\b|tuesday|\btue\b/i], ['WED', /сред[ауеыой]|\bср\b|wednesday|\bwed\b/i],
['THU', /четверг|\bчт\b|thursday|\bthu\b/i], ['FRI', /пятни[цч]|\bпт\b|friday|\bfri\b/i], ['SAT', /суббот|\bсб\b|saturday|\bsat\b/i], ['SUN', /воскрес|\bвс\b|sunday|\bsun\b/i]
];
function extractDayAndTime(chunk) {
const low = chunk.toLowerCase();
const hit = DAY_RX.find(([, rx]) => rx.test(low));
const day = hit ? hit[0] : 'FLEX';
const m = chunk.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
const start = m ? `${String(Number(m[1])).padStart(2, '0')}:${m[2]}` : day !== 'FLEX' ? (/утром|morning/i.test(low) ? '09:30' : /вечер|tonight|evening|ужин|dinner/i.test(low) ? '19:00' : '11:00') : '';
const n = normalizeInterval(day, start, '', /храм|выставк|ужин|сиделк|помощниц|exhibition|dinner|caregiver/i.test(low) ? 120 : 60);
return { day: n.day, start: n.start, end: n.end };
}
function classifyStreamChunk(chunk) {
const low = chunk.toLowerCase();
const s = extractDayAndTime(chunk);
if (/мам[аеу]|пап[аеу]|родител|старш|бабуш|дедуш|сиделк|помощниц.*дом|caregiver|elder|aging parent|\bmom\b|\bdad\b/i.test(low))
return { pillar: 'family.parents', synergyPillars: /работ|перел[её]т|поездк|trip|flight/i.test(low) ? ['work.projects'] : [], delegate: 'caregiver', goal: 'body', protected: true, recurring: /кажд|еженед|weekly/i.test(low), ...s };
if (/всей семь|с семь|храм|церков|служб|традиц|выставк|музе|театр|родословн|семейн.*ужин|семейн.*вечер|family.*dinner|spiritual.*family|heritage|exhibition/i.test(low)) {
const n = normalizeInterval(s.day === 'FLEX' ? 'SUN' : s.day, s.start || '10:00', '', 150);
return { pillar: 'family.traditions', synergyPillars: ['self.soul'], delegate: 'partner', goal: 'soul', protected: true, recurring: true, day: n.day, start: n.start, end: n.end };
}
if (/школ|олимпиад|дет[иямь]|ребен|ребён|сын|доч|урок|сказк|круж|вуз|мгу|school|olympiad|kid|children|son|daughter|tale/i.test(low))
return { pillar: 'family.kids', synergyPillars: /сказк|мудрост|юпитер|tale/i.test(low) ? ['self.path', 'work.projects'] : [], delegate: /муж|супруг|папа|отвез|husband|spouse|drives/i.test(low) ? 'partner' : 'me', goal: 'mind', protected: s.day === 'SAT' || s.day === 'SUN', recurring: /вечер.*сказк|еженед|weekly/i.test(low), ...s };
if (/совет семь|с мужем|муж|супруг|ужин|семейн.*бюджет|дом.*быт|family council|with husband|spouse|dinner/i.test(low)) {
const n = normalizeInterval(s.day === 'FLEX' ? 'TUE' : s.day, s.start || '19:00', '', 60);
return { pillar: 'family.council', synergyPillars: /бюджет|поездк|капитал|budget|trip/i.test(low) ? ['work.income'] : [], delegate: 'partner', goal: 'path', protected: true, recurring: /совет семь|family council/i.test(low), day: n.day, start: n.start, end: n.end };
}
const rules = [
[/тишин|наедине|личн.*молитв|уединен|выдох|устал|отдых|ванн|самолет|самолёт|quiet|solitude|solo.*hour|rest|exhausted|flight/i, 'self.soul', 'me', 'soul', true, []],
[/чекап|врач|анализ|сон|зарядк|спорт|йог|здоровь|checkup|doctor|sleep|workout|vitality/i, 'self.body', 'me', 'body', true, []],
[/глав.*книг|диссертац|dba|личн.*учеб|личн.*курс|английск|книг|keynote|book chapter|english|reading/i, 'self.mind', 'me', 'mind', false, /книг|dba|выступлен|keynote/i.test(low) ? ['work.impact'] : []],
[/грант|пфки|выручк|прибыл|смет|оплат|доход|grant|revenue|profit|budget draft/i, 'work.income', /ии|агент|черновик|ai|agent|draft/i.test(low) ? 'ai' : 'me', 'path', false, ['family.council']],
[/брикс|инди|банастхали|письм.*намерен|нко|репозитор|форум|стартап|brics|india|banasthali|letter of intent|\bloi\b|ngo|startup/i, 'work.impact', 'me', 'mind', false, ['self.path']],
[/ии|агент|сводк|чат.*продав|отдел|бот|ai|agent|brief|digest|sales/i, 'work.team', 'ai', 'path', false, []]
];
for (const [rx, pillar, delegate, goal, prot, synergyPillars] of rules) if (rx.test(low)) return { pillar, synergyPillars, delegate, goal, protected: prot, recurring: false, ...s };
return { pillar: 'work.projects', synergyPillars: [], delegate: 'me', goal: 'path', protected: false, recurring: false, ...s };
}
function parseChaosText(rawText, existingItems = []) {
const chunks = String(rawText || '').split(/[;\n]+|(?:\s+[—•]\s+)/).map((s) => s.trim()).filter((s) => s.length >= 3);
const seen = new Set();
for (const it of existingItems) { seen.add(fpOf(it.ru)); seen.add(fpOf(it.en)); }
const added = [];
let deduped = 0;
for (const chunk of chunks) {
const clean = chunk.charAt(0).toUpperCase() + chunk.slice(1);
const fp = fpOf(clean);
if (!fp || seen.has(fp)) { deduped += 1; continue; }
seen.add(fp);
const meta = classifyStreamChunk(clean);
const n = normalizeInterval(meta.day, meta.start, meta.end);
if (n.startMin !== null && [...existingItems, ...added].some((it) => !it.done && it.pillar === meta.pillar && it.day === n.day && normalizeInterval(it.day, it.start, it.end).startMin === n.startMin)) {
deduped += 1; continue;
}
added.push(makeStep({ id: uid('p'), pillar: meta.pillar, synergyPillars: meta.synergyPillars || [], day: n.day, start: n.start, end: n.end, goal: meta.goal, recurring: Boolean(meta.recurring), protected: Boolean(meta.protected), ru: clean.slice(0, 200), en: clean.slice(0, 200), delegate: meta.delegate }));
}
return { added, deduped };
}
const extractFirstName = (s) => String(s || '').replace(/^Dr\.\s+/i, '').split(/[,\s·]+/)[0].trim() || 'Lady Zi';
function buildDailyCoachResponse(rawText, energyLevel = 'steady', lang = 'ru', firstName = 'Анна', existingItems = [], opts = {}) {
const eKey = ENERGIES.includes(energyLevel) ? energyLevel : 'steady';
const cyclePhase = CYCLES.includes(opts.cyclePhase) ? opts.cyclePhase : 'rise';
const restorePref = RESTORES.includes(opts.restorePref) ? opts.restorePref : 'tea';
const ritualMode = opts.ritualMode === 'evening' ? 'evening' : 'morning';
const isSoft = cyclePhase === 'sensitive' || cyclePhase === 'rest';
const isEn = lang === 'en';
const t = I18N[lang] || I18N.ru;
const anchor = restoreTextOf(t, restorePref, opts.supportMode);
const { conflicts } = detectTimeOverlaps(existingItems);
const trimmed = String(rawText || '').trim();
const selfTxt = (fb) => (!opts.restorePref ? fb : isEn
? `Gift yourself ${anchor}.${isSoft ? ' Honor your gentle rhythm with earlier sleep.' : ''}`
: `Подари себе ${anchor}.${isSoft ? ' В дни чуткости ложись спать пораньше.' : ''}`);
const activeChIds = normalizeLifeChapters(opts.lifeChapters, opts.lifeChapter);
const hasP = opts.hasPartner !== false && !activeChIds.some((k) => k === 'fresh_divorce' || k === 'solo_mom');
const famFb = (b) => (!hasP ? (isEn ? 'Send a warm note to your best friend or loved ones tonight.' : 'Отправить тёплую весточку близкой подруге или родным.') : b.family);
const fd = getFloUpgradeData(lang);
const pickedChs = activeChIds.map((id) => fd.lifeChapters.find((c) => c.id === id)).filter(Boolean);
const chMeta = pickedChs[0] || fd.lifeChapters.find((c) => c.id === 'steady_life');
const symToday = opts.checkin && opts.checkin.date === opts.todayIso && Array.isArray(opts.checkin.symptoms) ? opts.checkin.symptoms : [];
const firstSym = symToday.length ? fd.symptoms.find((s) => s.id === symToday[0]) : null;
if (!trimmed) {
const isLowMode = pickedChs.some((c) => ['grief_loss', 'health_recovery', 'acute_burnout'].includes(c.id));
const hasHarmony = pickedChs.some((c) => c.tier === 'harmony');
const hasChallenge = pickedChs.some((c) => c.tier === 'transition' || c.tier === 'crisis');
const isAllHarmony = pickedChs.length > 0 && pickedChs.every((c) => c.tier === 'harmony');
const eff = isLowMode ? 'low' : isSoft && eKey === 'high' ? 'steady' : eKey;
const base = t.coachDefaults[eff];
const useCh = pickedChs.length > 0;
const cNote = String(opts.customLifeNote || '').trim();
const pickByPrio = (order) => { for (const k of order) { const hit = pickedChs.find((c) => c.id === k); if (hit) return hit; } return pickedChs[0]; };
const lcFirst = (s) => { const x = String(s || ''); return x ? x[0].toLowerCase() + x.slice(1) : x; };
const ucFirst = (s) => { const x = String(s || ''); return x ? x[0].toUpperCase() + x.slice(1) : x; };
const selfCh = useCh ? pickByPrio(['grief_loss', 'health_recovery', 'acute_burnout', 'exam_session', 'parallel_study', 'fresh_divorce', 'solo_mom', 'self_renewal', 'love_bloom']) : null;
const famChs = pickedChs.filter((c) => c.block === 'family');
const famCh = useCh ? (famChs[0] || pickByPrio(['exam_session', 'back_to_work', 'grief_loss', 'acute_burnout'])) : null;
const famBlend = famChs.length >= 2 ? `${famChs[0].family.replace(/\.$/, '')} · ${ucFirst(famChs[1].family)}` : (famCh ? famCh.family : famFb(base));
const hasWorkCh = pickedChs.some((c) => c.block === 'work'), hasStudyCh = pickedChs.some((c) => c.block === 'study');
const workCh = useCh ? (pickedChs.find((c) => c.block === 'study') || pickedChs.find((c) => c.block === 'work') || pickedChs[0]) : null;
const baseSelf = selfCh ? selfCh.self : selfTxt(base.self);
function shortWords(raw, maxLen = 18) {
const clean = ucFirst(String(raw || '').replace(/^Только что\s+/i, '').replace(/^Just\s+/i, '').split(/[/:(,]/)[0].trim());
if (clean.length <= maxLen) return clean;
const words = clean.split(/\s+/);
let out = words[0];
for (let i = 1; i < words.length; i += 1) {
if ((`${out} ${words[i]}`).length > maxLen) break;
out += ` ${words[i]}`;
}
return out;
}
const multiLead = isAllHarmony ? t.lifeHarmonyMultiPrefix : (hasHarmony && hasChallenge) ? t.lifeMixedMultiPrefix : t.lifeMultiPrefix;
const empCore = !useCh ? `${firstName}, ${ritualMode === 'evening' ? t.eveningEmpathy : base.empathy}`
: pickedChs.length >= 2
? `${firstName}, ${lcFirst(multiLead)} (${pickedChs.map((c) => shortWords(c.title, 26)).join(' · ')}). ${ucFirst(selfCh.empathy)}`
: `${firstName}, ${lcFirst(chMeta.empathy)}`;
return {
energy: eff, cyclePhase, ritualMode, protectLoad: (isSoft || isLowMode || pickedChs.length >= 2) && conflicts.length > 0,
empathy: cNote ? `${empCore} («${cNote}»)` : empCore,
focus: {
self: firstSym ? `${baseSelf} (${firstSym.label}: ${firstSym.insight})` : baseSelf,
family: famBlend,
work: hasWorkCh && hasStudyCh ? t.lifeWorkStudyBlend : workCh ? workCh.work : isSoft && conflicts.length > 0 ? (isEn ? 'Gentle care: clear your clash in 1 tap and delegate to AI.' : 'Бережная защита: разведи накладку в 1 касание и отдай рутину ИИ.') : base.work
},
suggestedScenario: (eff === 'low' || isSoft) ? (hasP ? 'sos_husband' : 'friend_warmth') : (hasP ? 'partner' : 'friend_warmth'), added: []
};
}
const low = trimmed.toLowerCase();
const isTired = /устал|сил нет|выгор|тревож|вин[аы]|тяжел|одна|голове|exhaust|tired|overwhelm|anxi|guilt|alone/i.test(low);
const hasKids = /дет|школ|урок|сын|доч|олимпиад|круж|kid|school|homework|son|daughter/i.test(low);
const hasClash = /звонок|созвон|аврал|пересеч|поверх|четверг|суббот|call|clash|overlap|work/i.test(low);
const parsed = parseChaosText(trimmed, existingItems);
const nextE = isTired ? 'low' : eKey;
const base = t.coachDefaults[nextE];
const empathy = isTired ? `${firstName}, ${t.coachDefaults.low.empathy}`
: hasKids ? (isEn ? `${firstName}, your care for your kids is full of love — separate logistics from evening warmth.` : `${firstName}, тревога за детей — от большой любви: логистику делим с семьёй, а вечером дарим тепло.`)
: (isEn ? `${firstName}, everything is safely placed on your canvas — keep just 3 calm anchors.` : `${firstName}, всё бережно выгружено на полотно — оставляем 3 спокойные опоры дня.`);
return {
energy: nextE, cyclePhase, ritualMode, protectLoad: isSoft && (hasClash || conflicts.length > 0), empathy,
focus: {
self: selfTxt(base.self),
family: hasKids ? (isEn ? 'Send your child a warm note without homework talk.' : 'Отправить ребёнку тёплую карточку без контроля уроков.') : famFb(base),
work: hasClash ? (isEn ? 'Clear overlapping calls in 1 tap and let AI prep the brief.' : 'Развести накладки в 1 касание, а сводку поручить ИИ.') : base.work
},
suggestedScenario: isTired ? (hasP ? 'sos_husband' : 'friend_warmth') : hasKids ? 'kids' : hasClash ? 'boundary' : (hasP ? 'partner' : 'friend_warmth'),
added: parsed.added
};
}
function buildStoryCardSpec(prof, palette = 'rose', lang = 'ru', customQuote = '') {
const pal = PALETTES.includes(palette) ? palette : 'rose';
const t = I18N[lang] || I18N.ru;
const [bgTop, bgBot, ink, muted, accent, soft, pillInk] = STORY_THEMES[pal];
const fn = extractFirstName(lang === 'en' ? prof.ownerEn : prof.ownerRu);
const eKey = ENERGIES.includes(prof.energy) ? prof.energy : 'steady';
const cKey = CYCLES.includes(prof.cyclePhase) ? prof.cyclePhase : 'rise';
const harmony = computeHarmonyScore(prof.items || [], detectTimeOverlaps(prof.items || []).conflicts.length);
const defQ = lang === 'en' ? '“My calm rhythm today: personal energy, family warmth, and work in harmony.”' : '«Мой бережный ритм сегодня: тишина для себя, тепло семьи и дело без выгорания».';
return {
width: 1080, height: 1350, palette: pal, colors: { bgTop, bgBot, card: '#ffffff', ink, muted, accent, soft, pillInk },
kicker: `LADY ZI · ${fn.toUpperCase()}`,
quote: String(customQuote || defQ).trim().slice(0, 260),
rhythmPill: `${eKey === 'low' ? t.energyLow : eKey === 'high' ? t.energyHigh : t.energySteady} · ${t.cyclePhases[cKey]}`,
gentlePill: t.gentleDaysLabel(Math.max(1, Number(prof.gentleDays) || 1)),
harmonyPill: `${t.harmonyScoreLabel}: ${harmony}/100`,
footer: `Lady Zi · ${t.storyCardFooter}`
};
}
function applyQuickOnboarding(appState, opts = {}) {
const presets = buildProfilePresets();
const b = sanitizeProfileData(presets.personal_clean, presets.personal_clean);
const name = String(opts.name || 'Анна').trim().slice(0, 60) || 'Анна';
const pain = PAINS.includes(opts.pain) ? opts.pain : 'overload';
const restorePref = RESTORES.includes(opts.restorePref) ? opts.restorePref : 'tea';
const lifeChapters = normalizeLifeChapters(opts.lifeChapters, opts.lifeChapter);
const lifeChapter = lifeChapters[0] || 'steady_life';
const bodyStages = normalizeBodyStages(opts.bodyStages, opts.bodyStage, opts.trackCycle);
const bodyStage = bodyStages.find((k) => k !== 'cycle') || bodyStages[0] || 'cycle';
const hasPartner = lifeChapters.some((k) => k === 'fresh_divorce' || k === 'solo_mom') ? false : opts.hasPartner !== false;
const hasKids = lifeChapters.some((k) => ['solo_mom', 'back_to_work', 'baby_expecting', 'family_joy'].includes(k)) || bodyStages.includes('postpartum') ? true : opts.hasKids !== false;
const trackCycle = bodyStages.includes('biorhythm') ? false : opts.trackCycle !== false;
const bpOnb = parseBirthParts(opts.birthDate || '');
const birthDate = bpOnb ? bpOnb.iso : '';
const detZk = bpOnb ? zodiacFromMonthDay(bpOnb.month, bpOnb.day) : '';
const detAg = bpOnb ? ageGroupFromBirthDate(bpOnb.iso) : '';
const country = COUNTRIES.includes(opts.country) ? opts.country : detectCountryFromTimezone();
const ageGroup = detAg || (AGE_GROUPS.includes(opts.ageGroup) ? opts.ageGroup : '30_39');
const tradition = TRADITIONS.includes(opts.tradition) ? opts.tradition : COUNTRY_DEFAULTS[country] || 'secular';
const supportMode = SUPPORTS.includes(opts.supportMode) ? opts.supportMode : 'kin';
const workMode = WORK_MODES.includes(opts.workMode) ? opts.workMode : opts.isBusiness ? 'business' : opts.isWorking === false ? 'home' : 'career';
const famH = opts.familyHealth !== false;
const enableMystic = opts.enableMystic !== undefined ? Boolean(opts.enableMystic) : tradition !== 'friday';
const zodiacSign = detZk || (ZODIAC_KEYS.includes(opts.zodiacSign) ? opts.zodiacSign : 'libra');
const zodiacChosen = Boolean(detZk || opts.zodiacChosen || (opts.zodiacSign && !opts.zodiacAutoDefault));
const healthOpts = { me: true, kids: Boolean(famH && hasKids), partner: Boolean(famH && hasPartner), parents: Boolean(famH && opts.hasParents) };
Object.assign(b, { ownerRu: name, ownerEn: name, birthDate, workMode, bodyStage, bodyStages, lifeChapter, lifeChapters, hasPartner, hasKids, trackCycle, country, ageGroup, tradition, supportMode, enableMystic, zodiacSign, zodiacChosen, storyOrder: [...ALL_STORY_KEYS], storyItems: ['wish', ...(enableMystic ? ['horo', 'tarot'] : []), 'spark', ...(hasPartner ? ['partner'] : []), 'health'], healthOpts, pain, restorePref, energy: lifeChapters.some((k) => ['grief_loss', 'health_recovery', 'acute_burnout'].includes(k)) || pain === 'overload' || pain === 'noself' ? 'low' : 'steady' });
b.team.ru.partner = hasPartner ? 'Муж и семья' : 'Подруга и близкие';
b.team.en.partner = hasPartner ? 'Husband & Family' : 'Best Friend & Kin';
if (supportMode === 'kin') { b.team.ru.caregiver = I18N.ru.kinHelperLabel; b.team.en.caregiver = I18N.en.kinHelperLabel; }
if (tradition === 'friday') {
const trIt = b.items.find((i) => i.id === 'c2');
if (trIt) Object.assign(trIt, { day: 'FRI', ru: 'Благословенная пятница: семейный обед и тепло близких', en: 'Blessed Friday family meal & closeness' });
}
if (!hasPartner) b.items = b.items.filter((i) => i.id !== 'c3');
if (hasKids) b.items.push(makeStep({ id: 'onb_kids', pillar: 'family.kids', synergyPillars: ['self.soul'], day: 'WED', start: '20:00', end: '20:40', goal: 'mind', recurring: true, protected: true, ru: 'Тёплый вечерний разговор или чтение с детьми', en: 'Warm evening story & talk with kids', delegate: 'me' }));
if (opts.hasParents) b.items.push(makeStep({ id: 'onb_parents', pillar: 'family.parents', day: 'THU', start: '11:00', end: '12:00', goal: 'body', recurring: true, protected: true, ru: 'Звонок заботы старшим родителям', en: 'Warm check-in call with aging parents', delegate: 'caregiver' }));
appState.profiles.personal_clean = b;
appState.activeProfileId = 'personal_clean';
appState.onboardingDone = true;
return appState;
}
const activateTrialSubscription = (appState, planId = 'yearly') => {
appState.subscription = { trialActive: true, plan: planId === 'monthly' ? 'monthly' : 'yearly', activatedAt: '2026-12-12' };
return appState;
};
function rolloverWeekItems(items) {
const nextItems = [];
let archivedOneOffs = 0, refreshedRituals = 0;
for (const it of items) {
if (it.recurring) { if (it.done) refreshedRituals += 1; nextItems.push({ ...it, done: false }); }
else if (it.done) archivedOneOffs += 1;
else nextItems.push({ ...it });
}
return { nextItems, archivedOneOffs, refreshedRituals };
}
const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const unescIcs = (s) => String(s || '').replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
function generateIcsContent(items, lang = 'ru', ownerName = 'Lady Zi', refDate = new Date()) {
const t = I18N[lang] || I18N.ru;
const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
const mon = new Date(base);
mon.setDate(base.getDate() + (base.getDay() === 0 ? -6 : 1 - base.getDay()));
const fmt = (d, hm) => `${String(d.getFullYear()).padStart(4, '0')}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${hm.replace(':', '')}00`;
const dIdx = { MON: 0, TUE: 1, WED: 2, THU: 3, FRI: 4, SAT: 5, SUN: 6 };
const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jupiter Group//Lady Zi v6.0//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${escIcs('Lady Zi — ' + ownerName)}`];
for (const it of items) {
const exactDt = it.dateIso ? isoToLocalDate(it.dateIso) : null;
if (it.done || (!exactDt && !(it.day in dIdx))) continue;
const effDay = exactDt ? weekdayOfIso(it.dateIso) : it.day;
const n = normalizeInterval(effDay, it.start || '10:00', it.end || '11:00');
if (n.startMin === null) continue;
const ev = exactDt || new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + dIdx[it.day]);
const pfx = t.contourShort[it.pillar.split('.')[0]] || 'Lady Zi';
const note = lang === 'en' ? it.noteEn || it.noteRu || '' : it.noteRu || it.noteEn || '';
lines.push('BEGIN:VEVENT', `UID:${escIcs(it.id)}@lady-zi.jupiter`, 'DTSTAMP:20261212T080000Z', `DTSTART:${fmt(ev, n.start)}`, `DTEND:${fmt(ev, n.end)}`, `SUMMARY:${escIcs(`[${pfx}] ${lang === 'en' ? it.en : it.ru}`)}`, `DESCRIPTION:${escIcs([t.goalShort[it.goal] || '', note].filter(Boolean).join(' — '))}`);
if (it.recurring) lines.push('RRULE:FREQ=WEEKLY');
if (it.protected || exactDt) lines.push('BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${escIcs(lang === 'en' ? it.en : it.ru)}`, 'END:VALARM');
lines.push('END:VEVENT');
}
lines.push('END:VCALENDAR');
return lines.join('\r\n') + '\r\n';
}
function buildGoogleCalendarUrl(it, lang = 'ru', fallbackDateIso = '') {
const dt = isoToLocalDate(it.dateIso || fallbackDateIso) || new Date();
const dk = weekdayOfIso(localIsoOf(dt)) || 'MON';
const n = normalizeInterval(dk, it.start || '10:00', it.end || '11:00');
const fmt = (d, hm) => `${String(d.getFullYear()).padStart(4, '0')}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${(hm || '10:00').replace(':', '')}00`;
const ttl = lang === 'en' ? (it.en || it.ru) : (it.ru || it.en);
const nt = lang === 'en' ? (it.noteEn || it.noteRu || '') : (it.noteRu || it.noteEn || '');
const u = new URL('https://calendar.google.com/calendar/render');
u.searchParams.set('action', 'TEMPLATE');
u.searchParams.set('text', ttl);
u.searchParams.set('dates', `${fmt(dt, n.start)}/${fmt(dt, n.end)}`);
if (nt) u.searchParams.set('details', nt);
if (it.recurring) u.searchParams.set('recur', 'RRULE:FREQ=WEEKLY');
return u.toString();
}
function parseIcsEvents(icsText = '') {
const unfolded = String(icsText || '').replace(/\r?\n[ \t]/g, '');
const blocks = unfolded.split(/BEGIN:VEVENT/i).slice(1);
const out = [];
for (const blk of blocks) {
const body = blk.split(/END:VEVENT/i)[0] || '';
const getProp = (name) => {
const m = body.match(new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, 'im'));
return m ? unescIcs(m[1].trim()) : '';
};
const rawSum = getProp('SUMMARY').replace(/^\[[^\]]+\]\s*/, '').trim();
if (rawSum.length < 2) continue;
const dtStart = getProp('DTSTART'), dtEnd = getProp('DTEND'), desc = getProp('DESCRIPTION').slice(0, 220);
const rrule = getProp('RRULE');
const dm = dtStart.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
if (!dm) continue;
const dateIso = `${dm[1]}-${dm[2]}-${dm[3]}`, dk = weekdayOfIso(dateIso) || 'MON';
const start = dm[4] ? `${dm[4]}:${dm[5]}` : '10:00';
const em = dtEnd.match(/T(\d{2})(\d{2})/);
const end = em ? `${em[1]}:${em[2]}` : '';
const n = normalizeInterval(dk, start, end);
const cls = classifyStreamChunk(rawSum);
const isRec = /FREQ=WEEKLY/i.test(rrule);
out.push(makeStep({
id: uid('ics'), pillar: cls.pillar, synergyPillars: cls.synergyPillars || [],
day: n.day, dateIso: isRec ? '' : dateIso, start: dm[4] ? n.start : '', end: dm[4] ? n.end : '',
goal: cls.goal, recurring: isRec, protected: Boolean(cls.protected),
ru: rawSum.slice(0, 200), en: rawSum.slice(0, 200), noteRu: desc, noteEn: desc, delegate: cls.delegate
}));
}
return out;
}
function sanitizeItem(raw) {
if (!raw || typeof raw !== 'object') return null;
const pillar = PILLAR_KEYS.includes(raw.pillar) ? raw.pillar : 'work.projects';
const rawIso = isoToLocalDate(raw.dateIso) ? String(raw.dateIso) : '';
const baseDay = rawIso ? weekdayOfIso(rawIso) : (DAYS.includes(raw.day) ? raw.day : 'FLEX');
const n = normalizeInterval(baseDay, String(raw.start || ''), String(raw.end || ''));
const ru = String(raw.ru || raw.en || '').trim().slice(0, 200);
const en = String(raw.en || raw.ru || '').trim().slice(0, 200);
if (!ru && !en) return null;
return makeStep({
id: String(raw.id || uid('imp')).slice(0, 48), pillar,
synergyPillars: Array.isArray(raw.synergyPillars) ? raw.synergyPillars.filter((pk) => PILLAR_KEYS.includes(pk) && pk !== pillar).slice(0, 4) : [],
day: n.day, dateIso: Boolean(raw.recurring) ? '' : rawIso, start: n.start, end: n.end, goal: GOALS.includes(raw.goal) ? raw.goal : 'path',
recurring: Boolean(raw.recurring), protected: Boolean(raw.protected), ru: ru || en, en: en || ru,
noteRu: String(raw.noteRu || '').slice(0, 240), noteEn: String(raw.noteEn || '').slice(0, 240),
delegate: DELEGATES.includes(raw.delegate) ? raw.delegate : 'me', done: Boolean(raw.done)
});
}
function sanitizeProfileData(raw, fb) {
if (!raw || typeof raw !== 'object') return structuredClone(fb);
const items = Array.isArray(raw.items) ? raw.items.map(sanitizeItem).filter(Boolean).slice(0, 200) : structuredClone(fb.items);
const strategyGoals = GOALS.map((gid) => {
const fbg = fb.strategyGoals.find((g) => g.id === gid);
const s = Array.isArray(raw.strategyGoals) ? raw.strategyGoals.find((g) => g && g.id === gid) : null;
if (!s) return structuredClone(fbg);
return { id: gid, soul: gid === 'soul', kickerRu: String(s.kickerRu || fbg.kickerRu).slice(0, 90), kickerEn: String(s.kickerEn || fbg.kickerEn).slice(0, 90), membersRu: String(s.membersRu || fbg.membersRu).slice(0, 160), membersEn: String(s.membersEn || fbg.membersEn).slice(0, 160), titleRu: String(s.titleRu || fbg.titleRu).slice(0, 140), titleEn: String(s.titleEn || fbg.titleEn).slice(0, 140), horizonRu: String(s.horizonRu || fbg.horizonRu).slice(0, 460), horizonEn: String(s.horizonEn || fbg.horizonEn).slice(0, 460) };
});
const cpT = (l) => { const s = (raw.team && raw.team[l]) || fb.team[l], out = {}; for (const k of DELEGATES) out[k] = String(s[k] || fb.team[l][k]).slice(0, 70); return out; };
const defCountry = COUNTRIES.includes(raw.country) ? raw.country : fb.country || detectCountryFromTimezone();
const hoRaw = raw.healthOpts && typeof raw.healthOpts === 'object' ? raw.healthOpts : {};
const hdRaw = raw.healthDone && typeof raw.healthDone === 'object' ? raw.healthDone : {};
const bpSan = parseBirthParts(raw.birthDate || fb.birthDate || '');
return {
id: fb.id, labelRu: fb.labelRu, labelEn: fb.labelEn,
ownerRu: String(raw.ownerRu || fb.ownerRu).slice(0, 90), ownerEn: String(raw.ownerEn || fb.ownerEn).slice(0, 90),
workMode: WORK_MODES.includes(raw.workMode) ? raw.workMode : fb.workMode || 'business',
hasPartner: raw.hasPartner !== undefined ? Boolean(raw.hasPartner) : fb.hasPartner !== false,
hasKids: raw.hasKids !== undefined ? Boolean(raw.hasKids) : fb.hasKids !== false,
trackCycle: raw.trackCycle !== undefined ? Boolean(raw.trackCycle) : fb.trackCycle !== false,
country: defCountry,
ageGroup: AGE_GROUPS.includes(raw.ageGroup) ? raw.ageGroup : fb.ageGroup || '40_49',
tradition: TRADITIONS.includes(raw.tradition) ? raw.tradition : fb.tradition || COUNTRY_DEFAULTS[defCountry] || 'secular',
supportMode: SUPPORTS.includes(raw.supportMode) ? raw.supportMode : fb.supportMode || 'helpers',
enableMystic: raw.enableMystic !== undefined ? Boolean(raw.enableMystic) : fb.enableMystic !== false,
calendarSyncEnabled: Boolean(raw.calendarSyncEnabled),
birthDate: bpSan ? bpSan.iso : '',
zodiacSign: bpSan ? zodiacFromMonthDay(bpSan.month, bpSan.day) : (ZODIAC_KEYS.includes(raw.zodiacSign) ? raw.zodiacSign : fb.zodiacSign || 'libra'),
zodiacChosen: Boolean(bpSan || raw.zodiacChosen),
wishIdx: Math.max(0, Math.trunc(Number(raw.wishIdx) || 0)),
storyOrder: Array.isArray(raw.storyOrder) ? [...new Set([...raw.storyOrder.filter((k) => ALL_STORY_KEYS.includes(k)), ...ALL_STORY_KEYS])] : [...ALL_STORY_KEYS],
storyItems: Array.isArray(raw.storyItems) ? raw.storyItems.filter((k) => ALL_STORY_KEYS.includes(k)) : null,
tarotMode: raw.tarotMode === 'daily' ? 'daily' : 'drum',
tarotCardIdx: Number.isInteger(raw.tarotCardIdx) && raw.tarotCardIdx >= 0 && raw.tarotCardIdx < 22 ? raw.tarotCardIdx : -1,
tarotDate: String(raw.tarotDate || '').slice(0, 16),
bodyStages: normalizeBodyStages(raw.bodyStages, raw.bodyStage || fb.bodyStage, raw.trackCycle),
bodyStage: normalizeBodyStages(raw.bodyStages, raw.bodyStage || fb.bodyStage, raw.trackCycle).find((k) => k !== 'cycle') || normalizeBodyStages(raw.bodyStages, raw.bodyStage || fb.bodyStage, raw.trackCycle)[0] || 'cycle',
lifeChapters: normalizeLifeChapters(raw.lifeChapters, raw.lifeChapter || fb.lifeChapter),
lifeChapter: normalizeLifeChapters(raw.lifeChapters, raw.lifeChapter || fb.lifeChapter)[0] || 'steady_life',
customLifeNote: String(raw.customLifeNote || '').trim().slice(0, 160),
checkin: {
date: String(raw.checkin?.date || '').slice(0, 16),
symptoms: Array.isArray(raw.checkin?.symptoms) ? raw.checkin.symptoms.map((x) => String(x).slice(0, 24)).slice(0, 10) : [],
sleep: String(raw.checkin?.sleep || '7_8').slice(0, 12),
water: Math.max(0, Math.min(14, Number(raw.checkin?.water ?? 5) || 5))
},
healthOpts: { me: hoRaw.me !== false, kids: Boolean(hoRaw.kids), partner: Boolean(hoRaw.partner), parents: Boolean(hoRaw.parents) },
healthDone: { me: Boolean(hdRaw.me), kids: Boolean(hdRaw.kids), partner: Boolean(hdRaw.partner), parents: Boolean(hdRaw.parents) },
energy: ENERGIES.includes(raw.energy) ? raw.energy : fb.energy || 'steady',
cyclePhase: CYCLES.includes(raw.cyclePhase) ? raw.cyclePhase : fb.cyclePhase || 'rise',
restorePref: RESTORES.includes(raw.restorePref) ? raw.restorePref : fb.restorePref || 'tea',
gentleDays: Math.max(0, Math.min(99999, Number(raw.gentleDays ?? fb.gentleDays ?? 1) || 1)),
lastGentleToken: String(raw.lastGentleToken || '').slice(0, 64),
dayClosedDate: String(raw.dayClosedDate || '').slice(0, 16),
pain: PAINS.includes(raw.pain) ? raw.pain : fb.pain || 'overload',
archivedWins: Math.max(0, Math.min(9999, Number(raw.archivedWins) || 0)),
bonusHours: Math.max(0, Math.min(500, Number(raw.bonusHours) || 0)),
team: { ru: cpT('ru'), en: cpT('en') }, strategyGoals, items
};
}
function buildDefaultAppState() {
const presets = buildProfilePresets(), profiles = {};
for (const k of Object.keys(presets)) profiles[k] = sanitizeProfileData(presets[k], presets[k]);
return { version: 6, v8Rose: true, lang: 'ru', palette: 'rose', ritualMode: 'auto', sparkIndex: 0, activeProfileId: 'brics_zinaida', timelineView: 'grid', onboardingDone: false, subscription: { trialActive: false, plan: 'yearly', activatedAt: '' }, diagAnswers: { q_ai: 4, q_strategy: 4, q_soul: 4, q_care: 4, q_income: 4 }, profiles };
}
function validateImportedState(raw) {
if (!raw || typeof raw !== 'object') return null;
const presets = buildProfilePresets(), b = buildDefaultAppState();
if (raw.lang === 'en' || raw.lang === 'ru') b.lang = raw.lang;
if (PALETTES.includes(raw.palette)) b.palette = raw.palette;
b.v8Rose = Boolean(raw.v8Rose);
if (['auto', 'morning', 'evening'].includes(raw.ritualMode)) b.ritualMode = raw.ritualMode;
b.sparkIndex = Math.max(0, Math.trunc(Number(raw.sparkIndex) || 0));
if (raw.timelineView === 'list' || raw.timelineView === 'grid') b.timelineView = raw.timelineView;
if (raw.activeProfileId && presets[raw.activeProfileId]) b.activeProfileId = raw.activeProfileId;
b.onboardingDone = Boolean(raw.onboardingDone);
if (raw.subscription && typeof raw.subscription === 'object') b.subscription = { trialActive: Boolean(raw.subscription.trialActive), plan: raw.subscription.plan === 'monthly' ? 'monthly' : 'yearly', activatedAt: String(raw.subscription.activatedAt || '').slice(0, 24) };
if (raw.diagAnswers && typeof raw.diagAnswers === 'object') for (const qk of QUIZ_KEYS) { const v = Number(raw.diagAnswers[qk]); if (v >= 1 && v <= 4) b.diagAnswers[qk] = Math.round(v); }
if (raw.circle && typeof raw.circle === 'object') b.circle = { maskIdx: Math.max(0, Number(raw.circle.maskIdx) || 0) % 8, mode: ['rooms', 'pair', 'beacon'].includes(raw.circle.mode) ? raw.circle.mode : 'rooms', roomId: String(raw.circle.roomId || 'overload').slice(0, 24), pairIdx: Math.max(1, Number(raw.circle.pairIdx) || 1) % 7 || 1, turnCount: Math.max(0, Number(raw.circle.turnCount) || 0), hugs: typeof raw.circle.hugs === 'object' && raw.circle.hugs ? raw.circle.hugs : {}, votes: typeof raw.circle.votes === 'object' && raw.circle.votes ? raw.circle.votes : {}, hiddenMsgs: typeof raw.circle.hiddenMsgs === 'object' && raw.circle.hiddenMsgs ? raw.circle.hiddenMsgs : {}, blockedAuthors: typeof raw.circle.blockedAuthors === 'object' && raw.circle.blockedAuthors ? raw.circle.blockedAuthors : {}, posts: typeof raw.circle.posts === 'object' && raw.circle.posts ? raw.circle.posts : {}, beacons: Array.isArray(raw.circle.beacons) ? raw.circle.beacons.slice(0, 20) : [] };
if (raw.profiles && typeof raw.profiles === 'object') { for (const k of Object.keys(presets)) if (raw.profiles[k]) b.profiles[k] = sanitizeProfileData(raw.profiles[k], presets[k]); return b; }
if (Array.isArray(raw.items)) { b.profiles[b.activeProfileId] = sanitizeProfileData(raw, presets[b.activeProfileId]); return b; }
return null;
}
const ENGINE = { parseMinutes, formatMinutes, normalizeInterval, weekDatesForOffset, itemMatchesDate, buildGoogleCalendarUrl, parseIcsEvents, detectCircadianMode, detectCountryFromTimezone, detectLifeChapterFromText, detectLifeChaptersFromText, parseBirthParts, zodiacFromBirthDate, ageGroupFromBirthDate, parseOnboardingBio, buildFamilyHealthCards, buildDailyHoroscope, buildTarotCard, getTarotDeckMeta, pickDailyTarotIdx, getCircleInitData, recordGentleAction, getConnectionSparks, getContextualViralCards, buildPersonalMemorySummary, buildStoryCardSpec, detectTimeOverlaps, computePillarTrafficLights, getItemSynergies, evaluateCanvasSpotlight, findFreeSlotForWork, resolveFirstOverlap, resolveAllOverlaps, computeReclaimedHours, computeHarmonyScore, parseChaosText, extractFirstName, buildDailyCoachResponse, applyQuickOnboarding, activateTrialSubscription, rolloverWeekItems, generateIcsContent, validateImportedState, buildDefaultAppState };
if (typeof window !== 'undefined') window.LADY_ZI_ENGINE = ENGINE;
if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
if (typeof document === 'undefined') return;
const $ = (id) => document.getElementById(id);
const click = (id, fn) => $(id).addEventListener('click', fn);
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined && txt !== null) e.textContent = txt; return e; };
const mkBtn = (cls, txt, fn, aria) => { const b = mk('button', cls, txt); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; };
const svgEl = (tag, attrs = {}, txt) => { const e = document.createElementNS(SVG_NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); if (txt) e.textContent = txt; return e; };
const setTexts = (map) => { for (const [id, val] of Object.entries(map)) $(id).textContent = val; };
const bindT = (t, ids) => { for (const id of ids) $(id).textContent = t[id]; };
const downloadBlob = (blob, name) => { const u = URL.createObjectURL(blob), a = mk('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(u); };
const renderChoiceList = (cid, rowCls, type, name, pfx, items, isChk, onChg) => {
const wrap = $(cid); wrap.replaceChildren();
for (const opt of items) {
const row = mk('div', rowCls), id = `${pfx}_${String(opt.val).replace('.', '_')}`, inp = mk('input'), lbl = mk('label', '', opt.label);
inp.type = type; inp.name = name; inp.id = id; inp.value = String(opt.val); inp.checked = Boolean(isChk(opt.val));
if (onChg) inp.addEventListener('change', () => onChg(opt.val));
lbl.htmlFor = id; row.append(inp, lbl); wrap.appendChild(row);
}
};
const todayIso = () => new Date().toISOString().slice(0, 10);
let state = (() => {
try {
const r = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
if (r) {
const parsed = validateImportedState(JSON.parse(r)) || buildDefaultAppState();
if (!parsed.v8Rose) { parsed.palette = 'rose'; parsed.v8Rose = true; localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed)); }
return parsed;
}
} catch (_) {}
return buildDefaultAppState();
})();
let activeLens = 'all', hoverTrace = null, searchQuery = '', statusFilter = 'all', lastParsedBatch = null, lastStatusBuilder = null, lastCoachOverride = null, breathTimer = null, tarotSpinTimer = null, isTarotSpinning = false;
let currentShareContext = { taskText: '', slotLabel: '', scenario: 'sos_husband', customQuote: '' };
const tgWebApp = window.Telegram?.WebApp || null;
try { tgWebApp?.ready(); tgWebApp?.expand(); } catch (_) {}
const saveState = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };
const activeProfile = () => state.profiles[state.activeProfileId] || state.profiles.brics_zinaida;
const getT = () => I18N[state.lang] || I18N.ru;
const getTeam = () => {
const p = activeProfile(), t = getT(), base = p.team?.[state.lang] || t.delegatesDefault;
return p.supportMode === 'kin' ? { ...base, caregiver: t.kinHelperLabel } : base;
};
const activeChaptersOf = (p = activeProfile()) => normalizeLifeChapters(p.lifeChapters, p.lifeChapter);
const profOpts = (p = activeProfile()) => ({ hasPartner: p.hasPartner !== false && !activeChaptersOf(p).some((k) => k === 'fresh_divorce' || k === 'solo_mom'), hasKids: p.hasKids !== false });
const qVal = (n, fb = '') => document.querySelector(`input[name="${n}"]:checked`)?.value || fb;
const fillSel = (id, obj, val) => { const s = $(id); s.replaceChildren(); for (const [k, l] of Object.entries(obj)) { const o = mk('option', '', l); o.value = k; s.appendChild(o); } if (val) s.value = val; return s; };
const getRitualMode = () => (state.ritualMode === 'morning' || state.ritualMode === 'evening' ? state.ritualMode : detectCircadianMode());
const titleOf = (it) => (state.lang === 'en' ? it.en : it.ru);
const noteOf = (it) => (state.lang === 'en' ? it.noteEn || it.noteRu || '' : it.noteRu || it.noteEn || '');
const ownerOf = (p = activeProfile()) => (state.lang === 'en' ? p.ownerEn : p.ownerRu);
const getPillarMeta = (pk) => {
const t = getT(), raw = t.pillars[pk], prof = activeProfile();
if (!raw) return { kicker: pk, name: pk, desc: '', soul: false };
if (pk.startsWith('work.')) return raw[prof.workMode] || raw.business;
const tm = t.traditionMeta?.[prof.tradition];
if (tm && pk === 'self.soul') return { ...raw, name: tm.soulName, desc: tm.soulDesc };
if (tm && pk === 'family.traditions') return { ...raw, name: tm.famName, desc: tm.famDesc };
return raw;
};
const formatSlotBadge = (it) => {
const d = getT().daysShort[it.day] || it.day;
return it.day === 'FLEX' || !it.start ? d : it.end ? `${d} ${it.start}–${it.end}` : `${d} ${it.start}`;
};
const announceStatus = (fn) => { lastStatusBuilder = typeof fn === 'function' ? fn : () => String(fn || ''); const el = $('liveStatus'); if (el) el.textContent = lastStatusBuilder(getT()); };
const metaCS = document.querySelector('meta[name="color-scheme"]');
const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
const applyCS = (v) => { metaCS.content = v === 'light' || v === 'dark' ? v : 'light dark'; };
click('themeBtn', () => {
let st = null; try { st = localStorage.getItem('color-scheme'); } catch (_) {}
const cur = st === 'light' || st === 'dark' ? st : sysDark.matches ? 'dark' : 'light';
const next = cur === 'dark' ? 'light' : 'dark';
try { if (next === (sysDark.matches ? 'dark' : 'light')) { localStorage.removeItem('color-scheme'); applyCS(null); } else { localStorage.setItem('color-scheme', next); applyCS(next); } } catch (_) { applyCS(next); }
});
window.addEventListener('storage', (e) => { if (e.key === 'color-scheme') applyCS(e.newValue); });
if (!('closedBy' in HTMLDialogElement.prototype)) {
const out = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
for (const d of document.querySelectorAll('dialog[closedby="any"]')) {
let dn = false;
d.addEventListener('pointerdown', (e) => { dn = out(e, d); });
d.addEventListener('pointerup', (e) => { if (dn && out(e, d) && d.getAttribute('closedby') !== 'none') d.close(); });
}
}
for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', () => { d.returnValue = ''; });
function stopBreathingPacer(completed = false) {
if (breathTimer) { clearInterval(breathTimer); breathTimer = null; }
$('voiceOrbWrap').removeAttribute('data-breath');
$('startBreathBtn').setAttribute('aria-pressed', 'false');
const t = getT();
setTexts({ startBreathLabel: t.breathIdleBtn, ritualVoiceHint: t.ritualVoiceHint });
if (completed) {
const prof = activeProfile();
recordGentleAction(prof, uid('breath'));
saveState();
setTexts({ gentleDaysText: t.gentleDaysLabel(prof.gentleDays) });
announceStatus((tr) => tr.breathDoneBanner);
}
}
function toggleBreathingPacer() {
if (breathTimer) { stopBreathingPacer(false); return; }
let elapsed = 0;
const orb = $('voiceOrbWrap');
$('startBreathBtn').setAttribute('aria-pressed', 'true');
const vib = () => { try { navigator.vibrate?.(18); } catch (_) {} };
const tick = () => {
if (elapsed >= 30) { vib(); stopBreathingPacer(true); return; }
const t = getT(), cyc = Math.floor(elapsed / 10) + 1, rem = elapsed % 10, inh = rem < 4, ph = inh ? 'inhale' : 'exhale';
if (orb.getAttribute('data-breath') !== ph) { orb.setAttribute('data-breath', ph); vib(); }
setTexts({ startBreathLabel: t.breathStopBtn, ritualVoiceHint: inh ? t.breathInhalePrompt(4 - rem, cyc) : t.breathExhalePrompt(10 - rem, cyc) });
elapsed += 1;
};
tick();
breathTimer = setInterval(tick, 1000);
}
function drawEditorialStoryCard(canvas, spec) {
const ctx = canvas.getContext('2d');
if (!ctx) return;
const { width: w, height: h, colors: c } = spec;
canvas.width = w; canvas.height = h;
const rr = (x, y, rw, rh, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + rw, y, x + rw, y + rh, r); ctx.arcTo(x + rw, y + rh, x, y + rh, r); ctx.arcTo(x, y + rh, x, y, r); ctx.arcTo(x, y, x + rw, y, r); ctx.closePath(); };
const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, c.bgTop); g.addColorStop(1, c.bgBot);
ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
ctx.save(); ctx.shadowColor = 'rgba(36,23,38,0.09)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 16;
rr(76, 86, w - 152, h - 172, 54); ctx.fillStyle = c.card; ctx.fill(); ctx.restore();
rr(w / 2 - 56, 154, 112, 112, 34); ctx.fillStyle = c.accent; ctx.fill();
ctx.fillStyle = '#ffffff'; ctx.font = '700 48px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText('Zi', w / 2, 212);
rr(w / 2 - 220, 304, 440, 56, 28); ctx.fillStyle = c.soft; ctx.fill();
ctx.fillStyle = c.accent; ctx.font = '600 23px Manrope, sans-serif'; ctx.fillText(spec.kicker, w / 2, 333);
ctx.fillStyle = c.ink; ctx.font = '600 44px Nunito, sans-serif';
const lines = []; let cur = '';
for (const word of spec.quote.replace(/\s+/g, ' ').split(' ')) {
const test = cur ? `${cur} ${word}` : word;
if (ctx.measureText(test).width > w - 290 && cur) { lines.push(cur); cur = word; } else cur = test;
}
if (cur) lines.push(cur);
const shown = lines.slice(0, 7);
let y = 635 - ((shown.length - 1) * 66) / 2;
for (const ln of shown) { ctx.fillText(ln, w / 2, y); y += 66; }
const pill = (py, txt) => {
ctx.font = '600 26px Manrope, sans-serif';
const pw = Math.min(w - 230, Math.max(360, ctx.measureText(txt).width + 86));
rr(w / 2 - pw / 2, py, pw, 64, 32); ctx.fillStyle = c.soft; ctx.fill();
ctx.fillStyle = c.pillInk; ctx.fillText(txt, w / 2, py + 33);
};
pill(936, spec.rhythmPill);
pill(1016, `${spec.gentlePill}  ·  ${spec.harmonyPill}`);
ctx.fillStyle = c.muted; ctx.font = '500 23px Manrope, sans-serif'; ctx.fillText(spec.footer, w / 2, 1188);
}
async function shareOrDownloadStoryCard(customQuote = '') {
const canvas = $('storyCanvas');
drawEditorialStoryCard(canvas, buildStoryCardSpec(activeProfile(), state.palette, state.lang, customQuote));
const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
if (!blob) return;
const f = typeof File === 'function' ? new File([blob], 'lady-zi-story.png', { type: 'image/png' }) : null;
if (f && navigator.canShare?.({ files: [f] })) {
try { await navigator.share({ title: 'Lady Zi', files: [f] }); announceStatus((tr) => tr.storyReadyBanner); return; } catch (_) {}
}
downloadBlob(blob, 'lady-zi-story.png');
announceStatus((tr) => tr.storyReadyBanner);
}
function applySpotlightClasses() {
const prof = activeProfile(), mainEl = $('mainCanvas');
const spot = evaluateCanvasSpotlight(prof.items, activeLens, hoverTrace);
mainEl.classList.toggle('has-spotlight', spot.active);
const cls = spot.mode === 'conflict' ? 'is-lit-conflict' : spot.mode === 'synergy' ? 'is-lit-synergy' : 'is-lit';
for (const [sel, attr, set] of [['[data-goal-card]', 'data-goal-card', spot.litGoalIds], ['[data-pillar-card]', 'data-pillar-card', spot.litPillarKeys], ['[data-item-id]', 'data-item-id', spot.litItemIds]]) {
for (const el of mainEl.querySelectorAll(sel)) {
el.classList.remove('is-lit', 'is-lit-conflict', 'is-lit-synergy', 'is-dimmed');
if (spot.active) el.classList.add(set.has(el.getAttribute(attr)) ? cls : 'is-dimmed');
}
}
for (const b of document.querySelectorAll('[data-lens]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-lens') === activeLens));
const resetBtn = $('lensResetBtn'), banner = $('activeLensBanner'), t = getT();
if (activeLens !== 'all') {
resetBtn.hidden = false; banner.hidden = false;
banner.textContent = t.activeLensBanner(t.lensLabels[activeLens] || activeLens, evaluateCanvasSpotlight(prof.items, activeLens, null).totalLitCount);
} else { resetBtn.hidden = true; banner.hidden = true; banner.textContent = ''; }
}
const setLens = (l) => { activeLens = activeLens === l && l !== 'all' ? 'all' : l; hoverTrace = null; applySpotlightClasses(); };
const attachHover = (el, tr) => {
el.addEventListener('pointerenter', () => { hoverTrace = tr; applySpotlightClasses(); });
el.addEventListener('pointerleave', () => { hoverTrace = null; applySpotlightClasses(); });
};
const pctOf = (pfx) => { const l = activeProfile().items.filter((i) => i.pillar.startsWith(pfx)); return l.length ? Math.round((l.filter((i) => i.done).length / l.length) * 100) : 0; };
let calWeekOffset = 0, selectedDateIso = '';
function formatMonthHeader(wDays, lang) {
const loc = lang === 'en' ? 'en-US' : 'ru-RU';
const m1 = wDays[0].dt.toLocaleDateString(loc, { month: 'long' }), m2 = wDays[6].dt.toLocaleDateString(loc, { month: 'long' });
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
return m1 === m2 ? `${cap(m1)} ${wDays[0].year}` : `${cap(m1)} – ${cap(m2)} ${wDays[6].year}`;
}
function formatShortWeekRange(wDays, lang) {
const loc = lang === 'en' ? 'en-US' : 'ru-RU';
const m1 = wDays[0].dt.toLocaleDateString(loc, { month: 'short' }).replace('.', ''), m2 = wDays[6].dt.toLocaleDateString(loc, { month: 'short' }).replace('.', '');
return m1 === m2 ? `${wDays[0].dayNum}–${wDays[6].dayNum} ${m1}` : `${wDays[0].dayNum} ${m1} – ${wDays[6].dayNum} ${m2}`;
}
function formatFullDayTitle(iso, dk, t, lang) {
const dt = isoToLocalDate(iso);
if (!dt) return t.days[dk] || dk;
const loc = lang === 'en' ? 'en-US' : 'ru-RU';
return `${t.days[dk]}, ${dt.toLocaleDateString(loc, { day: 'numeric', month: 'long' })}`;
}
function shiftCalendarWeek(delta) {
calWeekOffset = Math.max(-52, Math.min(52, calWeekOffset + delta));
if (selectedDateIso) {
const w = weekDatesForOffset(calWeekOffset);
const oldDk = weekdayOfIso(selectedDateIso) || 'MON';
selectedDateIso = (w.find((x) => x.dk === oldDk) || w[0]).dateIso;
}
renderDailyRitualSection();
renderWeekSection();
}
function renderTodayWeekStrip(prof) {
const t = getT(), wrap = $('todayWeekStrip'), prev = $('todayDayPreviewBar'), ul = $('todayDayItemsList');
const nowIso = localIsoOf(new Date()), wDays = weekDatesForOffset(calWeekOffset);
const { conflictIds } = detectTimeOverlaps(prof.items);
$('calPrevWeekBtn').setAttribute('aria-label', t.calPrevWeekAria);
$('calNextWeekBtn').setAttribute('aria-label', t.calNextWeekAria);
setTexts({ calMonthRangeLbl: formatMonthHeader(wDays, state.lang), calTodayJumpBtn: t.calTodayJumpBtn });
$('calTodayJumpBtn').hidden = calWeekOffset === 0 && (!selectedDateIso || selectedDateIso === nowIso);
wrap.replaceChildren();
for (const wd of wDays) {
const dItems = prof.items.filter((i) => !i.done && itemMatchesDate(i, wd.dateIso, wd.dk));
const hasClash = dItems.some((i) => conflictIds.has(i.id));
const isSel = selectedDateIso === wd.dateIso;
const btn = mkBtn(`today-day-pill${wd.dateIso === nowIso ? ' is-today' : ''}${dItems.length ? ' has-steps' : ''}${hasClash ? ' has-clash' : ''}`, '', () => {
selectedDateIso = isSel ? '' : wd.dateIso;
renderTodayWeekStrip(prof);
if (!isSel) $('quickDayInput')?.focus();
});
btn.setAttribute('aria-pressed', String(isSel));
btn.setAttribute('data-date-iso', wd.dateIso);
btn.append(mk('span', 'today-day-lbl', t.daysShort[wd.dk]), mk('span', 'today-day-num', String(wd.dayNum)), mk('span', 'today-day-dot'));
wrap.appendChild(btn);
}
if (selectedDateIso) {
const selDk = weekdayOfIso(selectedDateIso) || 'MON';
const list = prof.items.filter((i) => itemMatchesDate(i, selectedDateIso, selDk)).sort((a, b) => Number(a.done) - Number(b.done) || (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999));
prev.hidden = false;
setTexts({
todayDayPreviewText: formatFullDayTitle(selectedDateIso, selDk, t, state.lang),
todayOpenWeekBtn: t.todayOpenWeekBtn,
quickDaySaveBtn: t.quickDaySaveBtn
});
$('quickDayInput').placeholder = t.quickDayPlaceholder;
$('quickDayFullBtn').setAttribute('aria-label', t.quickDayFullAria);
ul.replaceChildren();
if (!list.length) {
ul.appendChild(mk('li', 'pillar-desc', t.emptyDaySlot));
} else {
for (const it of list) {
const li = mk('li', `day-inline-item${it.done ? ' is-done' : ''}`), left = mk('div', 'day-inline-left');
const cb = mk('input'), cid = `dchk_${it.id}`;
cb.type = 'checkbox'; cb.id = cid; cb.checked = Boolean(it.done);
cb.addEventListener('change', () => { it.done = cb.checked; saveState(); renderAll(); });
const tm = it.start ? `${it.start} · ` : '';
const lbl = mk('label', '', `${tm}${titleOf(it)}`); lbl.htmlFor = cid;
left.append(cb, lbl); li.appendChild(left);
const right = mk('div', 'day-inline-cal-btns');
if (prof.calendarSyncEnabled) {
const gLink = mk('a', 'day-cal-mini-btn', 'Google');
gLink.href = buildGoogleCalendarUrl(it, state.lang, selectedDateIso);
gLink.target = '_blank'; gLink.rel = 'noopener noreferrer';
const aBtn = mkBtn('day-cal-mini-btn', 'Apple', () => downloadBlob(new Blob([generateIcsContent([it], state.lang, ownerOf(), isoToLocalDate(selectedDateIso) || new Date())], { type: 'text/calendar;charset=utf-8' }), `lady-zi-${selectedDateIso}.ics`));
right.append(aBtn, gLink);
}
right.appendChild(mkBtn('day-cal-mini-btn', '✎', () => openItemDialog(it.pillar, it, selectedDateIso), t.editActionLabel));
li.appendChild(right);
ul.appendChild(li);
}
}
} else prev.hidden = true;
}
const STORY_ICONS = {
wish: 'M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z',
tarot: 'M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3z',
horo: 'M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9z',
spark: 'M12 20s-6.8-4.2-7.3-9.5C4.3 7.3 6.5 5.3 9 5.6c1.4.2 2.5 1 3 2 .5-1 1.6-1.8 3-2 2.5-.3 4.7 1.7 4.3 4.9C18.8 15.8 12 20 12 20z',
partner: 'M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zM8 13a3 3 0 1 0-3-3 3 3 0 0 0 3 3zM3 20c0-2.5 2.2-4.5 5-4.5M10 20c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5',
health: 'M12 3l7 3v6c0 4.8-3 8.2-7 9.5-4-1.3-7-4.7-7-9.5V6l7-3zM9.5 12l1.8 1.8 3.5-3.6',
cfg: 'M12 5v14M5 12h14'
};
let activeStoryIdx = 0, forceHoroPicker = false, dragStoryKey = '';
function storyOrderOf(prof) {
const base = Array.isArray(prof.storyOrder) ? prof.storyOrder.filter((k) => ALL_STORY_KEYS.includes(k)) : [];
return [...new Set([...base, ...ALL_STORY_KEYS])];
}
function defaultStoryKeysOf(prof) {
const hasP = profOpts(prof).hasPartner, mys = prof.enableMystic !== false;
const allow = new Set(['wish', ...(mys ? ['horo', 'tarot'] : []), 'spark', ...(hasP ? ['partner'] : []), 'health']);
return storyOrderOf(prof).filter((k) => allow.has(k));
}
function activeStoriesOf(prof) {
const fd = getFloUpgradeData(state.lang), hasP = profOpts(prof).hasPartner, ord = storyOrderOf(prof);
const rawSet = new Set(Array.isArray(prof.storyItems) && prof.storyItems.length ? prof.storyItems : defaultStoryKeysOf(prof));
const keys = ord.filter((k) => rawSet.has(k) && (k !== 'partner' || hasP || (Array.isArray(prof.storyItems) && prof.storyItems.includes('partner'))));
return (keys.length ? keys : ['wish']).map((k) => fd.stories.find((s) => s.id === k)).filter(Boolean);
}
function moveStoryOrderKey(orderArr, fromKey, toKey) {
const arr = [...orderArr], fi = arr.indexOf(fromKey), ti = arr.indexOf(toKey);
if (fi < 0 || ti < 0 || fi === ti) return arr;
arr.splice(fi, 1); arr.splice(ti, 0, fromKey);
return arr;
}
const shortZodiacName = (t, zk) => String(t.zodiacSigns[zk] || zk).split(' ')[0];
function renderStoriesStrip(prof, hasP) {
const t = getT(), track = $('storiesTrack'), list = activeStoriesOf(prof);
bindT(t, ['todayStoriesAria', 'todayMoreSummary']);
track.replaceChildren();
list.forEach((st, idx) => {
const isChosenHoro = st.id === 'horo' && prof.zodiacChosen && ZODIAC_KEYS.includes(prof.zodiacSign);
const lbl = isChosenHoro ? shortZodiacName(t, prof.zodiacSign) : st.id === 'partner' && !hasP ? t.openSupportLbl : st.label;
const iconPath = isChosenHoro ? ZODIAC_SVG_PATHS[prof.zodiacSign] : (STORY_ICONS[st.id] || STORY_ICONS.wish);
const btn = mkBtn('story-ring-btn', '', () => { forceHoroPicker = false; openStoryViewer(idx); });
btn.draggable = true;
btn.setAttribute('data-story-key', st.id);
btn.addEventListener('dragstart', (ev) => { dragStoryKey = st.id; try { ev.dataTransfer?.setData('text/plain', st.id); } catch (_) {} });
btn.addEventListener('dragover', (ev) => { if (dragStoryKey && dragStoryKey !== st.id) { ev.preventDefault(); btn.classList.add('is-drop-target'); } });
btn.addEventListener('dragleave', () => btn.classList.remove('is-drop-target'));
btn.addEventListener('drop', (ev) => {
ev.preventDefault(); btn.classList.remove('is-drop-target');
if (!dragStoryKey || dragStoryKey === st.id) return;
prof.storyOrder = moveStoryOrderKey(storyOrderOf(prof), dragStoryKey, st.id);
if (Array.isArray(prof.storyItems) && prof.storyItems.length) prof.storyItems = prof.storyOrder.filter((k) => prof.storyItems.includes(k));
dragStoryKey = ''; saveState(); renderStoriesStrip(prof, hasP);
});
const ring = mk('span', 'story-ring-circle'), inn = mk('span', 'story-ring-inner');
const sv = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
sv.appendChild(svgEl('path', { d: iconPath }));
inn.appendChild(sv); ring.appendChild(inn);
btn.append(ring, mk('span', 'story-ring-lbl', lbl));
track.appendChild(btn);
});
const cfgBtn = mkBtn('story-ring-btn is-cfg-ring', '', openStoriesConfigDialog, t.storiesEditLbl);
const cRing = mk('span', 'story-ring-circle'), cInn = mk('span', 'story-ring-inner');
const cSv = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
cSv.appendChild(svgEl('path', { d: STORY_ICONS.cfg }));
cInn.appendChild(cSv); cRing.appendChild(cInn);
cfgBtn.append(cRing, mk('span', 'story-ring-lbl', t.storiesEditLbl));
track.appendChild(cfgBtn);
}
function renderDailyRitualSection() {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile(), fn = extractFirstName(ownerOf(prof));
const energy = ENERGIES.includes(prof.energy) ? prof.energy : 'steady';
const cycle = CYCLES.includes(prof.cyclePhase) ? prof.cyclePhase : 'rise';
const pOpts = profOpts(prof), hasP = pOpts.hasPartner, isCycle = prof.trackCycle !== false && prof.bodyStage !== 'biorhythm';
const mode = getRitualMode(), isEve = mode === 'evening';
const actChs = activeChaptersOf(prof).map((id) => fd.lifeChapters.find((c) => c.id === id)).filter(Boolean);
const chObj = actChs.find((c) => c.id !== 'steady_life') || actChs[0] || fd.lifeChapters[0];
const bsObj = fd.bodyStages.find((b) => b.id === prof.bodyStage) || fd.bodyStages[0];
const badgeClip = (raw, maxLen = 18) => {
const clean = String(raw || '').replace(/^Только что\s+/i, '').replace(/^Just\s+/i, '').split(/[/:(,]/)[0].trim();
const cap = clean ? clean[0].toUpperCase() + clean.slice(1) : '';
if (cap.length <= maxLen) return cap;
const words = cap.split(/\s+/);
let out = words[0];
for (let i = 1; i < words.length; i += 1) { if ((`${out} ${words[i]}`).length > maxLen) break; out += ` ${words[i]}`; }
return out;
};
const lifeBadgeTxt = prof.customLifeNote ? badgeClip(prof.customLifeNote, 18)
: actChs.length >= 2 ? `${badgeClip(chObj.title, 18)} +${actChs.length - 1}`
: actChs.length === 1 ? badgeClip(chObj.title, 20)
: bsObj.id !== 'cycle' ? badgeClip(bsObj.title, 20) : t.openLifeStageLbl;
renderTodayWeekStrip(prof);
renderStoriesStrip(prof, hasP);
$('ritualModeMorningBtn').setAttribute('aria-pressed', String(!isEve));
$('ritualModeEveningBtn').setAttribute('aria-pressed', String(isEve));
bindT(t, ['energyLegend', 'ritualTriggersLabel', 'writeToggleLabel', 'ritualInputLabel', 'ritualPersonalizeBtn', 'sparksTitle', 'nextSparkBtn', 'viralBarTitle', 'openCheckinLbl', 'menuLifeStageLbl', 'menuPinLbl', 'menuCalSyncLbl']);
const sparks = getConnectionSparks(state.lang, state.sparkIndex, pOpts);
setTexts({
openLifeStageLbl: lifeBadgeTxt,
openPartnerLbl: hasP ? t.openPartnerLbl : t.openSupportLbl,
ritualModeMorningBtn: t.ritualModeMorning, ritualModeEveningBtn: t.ritualModeEvening,
gentleDaysText: t.gentleDaysLabel(Math.max(1, Number(prof.gentleDays) || 1)),
ritualKicker: isEve ? t.ritualEveningKicker : t.ritualKicker,
ritualTitle: isEve ? t.ritualEveningGreeting(fn) : t.ritualGreeting(fn),
ritualSub: isEve ? t.ritualEveningSub : t.ritualSub,
energyBtnLow: t.energyLow, energyBtnSteady: t.energySteady, energyBtnHigh: t.energyHigh,
cycleLegend: isCycle ? t.cycleLegend : t.bioLegend,
toggleBioModeBtn: isCycle ? t.toggleToBioBtn : t.toggleToCycleBtn,
cycleBtnRise: t.cyclePhases.rise, cycleBtnPeak: t.cyclePhases.peak, cycleBtnSensitive: t.cyclePhases.sensitive, cycleBtnRest: t.cyclePhases.rest,
ritualVoiceLabel: t.ritualVoiceBtn, ritualSubmitLabel: t.ritualSubmitBtn,
ritualSosBtn: hasP ? t.ritualSosBtn : t.ritualSosFriendBtn,
openStoryCardBtn: t.storyQuickBtn,
sparkPartnerBadge: sparks.primary.badge, sparkPartnerText: `«${sparks.primary.text}»`, sendPartnerSparkBtn: sparks.primary.btn,
sparkKidsBadge: sparks.secondary.badge, sparkKidsText: `«${sparks.secondary.text}»`, sendKidsSparkBtn: sparks.secondary.btn
});
if (!breathTimer) setTexts({ ritualVoiceHint: t.ritualVoiceHint, startBreathLabel: t.breathIdleBtn });
for (const [v, id] of [['low', 'energyBtnLow'], ['steady', 'energyBtnSteady'], ['high', 'energyBtnHigh']]) $(id).setAttribute('aria-pressed', String(energy === v));
for (const [v, id] of [['rise', 'cycleBtnRise'], ['peak', 'cycleBtnPeak'], ['sensitive', 'cycleBtnSensitive'], ['rest', 'cycleBtnRest']]) $(id).setAttribute('aria-pressed', String(cycle === v));
const trigWrap = $('ritualTriggersWrap'); trigWrap.replaceChildren();
for (const tr of t.ritualTriggers) trigWrap.appendChild(mkBtn('btn btn-compact btn-subtle ritual-trigger-chip', tr.label, () => { $('ritualInput').value = tr.text; handleRitualDumpSubmit(tr.text); }));
$('ritualInput').placeholder = t.ritualPlaceholder;
const coach = lastCoachOverride && lastCoachOverride.lang === state.lang ? lastCoachOverride.data : buildDailyCoachResponse('', energy, state.lang, fn, prof.items, { cyclePhase: cycle, restorePref: prof.restorePref, ritualMode: mode, hasPartner: hasP, supportMode: prof.supportMode, lifeChapter: prof.lifeChapter, lifeChapters: activeChaptersOf(prof), customLifeNote: prof.customLifeNote, checkin: prof.checkin, todayIso: todayIso() });
$('ritualCoachCard').setAttribute('data-energy-state', coach.energy);
$('ritualProtectLoadBtn').hidden = !coach.protectLoad;
$('closeDayBtn').hidden = !isEve;
setTexts({
ritualCoachBadge: coach.energy === 'low' ? t.ritualCoachBadgeLow : coach.energy === 'high' ? t.ritualCoachBadgeHigh : t.ritualCoachBadgeSteady,
ritualCycleNote: isCycle ? t.cycleNotes[cycle] : t.bioNotes[cycle], ritualCoachEmpathy: coach.empathy,
ritualFocusSelfTitle: t.ritualFocusTitles.self, ritualFocusSelfText: coach.focus.self,
ritualFocusFamilyTitle: t.ritualFocusTitles.family, ritualFocusFamilyText: coach.focus.family,
ritualFocusWorkTitle: prof.workMode === 'home' ? t.ritualFocusTitles.homeWork : t.ritualFocusTitles.work, ritualFocusWorkText: coach.focus.work,
ritualMemoryText: buildPersonalMemorySummary(prof, state.lang),
ritualProtectLoadBtn: t.protectLoadBtn,
closeDayBtn: prof.dayClosedDate === todayIso() ? t.closeDayDoneBtn : t.closeDayBtn
});
const viralWrap = $('viralCardsContainer'); viralWrap.replaceChildren();
const vIcons = {
sos_husband: 'M12 20s-7-4.3-7.5-9.8C4.1 7 6.4 5 9 5.3c1.4.2 2.5 1.1 3 2.1.5-1 1.6-1.9 3-2.1 2.6-.3 4.9 1.7 4.5 4.9C19 15.7 12 20 12 20z',
friend_warmth: 'M17 8h1a3 3 0 0 1 0 6h-1M5 8h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8zM7 4v2M11 4v2',
kid_warmth: 'M12 3l2.6 5.4L20 9.3l-4 3.9.9 5.6L12 16.2 7.1 18.8 8 13.2 4 9.3l5.4-.9L12 3z',
friend_gift: 'M20 12v8H4v-8M2 7h20v5H2V7zM12 20V7M12 7H8.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h3.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z'
};
for (const vc of getContextualViralCards(state.lang, profOpts(prof))) {
const b = mkBtn('viral-card-btn', '', () => openShareModal({ ru: vc.task, en: vc.task, day: 'FLEX', start: '', end: '', delegate: 'partner' }, vc.scenario, vc.title));
b.setAttribute('data-viral-id', vc.id);
const dot = mk('span', 'viral-icon-dot'), ic = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
ic.appendChild(svgEl('path', { d: vIcons[vc.id] || vIcons.sos_husband })); dot.appendChild(ic);
const top = mk('span', 'viral-card-top'); top.append(dot, mk('span', 'viral-card-badge', vc.badge));
b.append(top, mk('strong', 'viral-card-title', vc.title));
viralWrap.appendChild(b);
}
const setRing = (id, r, pct) => { const c = 2 * Math.PI * r, f = Math.max(0.32, Math.min(0.96, 0.34 + (pct / 100) * 0.62)); $(id)?.setAttribute('stroke-dasharray', `${(c * f).toFixed(1)} ${c.toFixed(1)}`); };
setRing('ringArcFamily', 98, pctOf('family.'));
setRing('ringArcSelf', 85, pctOf('self.'));
setRing('ringArcWork', 72, pctOf('work.'));
renderMysticSection();
}
const TAROT_GLYPHS = {
star: 'M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3z',
spark: 'M12 2v6M12 16v6M4.9 4.9l4.2 4.2M14.9 14.9l4.2 4.2M2 12h6M16 12h6',
moon: 'M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9z',
heart: 'M12 20s-6.8-4.2-7.3-9.5C4.3 7.3 6.5 5.3 9 5.6c1.4.2 2.5 1 3 2 .5-1 1.6-1.8 3-2 2.5-.3 4.7 1.7 4.3 4.9C18.8 15.8 12 20 12 20z',
crown: 'M4 18h16M4 15l3-7 5 4 5-4 3 7',
lotus: 'M12 5c2.6 3.2 3.8 6.4 2.5 9.6-1.2-1.8-2.5-2.6-2.5-2.6s-1.3.8-2.5 2.6C8.2 11.4 9.4 8.2 12 5zM5 18c4-1.4 10-1.4 14 0',
sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21'
};
function activeTarotIdx(prof = activeProfile()) {
const d = todayIso();
if (prof.tarotMode !== 'daily' && prof.tarotDate === d && prof.tarotCardIdx >= 0) return prof.tarotCardIdx;
return pickDailyTarotIdx(`${ownerOf(prof)}:${prof.zodiacSign || 'libra'}`, d);
}
function renderMysticSection() {
const t = getT(), prof = activeProfile(), show = prof.enableMystic !== false, d = todayIso();
$('mysticPanel').hidden = !show;
$('mysticEnableBar').hidden = show;
setTexts({ showMysticBtn: t.mysticShowBtn, hideMysticBtn: t.mysticHideBtn });
if (!show) return;
bindT(t, ['mysticTitle', 'mysticSub', 'horoscopeHeading', 'horoscopeSignAria', 'horoscopeIntuitionLbl', 'horoscopeLoveLbl', 'horoscopeLuckLbl', 'tarotHeading']);
fillSel('zodiacSelect', t.zodiacSigns, ZODIAC_KEYS.includes(prof.zodiacSign) ? prof.zodiacSign : 'libra');
const horo = buildDailyHoroscope(prof.zodiacSign, d, state.lang);
setTexts({ horoscopeIntuitionText: horo.intuition, horoscopeLoveText: horo.love, horoscopeLuckText: horo.luck, horoscopeAnchorText: horo.anchor, shareTarotBtn: t.tarotShareBtn });
const isDaily = prof.tarotMode === 'daily';
$('tarotModeDrumBtn').setAttribute('aria-pressed', String(!isDaily));
$('tarotModeDailyBtn').setAttribute('aria-pressed', String(isDaily));
$('spinTarotBtn').setAttribute('aria-pressed', String(isTarotSpinning));
setTexts({ tarotModeDrumBtn: t.tarotModeDrum, tarotModeDailyBtn: t.tarotModeDaily, spinTarotBtn: isTarotSpinning ? t.tarotStopBtn : t.tarotSpinBtn });
const deck = getTarotDeckMeta(state.lang), cIdx = activeTarotIdx(prof), card = buildTarotCard(cIdx, state.lang);
const track = $('tarotDrumTrack'); track.replaceChildren();
track.classList.toggle('is-spinning', isTarotSpinning);
const indices = isTarotSpinning
? [0, 3, 6, 9, 12, 15, 17, 19, 21, 0, 3, 6, 9, 12, 15, 17, 19, 21]
: [-2, -1, 0, 1, 2].map((off) => ((cIdx + off) % 22 + 22) % 22);
for (let i = 0; i < indices.length; i += 1) {
const m = deck[indices[i]], mc = mk('div', `tarot-mini-card${!isTarotSpinning && i === 2 ? ' is-selected' : ''}`);
const sv = svgEl('svg', { class: 'tarot-mini-svg', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
sv.appendChild(svgEl('path', { d: TAROT_GLYPHS[m.glyph] || TAROT_GLYPHS.star }));
mc.append(mk('span', 'tarot-mini-num', m.num), sv, mk('span', 'tarot-mini-name', m.short));
track.appendChild(mc);
}
const drawnToday = !isDaily && prof.tarotDate === d && prof.tarotCardIdx >= 0;
setTexts({
tarotRevealBadge: drawnToday ? t.tarotDrawnBadge : t.tarotDailyBadge,
tarotRevealTitle: card.title,
tarotRevealMeaning: card.meaning,
tarotRevealAdvice: card.advice
});
}
function renderHeaderAndRadar() {
const t = getT(), prof = activeProfile(), owner = ownerOf(prof);
const isPlus = Boolean(state.subscription?.trialActive);
const curPal = PALETTES.includes(state.palette) ? state.palette : 'rose';
document.documentElement.lang = state.lang;
document.documentElement.dataset.palette = curPal;
for (const sw of document.querySelectorAll('[data-set-palette]')) {
const pk = sw.getAttribute('data-set-palette');
sw.setAttribute('aria-pressed', String(pk === curPal));
sw.setAttribute('aria-label', t.palettes[pk] || pk);
sw.title = t.palettes[pk] || pk;
}
const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
const { redCount, yellowCount, greenCount } = computePillarTrafficLights(prof.items, conflictIds);
const sPct = pctOf('self.'), fPct = pctOf('family.'), wPct = pctOf('work.'), rec = computeReclaimedHours(prof.items, prof.bonusHours);
$('sigBtnConflicts').classList.toggle('has-clashes', conflicts.length > 0);
$('sigBtnConflicts').classList.toggle('is-clear', conflicts.length === 0);
$('sigBtnBlindspots').classList.toggle('has-red', redCount > 0 || yellowCount > 0);
$('openPaywallBtn').classList.toggle('is-plus-active', isPlus);
$('canvasJumpNav').setAttribute('aria-label', t.jumpNavLabel);
$('mobileBottomNav').setAttribute('aria-label', t.mobNavAria);
$('searchInput').placeholder = t.searchPlaceholder;
bindT(t, ['tgBackdropAria', 'menuThemeHeading', 'menuInstallLbl', 'installHeaderBtn', 'headerBadge', 'headerSubtitle', 'menuBtnLabel', 'addBtnLabel', 'advisorBtnLabel', 'bricsBtnLabel', 'brandbookBtnLabel', 'drawerStrategySummary', 'drawerStrategyHint', 'drawerBricsSummary', 'drawerBricsHint', 'radarTitle', 'radarSub', 'lensResetBtn', 'sigConflictsTitle', 'sigBlindspotsTitle', 'sigBlindspotsHint', 'sigSynergyTitle', 'sigSynergyHint', 'sigBalanceTitle', 'searchLabel', 'footerFormula']);
setTexts({
onbHeaderBtnLabel: t.onbHeaderBtn, paywallBtnLabel: isPlus ? t.paywallBtnActive : t.paywallBtnFree,
footerPlusBtn: isPlus ? t.paywallBtnActive : t.mobNavPlusFree, profileBtnLabel: `${t.profileBtnPrefix} ${owner}`,
paletteBtnLabel: t.palettes[curPal], langBtn: t.langSwitchTo, themeDarkLabel: t.themeSwitchDark, themeLightLabel: t.themeSwitchLight,
jumpRitualLink: t.jumpRitual, jumpCircleLink: t.jumpCircle, jumpRadarLink: t.jumpRadar, jumpStrategyLink: t.jumpStrategy, jumpWeekLink: t.jumpWeek, jumpContoursLink: t.jumpContours, jumpHealthLink: t.jumpHealth, jumpGrantsLink: t.jumpGrants, jumpIndexLink: t.jumpIndex,
mobNavRitualLbl: t.mobNavRitual, mobNavCircleLbl: t.mobNavCircle, mobNavWeekLbl: t.mobNavWeek, mobNavContoursLbl: t.mobNavContours, mobNavSettingsLbl: t.mobNavSettings, mobShowAllBtn: t.mobViewAllBtn,
sigConflictsBadge: conflicts.length > 0 ? String(conflicts.length) : '✓',
sigConflictsVal: conflicts.length > 0 ? t.sigConflictsActive(conflicts.length) : t.sigConflictsClear,
sigConflictsHint: conflicts.length > 0 ? t.sigConflictsHintActive : t.sigConflictsHintClear,
sigBlindspotsVal: t.sigBlindspotsStat(redCount, yellowCount, greenCount),
sigSynergyVal: t.sigSynergyStat(prof.items.filter((i) => getItemSynergies(i).length > 0).length),
sigBalanceVal: t.sigBalanceStat(sPct, fPct, wPct), sigBalanceHint: t.sigBalanceHint(rec),
lensGroupGoalsLabel: t.lensGroupGoals, lensGroupActorsLabel: t.lensGroupActors,
lensGoalSoul: t.lensLabels['goal:soul'], lensGoalMind: t.lensLabels['goal:mind'], lensGoalBody: t.lensLabels['goal:body'], lensGoalPath: t.lensLabels['goal:path'],
lensActorMe: t.lensLabels['actor:me'], lensActorPartner: t.lensLabels['actor:partner'], lensActorKids: t.lensLabels['actor:kids'], lensActorCare: t.lensLabels['actor:caregiver'], lensActorAi: t.lensLabels['actor:ai'],
fltAllLbl: t.filterAll, fltActiveLbl: t.filterActive, fltDoneLbl: t.filterDone, fltRitualsLbl: t.filterRituals,
printTitle: `Lady Zi — ${owner}`, printSubtitle: `${t.sigBalanceStat(sPct, fPct, wPct)} · ${t.sigBalanceHint(rec)}`
});
}
function renderCapturePanel() {
const t = getT();
bindT(t, ['captureHeading', 'captureSub', 'chaosLabel', 'voiceBtnText', 'parseSubmitText', 'aiKeyLabel']);
setTexts({ toggleAiKeyBtn: t.aiKeyToggleBtn });
$('chaosTextarea').placeholder = t.chaosPlaceholder;
$('geminiApiKeyInput').placeholder = t.aiKeyPlaceholder;
const wrap = $('presetBtnsContainer'); wrap.replaceChildren();
t.presets.forEach((pr, idx) => {
const b = mkBtn('btn btn-compact btn-subtle', pr.label, () => { const ta = $('chaosTextarea'); ta.value = pr.text; ta.focus(); });
b.setAttribute('data-preset', String(idx)); wrap.appendChild(b);
});
if (lastStatusBuilder) $('liveStatus').textContent = lastStatusBuilder(t);
const prev = $('parsedPreview');
if (lastParsedBatch?.length) {
const { conflictIds } = detectTimeOverlaps(activeProfile().items), team = getTeam();
prev.hidden = false; prev.replaceChildren();
for (const it of lastParsedBatch) {
const cl = conflictIds.has(it.id), chip = mk('div', `parsed-chip${cl ? ' is-conflict' : ''}`);
chip.append(mk('strong', '', `${getPillarMeta(it.pillar).kicker}${cl ? ` · ${t.conflictBadge}` : ''}`), mk('span', '', titleOf(it)), mk('span', 'parsed-chip-meta', `${formatSlotBadge(it)} · ${team[it.delegate] || it.delegate}`));
prev.appendChild(chip);
}
} else { prev.hidden = true; prev.replaceChildren(); }
}
function renderStrategySection() {
const t = getT(), prof = activeProfile(), { conflictIds } = detectTimeOverlaps(prof.items);
bindT(t, ['pStratTitle', 'pStratSub', 'pStratPill']);
const grid = $('strategyGrid'); grid.replaceChildren();
for (const g of prof.strategyGoals) {
const linked = prof.items.filter((i) => i.goal === g.id), hasClash = linked.some((i) => !i.done && conflictIds.has(i.id));
const card = mk('article', `strategy-card${g.soul ? ' is-soul' : ''}${hasClash ? ' has-conflict' : ''}`);
card.setAttribute('data-goal-card', g.id); attachHover(card, { type: 'goal', goalId: g.id });
const kTxt = state.lang === 'en' ? g.kickerEn : g.kickerRu;
const bdg = hasClash ? mk('span', 'traffic-pill tp-conflict', t.conflictBadge) : !linked.length ? mk('span', 'traffic-pill tp-red', t.statusTraffic.red) : mk('span', 'traffic-pill tp-green', t.statusTraffic.green);
const topLine = mk('div', 'strategy-top-line'); topLine.append(mk('span', 'strategy-kicker', kTxt), bdg);
const top = mk('div');
top.append(topLine, mk('div', 'strategy-members-badge', state.lang === 'en' ? g.membersEn : g.membersRu), mk('h3', 'strategy-title', state.lang === 'en' ? g.titleEn : g.titleRu), mk('p', 'strategy-horizon', state.lang === 'en' ? g.horizonEn : g.horizonRu));
const lk = `goal:${g.id}`, hl = mkBtn('btn btn-compact btn-subtle', t.highlightGoalBtn, () => setLens(lk), `${t.highlightGoalBtn}: ${kTxt}`);
hl.setAttribute('data-lens', lk); hl.setAttribute('aria-pressed', String(activeLens === lk));
const row = mk('div', 'strategy-btn-row'); row.append(hl, mkBtn('btn btn-compact btn-subtle', t.editGoalBtn, () => openStrategyDialog(g.id), `${t.editGoalBtn}: ${kTxt}`));
const ftr = mk('div', 'strategy-footer'); ftr.append(mk('span', '', t.linkedStepsCount(linked.filter((i) => i.done).length, linked.length)), row);
card.append(top, ftr); grid.appendChild(card);
}
}
function renderWeekSection() {
const t = getT(), prof = activeProfile(), { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
const wDays = weekDatesForOffset(calWeekOffset);
bindT(t, ['timelineTitle', 'timelineSub', 'viewGridBtn', 'viewListBtn', 'rolloverWeekBtn', 'weekMoreLbl', 'icsExportBtn', 'printPlanBtn']);
setTexts({ simulateConflictBtn: t.simulateBtn, resolveConflictBtn: t.resolveBtn, weekRangeBadge: formatShortWeekRange(wDays, state.lang), weekTodayBtn: t.calTodayJumpBtn, weekCalSyncBtn: t.menuCalSyncLbl });
$('weekPrevBtn').setAttribute('aria-label', t.calPrevWeekAria);
$('weekNextBtn').setAttribute('aria-label', t.calNextWeekAria);
$('weekTodayBtn').hidden = calWeekOffset === 0;
$('viewGridBtn').setAttribute('aria-pressed', String(state.timelineView === 'grid'));
$('viewListBtn').setAttribute('aria-pressed', String(state.timelineView === 'list'));
$('conflictAlertBox').hidden = !conflicts.length;
const al = $('conflictAlertText'); al.replaceChildren();
for (const c of conflicts) al.appendChild(mk('div', '', t.conflictAlertMsg(t.days[c.day] || c.day, c.interval, c.items.map(titleOf))));
const wg = $('weekGridContainer'), ul = $('timelineList');
wg.hidden = state.timelineView !== 'grid'; ul.hidden = state.timelineView !== 'list';
wg.replaceChildren();
for (const wd of wDays) {
const dk = wd.dk;
const dItems = prof.items.filter((i) => itemMatchesDate(i, wd.dateIso, dk)).sort((a, b) => (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999));
const clash = dItems.some((i) => !i.done && conflictIds.has(i.id));
const col = mk('div', `day-col${clash ? ' day-has-conflict' : ''}`), hdr = mk('div', 'day-col-header');
const addDayBtn = mkBtn('circle-mask-switch-btn', `${t.daysShort[dk]} ${wd.dayNum} +`, () => openItemDialog('self.mind', null, wd.dateIso));
hdr.append(addDayBtn, mk('span', 'day-count-dot', clash ? '!' : String(dItems.length)));
col.appendChild(hdr);
if (!dItems.length) col.appendChild(mk('span', 'day-col-empty', t.emptyDaySlot));
else for (const it of dItems) {
const ck = it.pillar.split('.')[0], ic = !it.done && conflictIds.has(it.id);
const chip = mkBtn(`week-slot-chip contour-${ck}${ic ? ' is-conflict' : ''}${it.done ? ' is-done' : ''}`, '', () => openItemDialog(it.pillar, it, wd.dateIso));
chip.setAttribute('data-item-id', it.id); attachHover(chip, { type: 'item', item: it });
const top = mk('span', 'slot-chip-top'); top.append(mk('span', '', it.start ? `${it.start}–${it.end}` : t.daysShort.FLEX), mk('span', '', t.contourShort[ck]));
chip.append(top, mk('span', 'slot-chip-title', titleOf(it))); col.appendChild(chip);
}
wg.appendChild(col);
}
ul.replaceChildren();
const rk = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6, SUN: 7, FLEX: 8 };
for (const it of [...prof.items].sort((a, b) => (rk[a.day] || 9) - (rk[b.day] || 9) || (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999))) {
const ic = !it.done && conflictIds.has(it.id), li = mk('li', `timeline-row${ic ? ' is-conflict' : ''}`);
li.setAttribute('data-item-id', it.id); attachHover(li, { type: 'item', item: it });
li.append(mk('span', '', `${formatSlotBadge(it)} · [${t.contourShort[it.pillar.split('.')[0]]}] ${titleOf(it)}`), mk('span', '', `${ic ? t.conflictBadge + ' · ' : ''}${getItemSynergies(it).length ? '✦ · ' : ''}${t.goalShort[it.goal] || ''}`));
ul.appendChild(li);
}
}
const matchesFilter = (it) => {
if ((statusFilter === 'active' && it.done) || (statusFilter === 'done' && !it.done) || (statusFilter === 'rituals' && !it.recurring)) return false;
return !searchQuery || `${it.ru} ${it.en} ${it.noteRu || ''} ${it.noteEn || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
};
function renderPillarStack(cid, pks) {
const t = getT(), prof = activeProfile(), team = getTeam();
const { conflictIds } = detectTimeOverlaps(prof.items), { statusByPillar } = computePillarTrafficLights(prof.items, conflictIds);
const box = $(cid); box.replaceChildren();
for (const pk of pks) {
const meta = getPillarMeta(pk), tr = statusByPillar[pk];
const all = prof.items.filter((i) => i.pillar === pk), vis = all.filter(matchesFilter);
const tCls = tr === 'red' ? ' pillar-traffic-red' : tr === 'conflict' ? ' pillar-traffic-conflict' : tr === 'green' ? '' : ' pillar-traffic-yellow';
const card = mk('article', `pillar-card${tCls}`); card.setAttribute('data-pillar-card', pk); attachHover(card, { type: 'pillar', pillarKey: pk });
const kr = mk('div', 'pillar-kicker-row'), tp = tr === 'red' ? 'tp-red' : tr === 'conflict' ? 'tp-conflict' : tr === 'green' ? 'tp-green' : 'tp-yellow';
kr.append(mk('span', 'pillar-kicker', meta.kicker), mk('span', `traffic-pill ${tp}`, t.statusTraffic[tr] || t.statusTraffic.green));
const hl = mk('div'); hl.append(kr, mk('h4', 'pillar-name', meta.name), mk('p', 'pillar-desc', meta.desc));
const top = mk('div', 'pillar-top'); top.append(hl, mkBtn('btn btn-compact btn-subtle', t.quickAddCardBtn, () => openItemDialog(pk, null), `${t.quickAddCardBtn}: ${meta.name}`));
card.appendChild(top);
if (!all.length) {
const cta = mk('div', 'blindspot-cta-box');
cta.append(mk('span', 'pillar-desc', t.statusTraffic.red), mkBtn('btn btn-compact btn-primary', t.fillBlindspotBtn, () => openItemDialog(pk, null), `${t.fillBlindspotBtn}: ${meta.name}`));
card.appendChild(cta);
}
if (vis.length) {
const ul = mk('ul', 'task-list'); ul.setAttribute('role', 'list');
for (const it of vis) {
const ic = !it.done && conflictIds.has(it.id), ttl = titleOf(it), nt = noteOf(it);
const li = mk('li', `task-item${it.done ? ' is-done' : ''}${ic ? ' is-conflict' : ''}${getItemSynergies(it).length ? ' has-synergy' : ''}`);
li.setAttribute('data-item-id', it.id); attachHover(li, { type: 'item', item: it });
const cb = mk('input'); cb.type = 'checkbox'; cb.id = `chk_${it.id}`; cb.checked = Boolean(it.done);
cb.addEventListener('change', () => {
it.done = cb.checked;
if (it.done && it.pillar.startsWith('self.')) { const r = recordGentleAction(prof, `self_${it.id}`); if (r.incremented) announceStatus((x) => x.gentleDayAddedBanner(r.count)); }
saveState(); renderAll();
});
const lbl = mk('label', 'task-label', ttl); lbl.htmlFor = cb.id;
const tw = mk('div', 'task-text-wrap'); tw.appendChild(lbl); if (nt) tw.appendChild(mk('p', 'task-note-text', nt));
const mr = mk('div', 'task-meta'); mr.appendChild(mk('span', 'delegate-badge', `${formatSlotBadge(it)} · ${team[it.delegate] || it.delegate}`));
if (ic) mr.appendChild(mkBtn('inline-resolve-btn', t.resolveInlineBtn, handleResolveClashes));
else if (it.recurring) mr.appendChild(mk('span', 'ritual-pill', t.ritualBadge));
tw.appendChild(mr);
const cw = mk('div', 'task-check-wrap'); cw.append(cb, tw);
const act = mk('div', 'task-actions');
const ico = (g, l, fn) => { const b = mkBtn('icon-btn', '', fn, `${l}: ${ttl}`), s = mk('span', '', g); s.setAttribute('aria-hidden', 'true'); b.appendChild(s); return b; };
act.append(ico('✎', t.editActionLabel, () => openItemDialog(it.pillar, it)), ico('↗', t.shareActionLabel, () => openShareModal(it)), ico('✕', t.deleteActionLabel, () => { prof.items = prof.items.filter((x) => x.id !== it.id); saveState(); renderAll(); }));
li.append(cw, act); ul.appendChild(li);
}
card.appendChild(ul);
}
box.appendChild(card);
}
}
const sphereBadgeOf = (pfx, t, items) => {
const list = items.filter((i) => i.pillar.startsWith(pfx));
return t.sphereStepsFmt(list.filter((i) => i.done).length, list.length);
};
function renderContoursAndGrants() {
const t = getT(), prof = activeProfile(), wm = prof.workMode;
bindT(t, ['contoursCanvasTitle', 'contoursCanvasSub', 'pSelfTitle', 'pSelfSub', 'pFamilyTitle', 'pFamilySub', 'familyQuickTemplatesTitle', 'modeLabelBusiness', 'modeLabelCareer', 'modeLabelHome', 'radarSectionTitle', 'radarSectionSub']);
setTexts({
colSelfPctBadge: sphereBadgeOf('self.', t, prof.items), colFamilyPctBadge: sphereBadgeOf('family.', t, prof.items),
pWorkTitle: wm === 'business' ? t.pWorkTitleBusiness : wm === 'home' ? t.pWorkTitleHome : t.pWorkTitleCareer,
pWorkSub: wm === 'home' ? t.pWorkSubHome : t.pWorkSub,
colWorkPctBadge: sphereBadgeOf('work.', t, prof.items)
});
$('modeRadioBusiness').checked = wm === 'business';
$('modeRadioCareer').checked = wm === 'career';
$('modeRadioHome').checked = wm === 'home';
renderPillarStack('gridSelf', ['self.body', 'self.mind', 'self.soul', 'self.path']);
const qw = $('familyQuickBtnsWrap'); qw.replaceChildren();
for (const tpl of t.familyQuickBtns) qw.appendChild(mkBtn('btn btn-compact btn-subtle', tpl.label, () => {
prof.items.unshift(makeStep({ id: uid('rit'), pillar: tpl.pillar, synergyPillars: tpl.synergyPillars || [], day: tpl.day, start: tpl.start, end: tpl.end, goal: tpl.pillar === 'family.kids' ? 'mind' : tpl.pillar === 'family.parents' ? 'body' : 'path', recurring: true, protected: true, ru: tpl.title, en: tpl.title, delegate: tpl.delegate }));
saveState(); renderAll();
}));
renderPillarStack('gridFamily', ['family.council', 'family.traditions', 'family.kids', 'family.parents']);
renderPillarStack('gridWork', ['work.income', 'work.team', 'work.projects', 'work.impact']);
const og = $('opportunityGrid'); og.replaceChildren();
for (const opp of buildOpportunities()) {
const card = mk('article', 'opp-card'), top = mk('div'), ttl = state.lang === 'en' ? opp.enTitle : opp.ruTitle;
top.append(mk('div', 'opp-deadline', opp.deadline), mk('h3', 'opp-title', ttl), mk('p', 'opp-desc', state.lang === 'en' ? opp.enDesc : opp.ruDesc));
card.append(top, mkBtn('btn btn-compact btn-subtle', `+ ${t.radarToPlanBtn}`, () => {
prof.items.unshift(makeStep({ id: uid('opp'), pillar: opp.pillar, synergyPillars: ['family.council'], ...findFreeSlotForWork(prof.items, new Set(), 60), goal: opp.goal, ru: opp.ruTitle, en: opp.enTitle, noteRu: opp.ruDesc, noteEn: opp.enDesc, delegate: 'ai' }));
saveState(); renderAll();
}, `${t.radarToPlanBtn}: ${ttl}`));
og.appendChild(card);
}
}
function renderHealthShieldSection() {
const t = getT(), prof = activeProfile(), ho = prof.healthOpts || { me: true };
if (!COUNTRIES.includes(prof.country)) prof.country = detectCountryFromTimezone();
const bAg = ageGroupFromBirthDate(prof.birthDate, todayIso());
if (bAg) prof.ageGroup = bAg;
bindT(t, ['healthShieldTitle', 'healthShieldSub', 'hlthOptMeLbl', 'hlthOptKidsLbl', 'hlthOptPartnerLbl', 'hlthOptParentsLbl', 'hlthAgeLbl', 'doctorOpenBtn', 'healthDisclaimer', 'fcSummaryTitle', 'fcSummarySub', 'fcRightsTitle', 'fcRightsBody']);
$('fcDadShareBtn').textContent = t.fcDadBtn;
$('fcPremsTitle').textContent = t.fcPremsTitle;
const premsKeys = ['fcPt1', 'fcPt2', 'fcPt3', 'fcPt4', 'fcPt5', 'fcPt6', 'fcPt7', 'fcPt8'];
if (!Array.isArray(prof.clinicPrems)) prof.clinicPrems = [];
const pGrid = $('fcPremsGrid'); pGrid.replaceChildren();
const updPremsScore = () => { $('fcPremsScoreBadge').textContent = `${prof.clinicPrems.length} / 8`; };
updPremsScore();
for (const pk of premsKeys) {
const row = mk('label', 'fc-prems-item'), cb = mk('input');
cb.type = 'checkbox'; cb.checked = prof.clinicPrems.includes(pk);
cb.addEventListener('change', () => {
const set = new Set(prof.clinicPrems);
if (cb.checked) set.add(pk); else set.delete(pk);
prof.clinicPrems = [...set]; saveState(); updPremsScore();
});
row.append(cb, mk('span', '', t[pk]));
pGrid.appendChild(row);
}
if (activeChaptersOf(prof).includes('baby_expecting') || normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle).includes('baby')) $('familyClinicDrawer').open = true;
setTexts({ hlthAutoLocBadge: `${t.hlthStdPrefix} ${t.countries[prof.country] || prof.country}` });
$('hlthOptMe').checked = ho.me !== false;
$('hlthOptKids').checked = Boolean(ho.kids);
$('hlthOptPartner').checked = Boolean(ho.partner);
$('hlthOptParents').checked = Boolean(ho.parents);
fillSel('hlthAgeSelect', t.ageGroups, AGE_GROUPS.includes(prof.ageGroup) ? prof.ageGroup : '40_49');
const grid = $('healthCardsGrid'); grid.replaceChildren();
for (const c of buildFamilyHealthCards(prof, state.lang)) {
const card = mk('article', `health-card${c.done ? ' is-checked-year' : ''}`);
const cols = mk('div', 'health-cols'), cFree = mk('div', 'health-col health-col-free'), cPlus = mk('div', 'health-col health-col-plus');
cFree.append(mk('span', 'health-col-tag', c.freeTag), mk('span', '', c.freeText));
cPlus.append(mk('span', 'health-col-tag', c.plusTag), mk('span', '', c.plusText));
cols.append(cFree, cPlus);
const acts = mk('div', 'health-actions-row');
acts.append(
mkBtn('btn btn-compact btn-primary', t.healthBookBtn, () => {
const slot = findFreeSlotForWork(prof.items, new Set(), 90);
prof.items.unshift(makeStep({ id: uid('hlth'), pillar: c.pillar, synergyPillars: ['self.body'], ...slot, goal: 'body', protected: true, ru: c.task, en: c.task, delegate: c.key === 'parents' ? 'caregiver' : c.key === 'partner' ? 'partner' : 'me' }));
saveState(); renderAll(); announceStatus((tr) => tr.healthBookedBanner);
}),
mkBtn('btn btn-compact btn-subtle', c.done ? t.healthMarkedDoneBtn : t.healthDoneBtn, () => {
prof.healthDone = prof.healthDone || {};
const next = !prof.healthDone[c.key];
prof.healthDone[c.key] = next;
if (next) { const r = recordGentleAction(prof, `hlth_${c.key}`); if (r.incremented) announceStatus((tr) => tr.gentleDayAddedBanner(r.count)); }
saveState(); renderAll();
}),
mkBtn('btn btn-compact btn-subtle', t.healthShareBtn, () => openShareModal({ ru: c.task, en: c.task, day: 'WED', start: '09:30', end: '11:00', delegate: 'partner' }, c.scenario, c.title))
);
const top = mk('div'); top.append(mk('h3', 'pillar-name', c.title), cols);
card.append(top, acts); grid.appendChild(card);
}
}
function renderRadarSvg(scores, axes) {
const svg = $('radarSvg'); svg.replaceChildren();
svg.appendChild(svgEl('title', { id: 'radarChartTitle' }, state.lang === 'en' ? '5-Axis BRICS Women’s Harmony Radar' : 'Пятилучевая диаграмма Индекса женщины-лидера БРИКС'));
const cx = 150, cy = 142, R = 88, ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / 5;
for (const r of [0.25, 0.5, 0.75, 1]) svg.appendChild(svgEl('polygon', { points: [0, 1, 2, 3, 4].map((i) => `${(cx + Math.cos(ang(i)) * R * r).toFixed(1)},${(cy + Math.sin(ang(i)) * R * r).toFixed(1)}`).join(' '), fill: 'none', stroke: 'currentColor', 'stroke-opacity': '0.18' }));
for (let i = 0; i < 5; i += 1) {
const a = ang(i);
svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: (cx + Math.cos(a) * R).toFixed(1), y2: (cy + Math.sin(a) * R).toFixed(1), stroke: 'currentColor', 'stroke-opacity': '0.2' }));
svg.appendChild(svgEl('text', { x: (cx + Math.cos(a) * (R + 24)).toFixed(1), y: (cy + Math.sin(a) * (R + 18)).toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: 'currentColor', 'font-size': '9.5', 'font-weight': '700' }, axes[i] || ''));
}
svg.appendChild(svgEl('polygon', { points: scores.map((v, i) => { const d = R * Math.max(0.2, Math.min(1, v / 4)), a = ang(i); return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`; }).join(' '), class: 'radar-data-poly' }));
}
function renderIndexAndAdvisor() {
const t = getT(), prof = activeProfile(), { conflicts, conflictIds } = detectTimeOverlaps(prof.items), { statusByPillar } = computePillarTrafficLights(prof.items, conflictIds);
const vals = QUIZ_KEYS.map((k) => state.diagAnswers[k] || 4), tot = Math.round((vals.reduce((a, b) => a + b, 0) / 20) * 100);
const tier = t.diagnostic.tiers.find((tr) => tot >= tr.min && tot <= tr.max) || t.diagnostic.tiers[2];
bindT(t, ['pIndexTitle', 'pIndexSub', 'advisorBoxTitle', 'harmonyScoreLabel', 'reclaimedHoursLabel', 'archivedWinsLabel', 'diagBoxTitle', 'diagBoxSub', 'diagApplyTipBtn', 'diagShareBtn']);
setTexts({ harmonyScoreVal: `${computeHarmonyScore(prof.items, conflicts.length)} / 100`, reclaimedHoursVal: `+${computeReclaimedHours(prof.items, prof.bonusHours).toFixed(1)} ${state.lang === 'en' ? 'hrs' : 'ч'}`, archivedWinsVal: String(prof.archivedWins || 0), indexTotalVal: `${tot} / 100`, diagLevelBadge: tier.title, diagSummaryText: tier.summary });
const ul = $('advisorTipsList'); ul.replaceChildren();
const tip = (b, txt, lbl, fn) => { const li = mk('li', 'advisor-tip-card'); li.append(mk('span', 'advisor-tip-badge', b), mk('p', 'pillar-desc', txt), mkBtn('btn btn-compact btn-subtle', lbl, fn)); ul.appendChild(li); };
if (conflicts.length) tip(t.advisorTips.conflict.badge, t.advisorTips.conflict.text, t.advisorTips.conflict.actionLabel, handleResolveClashes);
const red = PILLAR_KEYS.find((pk) => statusByPillar[pk] === 'red');
if (red) tip(t.advisorTips.blindspot.badge, t.advisorTips.blindspot.text(getPillarMeta(red).name), t.advisorTips.blindspot.actionLabel, () => openItemDialog(red, null));
const solo = prof.items.filter((i) => !i.done && i.pillar.startsWith('work.') && i.delegate === 'me');
if (solo.length) tip(t.advisorTips.overloadedMeWork.badge, t.advisorTips.overloadedMeWork.text, t.advisorTips.overloadedMeWork.actionLabel, () => { solo[0].delegate = 'ai'; saveState(); renderAll(); });
const syns = prof.items.filter((i) => getItemSynergies(i).length > 0);
if (syns.length) tip(t.advisorTips.synergyHighlight.badge, t.advisorTips.synergyHighlight.text(syns.length), t.advisorTips.synergyHighlight.actionLabel, () => { activeLens = 'synergies'; applySpotlightClasses(); $('contoursSection').scrollIntoView({ behavior: 'smooth' }); });
if (!conflicts.length && !red) tip(t.advisorTips.strongHarmony.badge, t.advisorTips.strongHarmony.text, t.advisorTips.strongHarmony.actionLabel, downloadIcsCalendar);
renderRadarSvg(vals, t.diagnostic.axes);
const qc = $('quizContainer'); qc.replaceChildren();
for (const q of t.diagnostic.questions) {
const fs = mk('fieldset', 'diag-fieldset'), ow = mk('div', 'diag-options-list');
ow.id = `qw_${q.id}`; fs.append(mk('legend', 'diag-legend', q.legend), ow); qc.appendChild(fs);
renderChoiceList(ow.id, 'diag-opt-row', 'radio', q.id, q.id, q.options, (v) => (state.diagAnswers[q.id] || 4) === v, (v) => { state.diagAnswers[q.id] = v; saveState(); renderIndexAndAdvisor(); });
}
$('diagApplyTipBtn').onclick = () => { prof.items.unshift(makeStep({ id: uid('diag'), pillar: tier.recPillar, synergyPillars: ['family.council'], ...findFreeSlotForWork(prof.items, new Set(), 60), ru: tier.recText, en: tier.recText, delegate: 'ai' })); saveState(); renderAll(); $('contoursSection').scrollIntoView({ behavior: 'smooth' }); };
$('diagShareBtn').onclick = () => {
const s = state.lang === 'en' ? `Lady Zi BRICS Harmony Index (${ownerOf(prof)}): ${tot}/100 — ${tier.title}` : `Индекс гармонии Lady Zi (${ownerOf(prof)}): ${tot}/100 — ${tier.title}`;
openShareModal({ ru: s, en: s, day: 'FLEX', start: '', end: '', delegate: 'partner' }, 'friend_gift', s);
};
}
function renderBricsModalContent() {
const t = getT();
bindT(t, ['bricsDialogTitle', 'bricsQuote', 'matrixCaption', 'thContour', 'qrBoxTitle', 'qrBoxSub', 'dataToolsTitle', 'exportJsonBtn', 'resetDemoBtn', 'bricsCloseBtn']);
setTexts({ modalIcsBtn: t.icsExportBtn, modalPrintBtn: t.printPlanBtn, importJsonTriggerBtn: t.importJsonBtn });
const tb = $('bricsMatrixBody'); tb.replaceChildren();
for (const row of t.matrixRows) {
const tr = mk('tr');
row.forEach((c, i) => { const cell = mk(i === 0 ? 'th' : 'td', '', c); if (i === 0) cell.setAttribute('scope', 'row'); tr.appendChild(cell); });
tb.appendChild(tr);
}
const bio = $('bricsBioBox'); bio.replaceChildren();
for (const ln of t.bricsBio) bio.appendChild(mk('p', '', ln));
const url = window.location.protocol.startsWith('http') && !/localhost|127\.0\.0\.1/.test(window.location.hostname) && window.location.href.length <= 52 ? window.location.href : 'https://jupitergroop.github.io/lady-zi/';
const mat = generateQrMatrix(url), n = mat.length, tot = n + 4, svg = svgEl('svg', { viewBox: `0 0 ${tot} ${tot}`, 'aria-hidden': 'true' });
svg.appendChild(svgEl('rect', { width: tot, height: tot, fill: '#ffffff' }));
for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (mat[y][x]) svg.appendChild(svgEl('rect', { x: x + 2, y: y + 2, width: 1, height: 1, fill: '#0f172a' }));
$('qrSvgContainer').replaceChildren(svg);
}
function renderPaywallContent() {
const t = getT(), isEn = state.lang === 'en', sub = state.subscription || { trialActive: false, plan: 'yearly' };
bindT(t, ['paywallDialogTitle', 'paywallDialogSub', 'paywallTl1Title', 'paywallTl1Sub', 'paywallTl2Title', 'paywallTl2Sub', 'paywallTl3Title', 'paywallTl3Sub', 'paywallPlansLegend', 'paywallBadgeBest', 'paywallPlanYearlyTitle', 'paywallPlanMonthlyTitle', 'paywallFeaturesTitle', 'paywallLegalNote']);
setTexts({
paywallYearlyPrice: isEn ? SUBSCRIPTION_PLANS.yearly.priceEn : SUBSCRIPTION_PLANS.yearly.priceRu,
paywallYearlySub: isEn ? SUBSCRIPTION_PLANS.yearly.perMonthEn : SUBSCRIPTION_PLANS.yearly.perMonthRu,
paywallMonthlyPrice: isEn ? SUBSCRIPTION_PLANS.monthly.priceEn : SUBSCRIPTION_PLANS.monthly.priceRu,
paywallMonthlySub: isEn ? SUBSCRIPTION_PLANS.monthly.perMonthEn : SUBSCRIPTION_PLANS.monthly.perMonthRu,
cancelPaywallBtn: t.cancelBtn, paywallActivateBtn: sub.trialActive ? t.paywallManageActiveBtn : t.paywallActivateBtn
});
$('planYearlyRadio').checked = sub.plan !== 'monthly';
$('planMonthlyRadio').checked = sub.plan === 'monthly';
const ul = $('paywallFeaturesList'); ul.replaceChildren();
for (const f of t.paywallFeatures) ul.appendChild(mk('li', '', f));
const b = $('paywallActiveBanner');
if (sub.trialActive) { const ch = SUBSCRIPTION_PLANS[sub.plan] || SUBSCRIPTION_PLANS.yearly; b.hidden = false; b.textContent = t.paywallActiveStatus(isEn ? ch.priceEn : ch.priceRu); }
else { b.hidden = true; b.textContent = ''; }
}
const NTFY_BASE = 'https://ntfy.sh/ladyzi_v10_';
const CAN_SYNC = typeof window !== 'undefined' && typeof window.fetch === 'function' && /^https?:/.test(window.location?.protocol || '');
let circleEs = null, circleEsTopic = '', circleLiveOk = false;
const circlePolled = new Set(), livePosts = {}, liveBeacons = [], liveVotes = {};
const sanitizeAnonText = (s) => String(s || '').replace(/\S+@\S+\.\S+/g, '[почта скрыта]').replace(/(?:\+?\d[\s()-]*){10,}/g, '[номер скрыт]').trim().slice(0, 520);
async function askGeminiOptional(prompt, onReply) {
if (!CAN_SYNC) return;
let key = '';
try { key = (localStorage.getItem(GEMINI_KEY) || '').trim(); } catch (_) {}
if (!key) return;
try {
const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
method: 'POST', headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 220, temperature: 0.7 } })
});
if (!r.ok) return;
const j = await r.json(), txt = j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
if (txt && txt.length > 15) onReply(txt.slice(0, 520));
} catch (_) {}
}
function ensureCircleState() {
const prof = activeProfile();
if (!state.circle || typeof state.circle !== 'object') {
state.circle = { cid: uid('cl'), maskIdx: 0, mode: 'rooms', roomId: prof.hasPartner === false ? 'divorce' : 'overload', pairIdx: 1, turnCount: 0, hugs: {}, votes: {}, hiddenMsgs: {}, posts: {}, beacons: [] };
}
if (!state.circle.cid) state.circle.cid = uid('cl');
if (!state.circle.votes) state.circle.votes = {};
if (!state.circle.hiddenMsgs) state.circle.hiddenMsgs = {};
if (!state.circle.blockedAuthors) state.circle.blockedAuthors = {};
return state.circle;
}
const circleTopicOf = (cs, roomId) => (cs.mode === 'beacon' ? 'beacons' : cs.mode === 'pair' ? `pr_${roomId}_${(cs.pairIdx || 1) % 4}` : `rm_${roomId}`);
function ingestLiveCircleLine(topic, line) {
if (!line) return false;
try {
const env = JSON.parse(line);
if (env?.event !== 'message' || typeof env.message !== 'string') return false;
const d = JSON.parse(env.message);
if (!d || typeof d.id !== 'string' || typeof d.text !== 'string' || typeof d.mask !== 'string') return false;
const cs = ensureCircleState(), clean = sanitizeAnonText(d.text), mask = d.mask.slice(0, 48);
if (!clean) return false;
if (d.kind === 'beacon') {
if (liveBeacons.some((b) => b.id === d.id) || (cs.beacons || []).some((b) => b.id === d.id)) return false;
liveBeacons.unshift({ id: d.id, text: clean, waiting: 1 });
if (liveBeacons.length > 20) liveBeacons.length = 20;
return true;
}
if (d.kind === 'vote') {
const oi = Number(clean);
if (oi >= 0 && oi <= 2) { liveVotes[topic] = liveVotes[topic] || [0, 0, 0]; liveVotes[topic][oi] += 1; return true; }
return false;
}
livePosts[topic] = livePosts[topic] || [];
if (livePosts[topic].some((m) => m.id === d.id)) return false;
const localThread = `${cs.mode}:${cs.roomId}`;
if ((cs.posts[localThread] || []).some((m) => m.id === d.id)) return false;
livePosts[topic].push({ id: d.id, mine: d.cid === cs.cid, author: mask, text: clean, hugs: 1 });
if (livePosts[topic].length > 35) livePosts[topic].shift();
return true;
} catch (_) { return false; }
}
function syncCircleChannel(topic) {
if (!CAN_SYNC || !topic) return;
if (!circlePolled.has(topic)) {
circlePolled.add(topic);
fetch(`${NTFY_BASE}${topic}/json?poll=1&since=24h`).then((r) => (r.ok ? r.text() : '')).then((txt) => {
circleLiveOk = true;
let changed = false;
for (const ln of String(txt || '').split('\n')) if (ingestLiveCircleLine(topic, ln)) changed = true;
if (changed || $('mainCanvas')?.getAttribute('data-mob-view') === 'circle') renderCircleSection();
}).catch(() => {});
}
if (typeof window.EventSource === 'function' && circleEsTopic !== topic) {
try { circleEs?.close(); } catch (_) {}
circleEsTopic = topic;
try {
circleEs = new window.EventSource(`${NTFY_BASE}${topic}/sse`);
circleEs.onopen = () => { if (!circleLiveOk) { circleLiveOk = true; setTexts({ circleLiveStatusBadge: getT().circleLiveOnline }); } };
circleEs.onmessage = (ev) => { circleLiveOk = true; if (ingestLiveCircleLine(topic, JSON.stringify({ event: 'message', message: ev.data }))) renderCircleSection(); };
} catch (_) {}
}
}
function publishCircleEvent(topic, payload) {
if (!CAN_SYNC || !topic) return;
fetch(`${NTFY_BASE}${topic}`, { method: 'POST', body: JSON.stringify(payload) }).catch(() => {});
}
function renderCircleSection() {
const t = getT(), cd = getCircleInitData(state.lang), cs = ensureCircleState();
const masks = cd.masks, myMask = masks[cs.maskIdx % masks.length] || masks[0];
const room = cd.rooms.find((r) => r.id === cs.roomId) || cd.rooms[0];
cs.roomId = room.id;
const topic = circleTopicOf(cs, room.id);
syncCircleChannel(topic);
bindT(t, ['circleTitle', 'circleSub', 'circleMaskPrefix', 'circleSafeRule', 'circleBeaconTitle', 'circleBeaconSub', 'circleBeaconCreateBtn', 'circleSendBtn']);
setTexts({
circleCurrentMask: myMask,
nextMaskBtn: t.circleNextMaskBtn,
circleLiveStatusBadge: circleLiveOk || CAN_SYNC ? t.circleLiveOnline : t.circleLiveLocal,
circleModeRoomsBtn: t.circleTabRooms,
circleModePairBtn: t.circleTabPair,
circleModeBeaconBtn: t.circleTabBeacon,
circlePairBannerText: t.circlePairBanner,
rematchPairBtn: t.circlePairMatchBtn
});
$('circleMsgInput').placeholder = t.circleInputPlaceholder;
$('circleBeaconInput').placeholder = t.circleBeaconPlaceholder;
for (const [m, id] of [['rooms', 'circleModeRoomsBtn'], ['pair', 'circleModePairBtn'], ['beacon', 'circleModeBeaconBtn']]) {
$(id).setAttribute('aria-pressed', String(cs.mode === m));
}
$('circlePairBannerBox').hidden = cs.mode !== 'pair';
$('circleBeaconPanel').hidden = cs.mode !== 'beacon';
$('circleRoomsNav').hidden = cs.mode === 'beacon';
const rNav = $('circleRoomsNav'); rNav.replaceChildren();
for (const r of cd.rooms) {
const b = mkBtn('circle-room-btn', '', () => {
cs.roomId = r.id; saveState(); renderCircleSection();
b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
});
b.setAttribute('aria-pressed', String(r.id === room.id));
b.append(mk('span', 'circle-room-title', r.title), mk('span', 'circle-room-count', String(r.online)));
rNav.appendChild(b);
}
if (cs.mode === 'beacon') {
const bList = $('circleBeaconsList'); bList.replaceChildren();
const allBeacons = [...(cs.beacons || []), ...liveBeacons, ...cd.beacons];
for (const bc of allBeacons) {
const card = mk('div', 'beacon-item-card');
card.append(mk('span', '', `${bc.text} (${bc.waiting})`), mkBtn('btn btn-compact btn-subtle', t.circleJoinBeaconBtn, () => {
cs.mode = 'pair';
const threadKey = `pair:${room.id}`;
cs.posts[threadKey] = cs.posts[threadKey] || [];
cs.posts[threadKey].push({ id: uid('cm'), author: masks[(cs.maskIdx + 3) % masks.length], text: bc.text, hugs: 2 });
saveState(); renderCircleSection();
}));
bList.appendChild(card);
}
}
const partnerMask = masks[(cs.maskIdx + (cs.pairIdx || 1) + 1) % masks.length];
const isPair = cs.mode === 'pair', isBeacon = cs.mode === 'beacon';
setTexts({
circleActiveRoomTitle: isPair ? `${room.title} · ${partnerMask}` : isBeacon ? t.circleTabBeacon : room.title,
circleActiveRoomSub: isPair ? t.circlePairBanner : room.sub,
circleOnlineBadge: isPair ? '1 : 1' : `${room.online}`
});
const fd = getFloUpgradeData(state.lang), poll = fd.polls[room.id], pBox = $('circlePollBox');
pBox.hidden = isBeacon || !poll;
pBox.replaceChildren();
if (!isBeacon && poll) {
const myVote = cs.votes[room.id], lv = liveVotes[topic] || [0, 0, 0];
const counts = poll.weights.map((w, idx) => w + (lv[idx] || 0) + (myVote === idx ? 1 : 0));
const sumC = counts.reduce((a, b) => a + b, 0) || 1;
pBox.append(mk('span', 'micro-kicker', t.circlePollTag), mk('strong', 'circle-poll-q', poll.q));
const oWrap = mk('div', 'circle-poll-opts');
poll.opts.forEach((optTxt, idx) => {
const pct = Math.round((counts[idx] / sumC) * 100);
const ob = mkBtn(`circle-poll-opt-btn${myVote === idx ? ' is-voted' : ''}`, '', () => {
if (cs.votes[room.id] !== idx) {
cs.votes[room.id] = idx;
publishCircleEvent(topic, { id: uid('vt'), cid: cs.cid, kind: 'vote', mask: myMask, text: String(idx), ts: Date.now() });
saveState(); renderCircleSection();
}
});
ob.append(mk('span', '', optTxt));
if (myVote !== undefined) ob.append(mk('span', 'circle-poll-pct', `${pct}%`));
oWrap.appendChild(ob);
});
pBox.appendChild(oWrap);
}
const threadKey = `${cs.mode}:${room.id}`;
const baseMsgs = isPair
? [{ id: `${room.id}_p1`, author: partnerMask, text: room.msgs[0].text, hugs: 1 }]
: isBeacon
? [{ id: 'bc_welcome', author: t.circleModeratorTag, text: room.psychReply, hugs: 5, psych: true }]
: [...room.msgs, { id: `${room.id}_psy0`, author: t.circleModeratorTag, text: room.psychReply, hugs: 6, psych: true }];
const remoteMsgs = isBeacon ? [] : (livePosts[topic] || []);
const allMsgs = [...baseMsgs, ...remoteMsgs, ...(cs.posts[threadKey] || [])].filter((m) => !cs.hiddenMsgs[m.id] && !(m.author && !m.mine && !m.psych && cs.blockedAuthors[m.author]));
const mWrap = $('circleMessagesList'); mWrap.replaceChildren();
let lastPsychIdx = -1;
allMsgs.forEach((m, idx) => { if (m.psych) lastPsychIdx = idx; });
allMsgs.forEach((m, idx) => {
const card = mk('article', `circle-msg-card${m.mine ? ' is-mine' : ''}${m.psych ? ' is-psych' : ''}`);
const meta = mk('div', 'circle-msg-meta'), actGrp = mk('div', 'circle-msg-actions');
const hugCount = (Number(m.hugs) || 0) + (cs.hugs[m.id] ? 1 : 0);
actGrp.appendChild(mkBtn('circle-hug-btn', `${t.circleHugBtn} · ${hugCount}`, () => {
cs.hugs[m.id] = !cs.hugs[m.id]; saveState(); renderCircleSection();
}));
if (!m.mine && !m.psych) {
actGrp.appendChild(mkBtn('circle-report-btn', t.circleReportBtn, () => {
cs.hiddenMsgs[m.id] = true; saveState(); renderCircleSection(); announceStatus((tr) => tr.circleReportedNote);
}));
if (m.author) {
actGrp.appendChild(mkBtn('circle-report-btn', t.circleBlockBtn, () => {
cs.blockedAuthors[m.author] = true; saveState(); renderCircleSection(); announceStatus((tr) => tr.circleBlockedNote);
}));
}
}
meta.append(mk('span', 'circle-msg-author', m.psych ? t.circleModeratorTag : m.mine ? myMask : m.author), actGrp);
card.append(meta, mk('p', 'circle-msg-text', m.text));
if (m.psych && idx === lastPsychIdx) {
const qRow = mk('div', 'psych-quick-chips'), roomChips = fd.quickRepliesByRoom?.[room.id] || fd.quickReplies;
for (const qr of roomChips) qRow.appendChild(mkBtn('psych-chip-btn', qr, () => submitCircleText(qr)));
card.appendChild(qRow);
}
mWrap.appendChild(card);
});
}
function renderAll() {
renderHeaderAndRadar(); renderDailyRitualSection(); renderCircleSection(); renderCapturePanel(); renderStrategySection();
renderWeekSection(); renderContoursAndGrants(); renderHealthShieldSection(); renderIndexAndAdvisor(); renderBricsModalContent();
renderPaywallContent(); applySpotlightClasses();
}
const ONB_HL_IDS = ['onbFieldCountry', 'onbFieldAge', 'onbFieldTradition', 'onbFieldSupport', 'onbFsFamily', 'onbFsWork'];
function clearOnbSuggestions() { for (const id of ONB_HL_IDS) $(id)?.classList.remove('is-suggested'); }
function renderOnbThemeGrid() {
const t = getT(), wrap = $('onbThemeGrid'), cur = PALETTES.includes(state.palette) ? state.palette : 'rose';
wrap.replaceChildren();
for (const pk of PALETTES) {
const btn = mkBtn('theme-pick-card', '', () => { state.palette = pk; saveState(); renderHeaderAndRadar(); renderOnbThemeGrid(); });
btn.setAttribute('aria-pressed', String(pk === cur));
const dot = mk('span', `tg-swatch tg-sw-${pk}`); dot.setAttribute('aria-hidden', 'true');
btn.append(dot, mk('span', '', t.palettes[pk] || pk));
wrap.appendChild(btn);
}
}
let onbStep = 1;
function setOnbStep(s) {
onbStep = Math.max(1, Math.min(3, s));
$('onboardingForm').setAttribute('data-onb-step', String(onbStep));
$('onbProg1').classList.toggle('is-active', onbStep >= 1);
$('onbProg2').classList.toggle('is-active', onbStep >= 2);
$('onbProg3').classList.toggle('is-active', onbStep >= 3);
$('cancelOnbBtn').hidden = onbStep !== 1;
$('onbBackBtn').hidden = onbStep === 1;
$('onbNextBtn').hidden = onbStep === 3;
$('onbSubmitBtn').hidden = onbStep !== 3;
}
let onbManualZodiac = false;
function syncOnbBirthUi() {
const t = getT(), raw = $('onbBirthInput').value, zk = zodiacFromBirthDate(raw), hint = $('onbBirthDetectedHint');
if (zk && ZODIAC_KEYS.includes(zk)) {
$('onbZodiacSelect').value = zk;
const ag = ageGroupFromBirthDate(raw, todayIso());
if (ag) $('onbAgeSelect').value = ag;
hint.hidden = false;
hint.textContent = `${t.horoDetectedPrefix} ${t.zodiacSigns[zk]}`;
} else {
hint.hidden = true;
hint.textContent = '';
}
}
function renderBodyCheckboxes(containerId, inputName, pfx, fd, selectedArr) {
const box = $(containerId); box.replaceChildren();
const set = new Set(selectedArr);
for (const b of fd.bodyStages) {
const row = mk('div', 'diag-opt-row'), cid = `${pfx}_${b.id}`, inp = mk('input'), lbl = mk('label', '', b.title);
inp.type = 'checkbox'; inp.name = inputName; inp.id = cid; inp.value = b.id; inp.checked = set.has(b.id);
inp.addEventListener('change', () => {
if (b.id === 'biorhythm' && inp.checked) {
const cyc = box.querySelector(`input[name="${inputName}"][value="cycle"]`);
if (cyc) cyc.checked = false;
} else if (b.id === 'cycle' && inp.checked) {
const bio = box.querySelector(`input[name="${inputName}"][value="biorhythm"]`);
if (bio) bio.checked = false;
}
if (![...box.querySelectorAll(`input[name="${inputName}"]:checked`)].length) inp.checked = true;
});
lbl.htmlFor = cid; row.append(inp, lbl); box.appendChild(row);
}
}
function syncOnbLifeSummary() {
const fd = getFloUpgradeData(state.lang), sumEl = $('onbLifeMultiSummary');
const vals = [...document.querySelectorAll('input[name="onb_life_chk"]:checked')].map((c) => c.value);
const titles = (vals.length ? vals : ['steady_life']).map((id) => fd.lifeChapters.find((c) => c.id === id)?.title.split(/[/:(]/)[0].trim()).filter(Boolean);
sumEl.textContent = titles.length <= 2 ? titles.join(' · ') : `${titles.slice(0, 2).join(' · ')} (+${titles.length - 2})`;
}
function renderThreeTierLifePicker(containerId, inputName, pfx, fd, t, curSet, onChange) {
const stack = $(containerId); stack.replaceChildren();
const appendGrid = (parent, tierKey) => {
const grid = mk('div', 'diag-options-list life-grid-2col');
for (const c of fd.lifeChapters.filter((x) => x.tier === tierKey)) {
const row = mk('div', 'diag-opt-row'), cid = `${pfx}_${c.id}`, inp = mk('input'), lbl = mk('label', '', c.title);
inp.type = 'checkbox'; inp.name = inputName; inp.id = cid; inp.value = c.id;
inp.checked = c.id === 'steady_life' ? (curSet.size === 0 || curSet.has('steady_life')) : curSet.has(c.id);
if (onChange) inp.addEventListener('change', onChange);
lbl.htmlFor = cid; row.append(inp, lbl); grid.appendChild(row);
}
parent.appendChild(grid);
};
for (const [tk, cls, hTxt, sTxt] of [
['harmony', 'life-block-group life-tier-harmony', t.lifeTierHarmony, t.lifeTierHarmonySub],
['transition', 'life-block-group life-tier-transition', t.lifeTierTransition, t.lifeTierTransitionSub]
]) {
const grp = mk('div', cls);
grp.append(mk('span', 'life-block-heading', hTxt), mk('p', 'life-tier-sub', sTxt));
appendGrid(grp, tk);
stack.appendChild(grp);
}
const hasCr = fd.lifeChapters.some((x) => x.tier === 'crisis' && curSet.has(x.id));
const det = mk('details', 'life-crisis-drawer');
det.open = hasCr;
const sum = mk('summary', 'life-crisis-summary', t.lifeTierCrisisSummary), cBody = mk('div', 'life-crisis-body');
cBody.appendChild(mk('p', 'life-tier-sub', t.lifeTierCrisisSub));
appendGrid(cBody, 'crisis');
det.append(sum, cBody);
stack.appendChild(det);
}
function openOnboardingDialog() {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile(), defC = COUNTRIES.includes(prof.country) ? prof.country : detectCountryFromTimezone();
onbManualZodiac = false;
bindT(t, ['onbDialogTitle', 'onbDialogSub', 'onbBirthLbl', 'onbThemeLegend', 'onbMoreSummary', 'onbNextBtn', 'onbBackBtn', 'onbEnableMysticLbl', 'onbZodiacLbl', 'onbBodyStageLbl', 'onbLifeChapterLbl', 'onbSmartBioLbl', 'onbSmartBioHint', 'onbNameLabel', 'onbCountryLbl', 'onbAgeLbl', 'onbTraditionLbl', 'onbSupportLbl', 'onbFamilyLegend', 'onbHasPartnerLbl', 'onbHasKidsLbl', 'onbHasParentsLbl', 'onbTrackCycleLbl', 'onbFamilyHealthLbl', 'onbWorkLegend', 'onbPainLegend', 'onbRestoreLegend', 'onbSubmitBtn']);
renderBodyCheckboxes('onbBodyMultiContainer', 'onb_body_chk', 'onb_bs', fd, normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle));
renderThreeTierLifePicker('onbLifeMultiContainer', 'onb_life_chk', 'onb_lc', fd, t, new Set(activeChaptersOf(prof)), syncOnbLifeSummary);
$('onbLifeMultiDetails').open = false;
syncOnbLifeSummary();
setTexts({ cancelOnbBtn: state.onboardingDone ? t.cancelBtn : t.onbDemoSkipBtn });
renderOnbThemeGrid();
clearOnbSuggestions();
setOnbStep(1);
$('onbSmartBioInput').value = '';
$('onbSmartBioInput').placeholder = t.onbSmartBioPlaceholder;
$('onbNameInput').placeholder = t.onbNamePlaceholder;
$('onbNameInput').value = tgWebApp?.initDataUnsafe?.user?.first_name || (state.activeProfileId === 'personal_clean' ? extractFirstName(ownerOf(prof)) : '') || '';
$('onbBirthInput').value = prof.birthDate && /^\d{4}-/.test(prof.birthDate) ? prof.birthDate : '';
fillSel('onbCountrySelect', t.countries, defC);
setTexts({ onbAutoLocPill: `${t.autoLocPrefix} ${t.countries[defC] || defC}` });
fillSel('onbAgeSelect', t.ageGroups, AGE_GROUPS.includes(prof.ageGroup) ? prof.ageGroup : '30_39');
fillSel('onbTraditionSelect', t.traditions, TRADITIONS.includes(prof.tradition) ? prof.tradition : COUNTRY_DEFAULTS[defC] || 'secular');
fillSel('onbSupportSelect', t.supportModes, SUPPORTS.includes(prof.supportMode) ? prof.supportMode : 'kin');
fillSel('onbZodiacSelect', t.zodiacSigns, ZODIAC_KEYS.includes(prof.zodiacSign) ? prof.zodiacSign : 'libra');
syncOnbBirthUi();
$('onbFieldCountry').classList.add('is-suggested');
$('onbHasPartner').checked = prof.hasPartner !== false;
$('onbHasKids').checked = prof.hasKids !== false;
$('onbTrackCycle').checked = prof.trackCycle !== false;
$('onbFamilyHealth').checked = true;
$('onbEnableMystic').checked = prof.enableMystic !== false;
renderChoiceList('onbWorkContainer', 'diag-opt-row', 'radio', 'onb_work_mode', 'onb_wm', t.onbWorkModes, (v) => v === (WORK_MODES.includes(prof.workMode) ? prof.workMode : 'career'));
renderChoiceList('onbPainContainer', 'diag-opt-row', 'radio', 'onb_pain', 'onb_pain', t.onbPains, (v) => v === (prof.pain || 'overload'));
renderChoiceList('onbRestoreContainer', 'diag-opt-row', 'radio', 'onb_restore', 'onb_res', t.onbRestores, (v) => v === (RESTORES.includes(prof.restorePref) ? prof.restorePref : 'tea'));
$('onboardingDialog').showModal();
}
const openPaywallDialog = () => { renderPaywallContent(); $('paywallDialog').showModal(); };
function handleRitualDumpSubmit(raw) {
const clean = String(raw || '').trim();
if (!clean) { $('ritualInput').focus(); return; }
const prof = activeProfile(), fn = extractFirstName(ownerOf(prof));
const resp = buildDailyCoachResponse(clean, prof.energy || 'steady', state.lang, fn, prof.items, { cyclePhase: prof.cyclePhase, restorePref: prof.restorePref, ritualMode: getRitualMode(), hasPartner: prof.hasPartner !== false, supportMode: prof.supportMode });
prof.energy = resp.energy;
if (resp.added.length) { prof.items.unshift(...resp.added); lastParsedBatch = resp.added; }
lastCoachOverride = { lang: state.lang, data: resp };
$('ritualInput').value = '';
if ($('writeInsteadDetails')?.open) $('writeInsteadDetails').open = false;
saveState();
announceStatus((tr) => tr.parsedBanner(resp.added.length, detectTimeOverlaps(prof.items).conflicts.length, computeReclaimedHours(resp.added, 0)));
renderAll();
askGeminiOptional(
state.lang === 'en'
? `You are Lady Zi, a warm empathetic women's balance coach. Address ${fn} gently in 2 short sentences acknowledging: "${clean}".`
: `Ты — бережная женская помощница Lady Zi. Ответь ${fn} тепло и чутко в 2 коротких предложениях без канцелярита на её слова: «${clean}».`,
(aiTxt) => { if (lastCoachOverride?.data === resp) { resp.empathy = aiTxt; renderDailyRitualSection(); } }
);
}
function openItemDialog(defPillar = 'self.mind', editItem = null, prefillDateIso = '') {
const t = getT(), team = getTeam();
bindT(t, ['addTitleLabel', 'addNoteLabel', 'addPillarLabel', 'addSynergyLegend', 'addDateLabel', 'addDayLabel', 'addStartLabel', 'addEndLabel', 'addGoalLabel', 'addRecurringLabel', 'addProtectedLabel', 'addDelegateLegend', 'saveItemBtn']);
setTexts({ itemDialogTitle: editItem ? t.itemDialogEditTitle : t.itemDialogAddTitle, cancelItemBtn: t.cancelBtn });
$('addNoteInput').placeholder = t.addNotePlaceholder;
const fill = (id, list) => { const s = $(id); s.replaceChildren(); for (const [v, l] of list) { const o = mk('option', '', l); o.value = v; s.appendChild(o); } return s; };
const pSel = fill('addPillarSelect', PILLAR_KEYS.map((pk) => [pk, `${getPillarMeta(pk).kicker} — ${getPillarMeta(pk).name}`]));
const gSel = fill('addGoalSelect', GOALS.map((g) => [g, t.goalShort[g]]));
const dSel = fill('addDaySelect', DAYS.map((d) => [d, t.days[d]]));
const syns = editItem ? getItemSynergies(editItem) : [];
renderChoiceList('addSynergyGroup', 'radio-row', 'checkbox', 'synergy_pillars', 'syn_chk', t.synergyOptions, (v) => syns.includes(v));
const selDel = editItem ? editItem.delegate : defPillar.startsWith('work.') ? 'ai' : 'me';
renderChoiceList('addDelegateRadios', 'radio-row', 'radio', 'delegate', 'del_rad', DELEGATES.map((d) => ({ val: d, label: team[d] || d })), (v) => v === selDel);
$('itemEditId').value = editItem ? editItem.id : '';
$('addTitleInput').value = editItem ? titleOf(editItem) : '';
$('addNoteInput').value = editItem ? noteOf(editItem) : '';
const effIso = editItem ? (editItem.dateIso || '') : prefillDateIso;
$('addDateInput').value = effIso;
pSel.value = editItem ? editItem.pillar : defPillar;
gSel.value = editItem ? editItem.goal : /soul|traditions/.test(defPillar) ? 'soul' : /mind|kids/.test(defPillar) ? 'mind' : /body|parents/.test(defPillar) ? 'body' : 'path';
dSel.value = editItem ? editItem.day : (weekdayOfIso(effIso) || 'WED');
$('addStartInput').value = editItem?.start || '11:00';
$('addEndInput').value = editItem?.end || '12:00';
$('addRecurringCheck').checked = Boolean(editItem?.recurring);
$('addProtectedCheck').checked = editItem ? Boolean(editItem.protected) : defPillar.startsWith('family.') || defPillar.startsWith('self.');
$('itemDialog').showModal();
}
function openStrategyDialog(gid) {
const t = getT(), g = activeProfile().strategyGoals.find((x) => x.id === gid);
if (!g) return;
bindT(t, ['strategyDialogTitle', 'editGoalTitleLabel', 'editGoalMembersLabel', 'editGoalHorizonLabel', 'saveStrategyBtn']);
setTexts({ cancelStrategyBtn: t.cancelBtn });
$('editGoalIdInput').value = g.id;
$('editGoalTitleInput').value = state.lang === 'en' ? g.titleEn : g.titleRu;
$('editGoalMembersInput').value = state.lang === 'en' ? g.membersEn : g.membersRu;
$('editGoalHorizonInput').value = state.lang === 'en' ? g.horizonEn : g.horizonRu;
$('strategyDialog').showModal();
}
function openProfileDialog() {
const t = getT(), presets = buildProfilePresets();
bindT(t, ['profileDialogTitle', 'profileSelectLegend', 'profileOwnerLabel', 'profilePartnerLabel', 'profileKidsLabel', 'profileCareLabel', 'profileSaveBtn']);
setTexts({ cancelProfileBtn: t.cancelBtn });
const fill = (p) => { const tm = p.team[state.lang] || p.team.ru; $('profileOwnerInput').value = ownerOf(p); $('profilePartnerInput').value = tm.partner; $('profileKidsInput').value = tm.kids; $('profileCareInput').value = tm.caregiver; };
renderChoiceList('profileRadiosContainer', 'diag-opt-row', 'radio', 'selected_profile', 'prof_rad', Object.keys(presets).map((pid) => ({ val: pid, label: state.lang === 'en' ? presets[pid].labelEn : presets[pid].labelRu })), (v) => v === state.activeProfileId, (pid) => fill(state.profiles[pid] || presets[pid]));
fill(activeProfile());
$('profileDialog').showModal();
}
function updateShareModalText() {
const msg = buildMessageTemplate(currentShareContext.scenario, state.lang, currentShareContext.taskText, currentShareContext.slotLabel, ownerOf());
$('shareMsgText').value = msg;
const enc = encodeURIComponent(msg);
$('tgShareLink').href = `https://t.me/share/url?url=${encodeURIComponent('https://jupiter-wisdom-tales.com')}&text=${enc}`;
$('waShareLink').href = `https://wa.me/?text=${enc}`;
}
function openShareModal(item, forced = null, customQuote = '') {
const t = getT();
bindT(t, ['shareDialogTitle', 'shareScenarioLegend', 'shareMsgLabel', 'storyCardBtn', 'nativeShareBtn']);
setTexts({ copyShareBtn: t.copyBtn });
$('nativeShareBtn').hidden = typeof navigator.share !== 'function';
const { conflictIds } = detectTimeOverlaps(activeProfile().items);
const scen = forced || (item.id && conflictIds.has(item.id) ? 'boundary' : ['caregiver', 'kids', 'ai'].includes(item.delegate) ? item.delegate : 'partner');
const txt = titleOf(item);
currentShareContext = { taskText: txt, slotLabel: formatSlotBadge(item), scenario: scen, customQuote: customQuote || txt };
renderChoiceList('shareScenarioRadios', 'radio-row', 'radio', 'share_scenario', 'scen', Object.entries(t.shareScenarios).map(([val, label]) => ({ val, label })), (v) => v === scen, (k) => { currentShareContext.scenario = k; updateShareModalText(); });
updateShareModalText();
$('shareDialog').showModal();
}
function handleResolveClashes() {
const prof = activeProfile(), res = resolveAllOverlaps(prof.items);
if (res.changed && res.nextSlot) {
prof.bonusHours = Math.round(((prof.bonusHours || 0) + 0.8) * 10) / 10;
if (activeLens === 'conflicts') activeLens = 'all';
saveState(); renderAll();
announceStatus((tr) => tr.resolvedBanner(`${tr.daysShort[res.nextSlot.day]} ${res.nextSlot.start}–${res.nextSlot.end}`));
}
}
function downloadIcsCalendar() {
downloadBlob(new Blob([generateIcsContent(activeProfile().items, state.lang, ownerOf())], { type: 'text/calendar;charset=utf-8' }), 'lady-zi-week.ics');
announceStatus((tr) => tr.icsDownloadedBanner);
}
for (const [m, id] of [['morning', 'ritualModeMorningBtn'], ['evening', 'ritualModeEveningBtn']]) click(id, () => { state.ritualMode = m; lastCoachOverride = null; saveState(); renderDailyRitualSection(); });
for (const [e, id] of [['low', 'energyBtnLow'], ['steady', 'energyBtnSteady'], ['high', 'energyBtnHigh']]) click(id, () => { activeProfile().energy = e; lastCoachOverride = null; saveState(); renderDailyRitualSection(); });
for (const [c, id] of [['rise', 'cycleBtnRise'], ['peak', 'cycleBtnPeak'], ['sensitive', 'cycleBtnSensitive'], ['rest', 'cycleBtnRest']]) click(id, () => { activeProfile().cyclePhase = c; lastCoachOverride = null; saveState(); renderDailyRitualSection(); });
click('toggleBioModeBtn', () => { const p = activeProfile(); p.trackCycle = p.trackCycle === false; saveState(); renderDailyRitualSection(); });
click('startBreathBtn', toggleBreathingPacer);
click('ritualProtectLoadBtn', handleResolveClashes);
click('closeDayBtn', () => { const p = activeProfile(), d = todayIso(); p.dayClosedDate = d; recordGentleAction(p, `evening_${d}`); saveState(); renderDailyRitualSection(); announceStatus((tr) => tr.dayClosedBanner); });
click('nextSparkBtn', () => { state.sparkIndex = (state.sparkIndex || 0) + 1; saveState(); renderDailyRitualSection(); });
for (const [id, key] of [['sendPartnerSparkBtn', 'primary'], ['sendKidsSparkBtn', 'secondary']]) click(id, () => {
const sp = getConnectionSparks(state.lang, state.sparkIndex, profOpts())[key];
openShareModal({ ru: sp.text, en: sp.text, day: 'FLEX', start: '', end: '', delegate: sp.delegate }, sp.scenario, `«${sp.text}»`);
});
click('openStoryCardBtn', () => shareOrDownloadStoryCard(''));
click('storyCardBtn', () => shareOrDownloadStoryCard(currentShareContext.customQuote || ''));
$('ritualForm').addEventListener('submit', (e) => { e.preventDefault(); handleRitualDumpSubmit($('ritualInput').value); });
click('ritualSosBtn', () => {
const c = getContextualViralCards(state.lang, profOpts())[0];
openShareModal({ ru: c.task, en: c.task, day: 'FLEX', start: '', end: '', delegate: 'partner' }, c.scenario, c.title);
});
for (const id of ['ritualPersonalizeBtn', 'openOnboardingBtn', 'mobNavSettingsBtn']) click(id, openOnboardingDialog);
click('cancelOnbBtn', () => { if (!state.onboardingDone) { state.onboardingDone = true; saveState(); } $('onboardingDialog').close(); });
for (const [b, d] of [['cancelPaywallBtn', 'paywallDialog'], ['cancelItemBtn', 'itemDialog'], ['cancelStrategyBtn', 'strategyDialog'], ['cancelProfileBtn', 'profileDialog']]) click(b, () => $(d).close());
$('onbCountrySelect').addEventListener('change', (e) => {
const c = e.target.value, t = getT();
setTexts({ onbAutoLocPill: `${t.autoLocPrefix} ${t.countries[c] || c}` });
if (COUNTRY_DEFAULTS[c]) { $('onbTraditionSelect').value = COUNTRY_DEFAULTS[c]; $('onbFieldTradition').classList.add('is-suggested'); }
});
$('onbBirthInput').addEventListener('input', syncOnbBirthUi);
$('onbBirthInput').addEventListener('change', syncOnbBirthUi);
$('onbZodiacSelect').addEventListener('change', () => { onbManualZodiac = true; });
$('onbSmartBioInput').addEventListener('input', (e) => {
clearOnbSuggestions();
const res = parseOnboardingBio(e.target.value), v = res.values, t = getT();
if (v.birthDate && /^\d{4}-/.test(v.birthDate)) { $('onbBirthInput').value = v.birthDate; syncOnbBirthUi(); }
if (v.zodiacSign && ZODIAC_KEYS.includes(v.zodiacSign)) { $('onbZodiacSelect').value = v.zodiacSign; onbManualZodiac = true; }
if (v.country) $('onbCountrySelect').value = v.country;
if (v.ageGroup) $('onbAgeSelect').value = v.ageGroup;
if (v.tradition) $('onbTraditionSelect').value = v.tradition;
else if (v.country && COUNTRY_DEFAULTS[v.country]) $('onbTraditionSelect').value = COUNTRY_DEFAULTS[v.country];
if (v.supportMode) $('onbSupportSelect').value = v.supportMode;
if (v.hasPartner !== undefined) $('onbHasPartner').checked = v.hasPartner;
if (v.hasKids !== undefined) $('onbHasKids').checked = v.hasKids;
if (v.hasParents !== undefined) $('onbHasParents').checked = v.hasParents;
if (v.workMode) { const r = document.querySelector(`input[name="onb_work_mode"][value="${v.workMode}"]`); if (r) r.checked = true; }
for (const hit of detectLifeChaptersFromText(e.target.value)) {
const cb = document.querySelector(`input[name="onb_life_chk"][value="${hit}"]`);
if (cb) cb.checked = true;
}
syncOnbLifeSummary();
for (const fid of res.fields) $(fid)?.classList.add('is-suggested');
$('onbSmartBioHint').textContent = res.matchedCount ? t.onbSmartMatchedHint(res.matchedCount) : t.onbSmartBioHint;
});
for (const [id, k] of [['hlthOptMe', 'me'], ['hlthOptKids', 'kids'], ['hlthOptPartner', 'partner'], ['hlthOptParents', 'parents']]) {
$(id).addEventListener('change', (e) => { const p = activeProfile(); p.healthOpts = p.healthOpts || { me: true }; p.healthOpts[k] = e.target.checked; saveState(); renderHealthShieldSection(); });
}
$('hlthAgeSelect').addEventListener('change', (e) => { const p = activeProfile(); p.ageGroup = e.target.value; saveState(); renderHealthShieldSection(); });
$('onboardingForm').addEventListener('submit', (e) => {
e.preventDefault();
if (onbStep < 3) {
if (onbStep === 1 && $('onbNameInput').value.trim().length < 2) { $('onbNameInput').reportValidity(); return; }
setOnbStep(onbStep + 1);
return;
}
const nm = $('onbNameInput').value.trim();
if (nm.length < 2) { setOnbStep(1); $('onbNameInput').focus(); return; }
const onbBs = [...document.querySelectorAll('input[name="onb_body_chk"]:checked')].map((c) => c.value);
const onbLcs = [...document.querySelectorAll('input[name="onb_life_chk"]:checked')].map((c) => c.value);
applyQuickOnboarding(state, {
name: nm, birthDate: $('onbBirthInput').value,
country: $('onbCountrySelect').value, ageGroup: $('onbAgeSelect').value,
tradition: $('onbTraditionSelect').value, supportMode: $('onbSupportSelect').value,
hasPartner: $('onbHasPartner').checked, hasKids: $('onbHasKids').checked, hasParents: $('onbHasParents').checked,
trackCycle: $('onbTrackCycle').checked && !onbBs.includes('biorhythm'), familyHealth: $('onbFamilyHealth').checked,
bodyStages: onbBs, bodyStage: onbBs[0] || 'cycle',
lifeChapters: onbLcs, lifeChapter: onbLcs[0] || 'steady_life',
enableMystic: $('onbEnableMystic').checked, zodiacSign: $('onbZodiacSelect').value,
zodiacAutoDefault: !onbManualZodiac && !activeProfile().zodiacChosen && !$('onbBirthInput').value,
workMode: qVal('onb_work_mode', 'career'), pain: qVal('onb_pain', 'overload'), restorePref: qVal('onb_restore', 'tea')
});
activeLens = 'all'; lastCoachOverride = null; saveState(); $('onboardingDialog').close(); setMobView('today'); renderAll(); announceStatus((tr) => tr.onbDoneBanner(nm));
});
for (const id of ['openPaywallBtn', 'footerPlusBtn']) click(id, openPaywallDialog);
$('paywallForm').addEventListener('submit', (e) => { e.preventDefault(); activateTrialSubscription(state, qVal('sub_plan', 'yearly')); saveState(); renderAll(); });
for (const b of document.querySelectorAll('[data-lens]')) b.addEventListener('click', () => setLens(b.getAttribute('data-lens')));
click('lensResetBtn', () => { activeLens = 'all'; hoverTrace = null; applySpotlightClasses(); });
for (const sw of document.querySelectorAll('[data-set-palette]')) sw.addEventListener('click', () => { state.palette = sw.getAttribute('data-set-palette'); saveState(); renderHeaderAndRadar(); });
click('paletteBtn', () => { state.palette = PALETTES[(PALETTES.indexOf(state.palette || 'rose') + 1) % PALETTES.length]; saveState(); renderHeaderAndRadar(); });
click('langBtn', () => { state.lang = state.lang === 'ru' ? 'en' : 'ru'; lastCoachOverride = null; saveState(); renderAll(); });
click('openAddModalBtn', () => openItemDialog('self.mind', null));
click('openProfileBtn', openProfileDialog);
for (const id of ['openBricsBtn', 'footerBricsLink']) click(id, () => $('bricsDialog').showModal());
$('searchInput').addEventListener('input', (e) => { searchQuery = e.target.value.trim(); renderContoursAndGrants(); applySpotlightClasses(); });
for (const r of document.querySelectorAll('input[name="status_flt"]')) r.addEventListener('change', (e) => { statusFilter = e.target.value; renderContoursAndGrants(); applySpotlightClasses(); });
for (const r of document.querySelectorAll('input[name="work_mode"]')) r.addEventListener('change', (e) => { activeProfile().workMode = WORK_MODES.includes(e.target.value) ? e.target.value : 'business'; saveState(); renderDailyRitualSection(); renderContoursAndGrants(); applySpotlightClasses(); });
const aiDrawer = $('aiKeyDrawer'), gInp = $('geminiApiKeyInput');
try { gInp.value = localStorage.getItem(GEMINI_KEY) || ''; } catch (_) {}
click('toggleAiKeyBtn', () => { const open = aiDrawer.hidden; aiDrawer.hidden = !open; $('toggleAiKeyBtn').setAttribute('aria-expanded', String(open)); });
click('saveAiKeyBtn', () => {
try { const v = gInp.value.trim(); if (v) localStorage.setItem(GEMINI_KEY, v); else localStorage.removeItem(GEMINI_KEY); } catch (_) {}
aiDrawer.hidden = true; $('toggleAiKeyBtn').setAttribute('aria-expanded', 'false'); announceStatus((tr) => tr.aiKeySaved);
});
function wireVoice(btnId, lblId, taId, idleKey, listenKey, hero) {
let rec = null, on = false;
click(btnId, () => {
if (hero && breathTimer) stopBreathingPacer(false);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) { announceStatus((tr) => tr.voiceUnsupported); return; }
if (on && rec) { rec.stop(); return; }
rec = new SR(); rec.lang = state.lang === 'en' ? 'en-US' : 'ru-RU'; rec.interimResults = false;
on = true; $(btnId).setAttribute('aria-pressed', 'true'); $(lblId).textContent = getT()[listenKey];
rec.onresult = (ev) => { const txt = ev.results?.[0]?.[0]?.transcript || ''; if (txt) { const ta = $(taId); ta.value = ta.value ? `${ta.value}; ${txt}` : txt; if (hero) handleRitualDumpSubmit(ta.value); } };
const stop = () => { on = false; $(btnId).setAttribute('aria-pressed', 'false'); $(lblId).textContent = getT()[idleKey]; };
rec.onerror = stop; rec.onend = stop; rec.start();
});
}
wireVoice('ritualVoiceBtn', 'ritualVoiceLabel', 'ritualInput', 'ritualVoiceBtn', 'ritualVoiceListening', true);
wireVoice('voiceBtn', 'voiceBtnText', 'chaosTextarea', 'voiceBtnText', 'voiceListening', false);
$('chaosForm').addEventListener('submit', (e) => {
e.preventDefault();
const ta = $('chaosTextarea'), raw = ta.value.trim();
if (!raw) { ta.focus(); return; }
const prof = activeProfile(), { added } = parseChaosText(raw, prof.items);
if (added.length) { prof.items.unshift(...added); lastParsedBatch = added; saveState(); }
e.target.reset();
announceStatus((tr) => tr.parsedBanner(added.length, detectTimeOverlaps(prof.items).conflicts.length, computeReclaimedHours(added, 0)));
renderAll();
});
for (const [v, id] of [['grid', 'viewGridBtn'], ['list', 'viewListBtn']]) click(id, () => { state.timelineView = v; saveState(); renderWeekSection(); applySpotlightClasses(); });
click('simulateConflictBtn', () => {
const prof = activeProfile();
if (!prof.items.some((i) => i.id === 'sim_clash_sun')) prof.items.unshift(makeStep({ id: 'sim_clash_sun', pillar: 'work.projects', day: 'SUN', start: '10:30', end: '11:30', goal: 'path', ru: 'Срочный внеплановый рабочий звонок в воскресенье (пример накладки)', en: 'Unplanned Sunday business call (demo clash)', delegate: 'me' }));
activeLens = 'conflicts'; saveState(); renderAll();
});
click('resolveConflictBtn', handleResolveClashes);
click('rolloverWeekBtn', () => {
const prof = activeProfile(), r = rolloverWeekItems(prof.items);
prof.items = r.nextItems; prof.archivedWins = (prof.archivedWins || 0) + r.archivedOneOffs;
saveState(); renderAll(); announceStatus((tr) => tr.rolloverBanner(r.archivedOneOffs, r.refreshedRituals));
});
for (const id of ['icsExportBtn', 'modalIcsBtn', 'footerExportIcsBtn']) click(id, downloadIcsCalendar);
for (const id of ['printPlanBtn', 'modalPrintBtn', 'footerPrintBtn']) click(id, () => { if ($('bricsDialog').open) $('bricsDialog').close(); window.print(); });
$('addDateInput').addEventListener('change', (e) => {
const dk = weekdayOfIso(e.target.value);
if (dk) $('addDaySelect').value = dk;
});
$('itemForm').addEventListener('submit', (e) => {
e.preventDefault();
const ttl = $('addTitleInput').value.trim();
if (ttl.length < 2) return;
const prof = activeProfile(), editId = $('itemEditId').value, pillar = $('addPillarSelect').value, goal = $('addGoalSelect').value;
const rawDate = isoToLocalDate($('addDateInput').value) ? $('addDateInput').value : '';
const recurring = $('addRecurringCheck').checked, dateIso = recurring ? '' : rawDate;
const effDay = dateIso ? (weekdayOfIso(dateIso) || $('addDaySelect').value) : $('addDaySelect').value;
const n = normalizeInterval(effDay, $('addStartInput').value, $('addEndInput').value), nt = $('addNoteInput').value.trim();
const prot = $('addProtectedCheck').checked, delegate = qVal('delegate', 'me');
const synergyPillars = [...document.querySelectorAll('input[name="synergy_pillars"]:checked')].map((c) => c.value).filter((pk) => pk !== pillar);
if (editId) {
const tgt = prof.items.find((x) => x.id === editId);
if (tgt) {
Object.assign(tgt, { pillar, synergyPillars, goal, day: n.day, dateIso, start: n.start, end: n.end, recurring, protected: prot, delegate });
if (state.lang === 'en') Object.assign(tgt, { en: ttl, noteEn: nt }); else Object.assign(tgt, { ru: ttl, noteRu: nt });
}
} else prof.items.unshift(makeStep({ id: uid('u'), pillar, synergyPillars, day: n.day, dateIso, start: n.start, end: n.end, goal, recurring, protected: prot, ru: ttl, en: ttl, noteRu: nt, noteEn: nt, delegate }));
saveState(); $('itemDialog').close(); renderAll();
});
$('strategyForm').addEventListener('submit', (e) => {
e.preventDefault();
const g = activeProfile().strategyGoals.find((x) => x.id === $('editGoalIdInput').value);
const ttl = $('editGoalTitleInput').value.trim(), mem = $('editGoalMembersInput').value.trim(), hor = $('editGoalHorizonInput').value.trim();
if (!g || !ttl || !mem || !hor) return;
if (state.lang === 'en') Object.assign(g, { titleEn: ttl, membersEn: mem, horizonEn: hor }); else Object.assign(g, { titleRu: ttl, membersRu: mem, horizonRu: hor });
saveState(); $('strategyDialog').close(); renderAll();
});
$('profileForm').addEventListener('submit', (e) => {
e.preventDefault();
const sel = qVal('selected_profile');
if (sel && state.profiles[sel]) state.activeProfileId = sel;
const prof = activeProfile(), ow = $('profileOwnerInput').value.trim(), pa = $('profilePartnerInput').value.trim(), ki = $('profileKidsInput').value.trim(), ca = $('profileCareInput').value.trim();
if (ow) { if (state.lang === 'en') prof.ownerEn = ow; else prof.ownerRu = ow; }
const tm = prof.team[state.lang];
if (pa) tm.partner = pa; if (ki) tm.kids = ki; if (ca) tm.caregiver = ca;
activeLens = 'all'; lastParsedBatch = null; lastCoachOverride = null; saveState(); $('profileDialog').close(); renderAll();
});
click('nativeShareBtn', async () => { try { await navigator.share?.({ title: 'Lady Zi', text: $('shareMsgText').value }); } catch (_) {} });
click('copyShareBtn', async () => { try { await navigator.clipboard.writeText($('shareMsgText').value); $('copyShareBtn').textContent = getT().copiedBtn; setTimeout(() => { $('copyShareBtn').textContent = getT().copyBtn; }, 1800); } catch (_) {} });
click('exportJsonBtn', () => downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' }), `lady-zi-backup-${state.activeProfileId}.json`));
const impInp = $('importJsonInput');
click('importJsonTriggerBtn', () => impInp.click());
impInp.addEventListener('change', async () => {
const f = impInp.files?.[0];
if (!f) return;
try {
const v = validateImportedState(JSON.parse(await f.text()));
if (v) { state = v; activeLens = 'all'; lastCoachOverride = null; saveState(); renderAll(); $('bricsDialog').close(); announceStatus((tr) => tr.importSuccessBanner); }
else announceStatus((tr) => tr.importErrorBanner);
} catch (_) { announceStatus((tr) => tr.importErrorBanner); } finally { impInp.value = ''; }
});
click('resetDemoBtn', () => {
const pr = buildProfilePresets(), pid = state.activeProfileId;
if (pr[pid]) { state.profiles[pid] = sanitizeProfileData(pr[pid], pr[pid]); activeLens = 'all'; lastParsedBatch = null; lastCoachOverride = null; saveState(); renderAll(); $('bricsDialog').close(); }
});
document.addEventListener('keydown', (e) => {
if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName) || e.target?.isContentEditable || document.querySelector('dialog[open]')) return;
if (/^[nNтТ]$/.test(e.key)) { e.preventDefault(); openItemDialog('self.mind', null); }
else if (e.key === '/') { e.preventDefault(); $('searchInput').focus(); }
else if (e.key === 'Escape' && activeLens !== 'all') { activeLens = 'all'; applySpotlightClasses(); }
});
const menu = $('studioMenuDetails');
document.addEventListener('click', (e) => { if (menu?.open && !menu.contains(e.target)) menu.open = false; });
for (const b of menu.querySelectorAll('button, a')) b.addEventListener('click', () => { if (!['paletteBtn', 'langBtn', 'themeBtn'].includes(b.id) && !b.hasAttribute('data-set-palette')) menu.open = false; });
for (const [lk, dr] of [['jumpStrategyLink', 'strategyDrawer'], ['jumpRadarLink', 'strategyDrawer'], ['jumpIndexLink', 'bricsDrawer'], ['jumpGrantsLink', 'bricsDrawer'], ['jumpAdvisorBtn', 'bricsDrawer']]) click(lk, () => { $('mainCanvas').setAttribute('data-mob-view', 'all'); $(dr).open = true; });
const setMobView = (v) => {
$('mainCanvas').setAttribute('data-mob-view', v);
for (const el of document.querySelectorAll('[data-mob-tab]')) el.setAttribute('aria-current', String(el.getAttribute('data-mob-tab') === v));
};
for (const el of document.querySelectorAll('[data-mob-tab]')) el.addEventListener('click', (e) => { e.preventDefault(); setMobView(el.getAttribute('data-mob-tab')); window.scrollTo({ top: 0, behavior: 'smooth' }); });
click('onbNextBtn', () => {
if (onbStep === 1 && $('onbNameInput').value.trim().length < 2) { $('onbNameInput').reportValidity(); return; }
setOnbStep(onbStep + 1);
});
click('onbBackBtn', () => setOnbStep(onbStep - 1));
click('mobShowAllBtn', () => setMobView('all'));
for (const lk of document.querySelectorAll('#canvasJumpNav a:not([data-mob-tab])')) lk.addEventListener('click', () => setMobView('all'));
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; if ($('installDialog').open) $('installNativeBtn').hidden = false; });
function openInstallDialog() {
const t = getT(), isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
bindT(t, ['installDialogTitle', 'installDialogSub', 'installNativeBtn', 'installMacTitle', 'installMacStep1', 'installMacStep2', 'installIosTitle', 'installIosStep1', 'installIosStep2', 'installAndroidTitle', 'installAndroidStep1', 'installAndroidStep2', 'inviteFriendTitle', 'inviteFriendSub', 'inviteShareBtn', 'inviteCopyBtn']);
const note = $('installStandaloneNote');
note.hidden = !isStandalone; note.textContent = isStandalone ? t.installInstalledNote : '';
$('installNativeBtn').hidden = !deferredPrompt || isStandalone;
$('installDialog').showModal();
}
for (const id of ['openInstallBtn', 'menuInstallBtn']) click(id, openInstallDialog);
click('installNativeBtn', async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (_) {} deferredPrompt = null; $('installNativeBtn').hidden = true; });
click('inviteShareBtn', async () => {
const t = getT(), url = 'https://jupitergroop.github.io/lady-zi/';
if (typeof navigator.share === 'function') { try { await navigator.share({ title: 'Lady Zi', text: t.inviteShareText, url }); return; } catch (_) {} }
window.open(`https://wa.me/?text=${encodeURIComponent(t.inviteShareText)}`, '_blank', 'noopener,noreferrer');
});
click('inviteCopyBtn', async () => {
const t = getT();
try { await navigator.clipboard.writeText('https://jupitergroop.github.io/lady-zi/'); $('inviteCopyBtn').textContent = t.copiedBtn; setTimeout(() => { $('inviteCopyBtn').textContent = getT().inviteCopyBtn; }, 1800); announceStatus((tr) => tr.inviteCopiedBanner); } catch (_) {}
});
click('hideMysticBtn', () => { activeProfile().enableMystic = false; saveState(); renderMysticSection(); });
click('showMysticBtn', () => { activeProfile().enableMystic = true; saveState(); renderMysticSection(); });
$('zodiacSelect').addEventListener('change', (e) => { const p = activeProfile(); p.zodiacSign = e.target.value; p.zodiacChosen = true; saveState(); renderDailyRitualSection(); });
const stopTarotDrum = () => {
if (tarotSpinTimer) { clearTimeout(tarotSpinTimer); tarotSpinTimer = null; }
isTarotSpinning = false;
const p = activeProfile(), d = todayIso();
p.tarotMode = 'drum';
p.tarotCardIdx = (Date.now() + Math.floor(Math.random() * 22)) % 22;
p.tarotDate = d;
recordGentleAction(p, `tarot_${d}`);
try { navigator.vibrate?.([20, 40, 25]); } catch (_) {}
saveState(); renderDailyRitualSection();
};
click('spinTarotBtn', () => {
if (isTarotSpinning) { stopTarotDrum(); return; }
isTarotSpinning = true;
activeProfile().tarotMode = 'drum';
try { navigator.vibrate?.(15); } catch (_) {}
renderMysticSection();
tarotSpinTimer = setTimeout(stopTarotDrum, 3600);
});
click('tarotModeDrumBtn', () => { activeProfile().tarotMode = 'drum'; saveState(); renderMysticSection(); });
click('tarotModeDailyBtn', () => { if (isTarotSpinning) { clearTimeout(tarotSpinTimer); isTarotSpinning = false; } activeProfile().tarotMode = 'daily'; saveState(); renderMysticSection(); });
click('shareTarotBtn', () => {
const card = buildTarotCard(activeTarotIdx(), state.lang), msg = `${card.title} — ${card.meaning} ${card.advice}`;
openShareModal({ ru: msg, en: msg, day: 'FLEX', start: '', end: '', delegate: 'partner' }, 'friend_warmth', card.title);
});
click('nextMaskBtn', () => { const cs = ensureCircleState(); cs.maskIdx = (cs.maskIdx + 1) % 8; saveState(); renderCircleSection(); });
for (const [m, id] of [['rooms', 'circleModeRoomsBtn'], ['pair', 'circleModePairBtn'], ['beacon', 'circleModeBeaconBtn']]) {
click(id, () => { const cs = ensureCircleState(); cs.mode = m; saveState(); renderCircleSection(); });
}
click('rematchPairBtn', () => { const cs = ensureCircleState(); cs.pairIdx = ((cs.pairIdx || 1) + 1) % 7 || 1; saveState(); renderCircleSection(); });
function submitCircleText(rawTxt) {
const txt = sanitizeAnonText(rawTxt);
if (txt.length < 2) { $('circleMsgInput').focus(); return; }
const cs = ensureCircleState(), cd = getCircleInitData(state.lang), room = cd.rooms.find((r) => r.id === cs.roomId) || cd.rooms[0];
const myMask = cd.masks[cs.maskIdx % cd.masks.length] || cd.masks[0];
const tk = `${cs.mode}:${room.id}`, msgId = uid('cm'), psychId = uid('cp');
const turnIdx = (cs.turnCount = (cs.turnCount || 0) + 1) - 1;
const psychMsg = { id: psychId, psych: true, author: '', text: buildCirclePsychReply(txt, room.id, turnIdx, state.lang), hugs: 3 };
cs.posts[tk] = cs.posts[tk] || [];
cs.posts[tk].push({ id: msgId, mine: true, author: myMask, text: txt, hugs: 1 }, psychMsg);
publishCircleEvent(circleTopicOf(cs, room.id), { id: msgId, cid: cs.cid, kind: 'msg', mask: myMask, text: txt, ts: Date.now() });
$('circleMsgInput').value = '';
recordGentleAction(activeProfile(), `circle_${todayIso()}`);
saveState(); renderDailyRitualSection(); renderCircleSection();
const ml = $('circleMessagesList'); if (ml) ml.scrollTop = ml.scrollHeight;
askGeminiOptional(
state.lang === 'en'
? `You are a warm women's psychologist in an anonymous support circle (${room.title}). Reply empathetically in 2 short sentences + 1 gentle follow-up question to: "${txt}".`
: `Ты — бережный женский психолог в анонимном круге поддержки («${room.title}»). Ответь тепло и по-человечески в 2 коротких предложениях и задай 1 мягкий уточняющий вопрос на сообщение женщины: «${txt}».`,
(aiTxt) => { psychMsg.text = aiTxt; saveState(); renderCircleSection(); }
);
}
$('circlePostForm').addEventListener('submit', (e) => { e.preventDefault(); submitCircleText($('circleMsgInput').value); });
$('circleBeaconForm').addEventListener('submit', (e) => {
e.preventDefault();
const txt = sanitizeAnonText($('circleBeaconInput').value);
if (txt.length < 4) { $('circleBeaconInput').focus(); return; }
const cs = ensureCircleState(), cd = getCircleInitData(state.lang), room = cd.rooms.find((r) => r.id === cs.roomId) || cd.rooms[0];
const myMask = cd.masks[cs.maskIdx % cd.masks.length] || cd.masks[0], bcId = uid('bc');
const turnIdx = (cs.turnCount = (cs.turnCount || 0) + 1) - 1;
cs.beacons = cs.beacons || [];
cs.beacons.unshift({ id: bcId, text: txt, waiting: 1 });
publishCircleEvent('beacons', { id: bcId, cid: cs.cid, kind: 'beacon', mask: myMask, text: txt, ts: Date.now() });
const tk = `beacon:${room.id}`;
cs.posts[tk] = cs.posts[tk] || [];
cs.posts[tk].push({ id: uid('cm'), mine: true, author: myMask, text: txt, hugs: 1 });
cs.posts[tk].push({ id: uid('cp'), psych: true, author: '', text: buildCirclePsychReply(txt, room.id, turnIdx, state.lang), hugs: 2 });
$('circleBeaconInput').value = '';
saveState(); renderCircleSection();
const ml = $('circleMessagesList'); if (ml) ml.scrollTop = ml.scrollHeight;
});
click('todayOpenWeekBtn', () => setMobView('week'));
function syncLifeComboBar() {
const t = getT(), fd = getFloUpgradeData(state.lang), bar = $('lifeComboBar');
bar.replaceChildren();
const checked = [...document.querySelectorAll('input[name="life_chapters_chk"]:checked')];
if (!checked.length) return;
bar.appendChild(mk('span', 'life-combo-lbl', `${t.lifeComboLabel} (${checked.length}):`));
for (const cb of checked) {
const meta = fd.lifeChapters.find((c) => c.id === cb.value);
if (!meta) continue;
const shortT = meta.title.split(/[/:(—]/)[0].trim();
bar.appendChild(mkBtn('life-combo-chip', `${shortT} ✕`, () => { cb.checked = false; syncLifeComboBar(); }));
}
}
function openLifeStageDialog() {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile();
const curSet = new Set(activeChaptersOf(prof));
bindT(t, ['lifeDialogTitle', 'lifeDialogSub', 'lifeBodyLegend', 'lifeChapterLegend', 'lifeCustomLbl', 'lifeResetSteadyBtn', 'lifeSaveBtn']);
setTexts({ cancelLifeBtn: t.cancelBtn });
$('lifeCustomInput').placeholder = t.lifeCustomPlaceholder;
$('lifeCustomInput').value = prof.customLifeNote || '';
renderBodyCheckboxes('lifeBodyContainer', 'life_body_chk', 'lb_chk', fd, normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle));
renderThreeTierLifePicker('lifeChapterContainer', 'life_chapters_chk', 'lc_chk', fd, t, curSet, syncLifeComboBar);
syncLifeComboBar();
$('lifeStageDialog').showModal();
}
click('lifeResetSteadyBtn', () => {
for (const cb of document.querySelectorAll('input[name="life_chapters_chk"]')) cb.checked = cb.value === 'steady_life';
const det = document.querySelector('#lifeChapterContainer .life-crisis-drawer');
if (det) det.open = false;
$('lifeCustomInput').value = '';
syncLifeComboBar();
});
$('lifeCustomInput').addEventListener('input', (e) => {
const fd = getFloUpgradeData(state.lang);
for (const hit of detectLifeChaptersFromText(e.target.value)) {
const cb = document.querySelector(`input[name="life_chapters_chk"][value="${hit}"]`);
if (cb) {
cb.checked = true;
if (fd.lifeChapters.find((c) => c.id === hit)?.tier === 'crisis') {
const det = document.querySelector('#lifeChapterContainer .life-crisis-drawer');
if (det) det.open = true;
}
}
}
syncLifeComboBar();
});
for (const id of ['openLifeStageBtn', 'menuLifeStageBtn']) click(id, openLifeStageDialog);
click('cancelLifeBtn', () => $('lifeStageDialog').close());
$('lifeStageForm').addEventListener('submit', (e) => {
e.preventDefault();
const prof = activeProfile(), customTxt = $('lifeCustomInput').value.trim().slice(0, 160);
const bsList = normalizeBodyStages([...document.querySelectorAll('input[name="life_body_chk"]:checked')].map((c) => c.value), prof.bodyStage, prof.trackCycle);
const checkedIds = [...document.querySelectorAll('input[name="life_chapters_chk"]:checked')].map((c) => c.value);
const merged = normalizeLifeChapters([...checkedIds, ...detectLifeChaptersFromText(customTxt)]);
prof.bodyStages = bsList;
prof.bodyStage = bsList.find((k) => k !== 'cycle') || bsList[0] || 'cycle';
prof.lifeChapters = merged;
prof.lifeChapter = merged[0] || 'steady_life';
prof.customLifeNote = customTxt;
prof.trackCycle = !bsList.includes('biorhythm');
if (bsList.includes('midlife') && ['18_29', '30_39'].includes(prof.ageGroup)) prof.ageGroup = '40_49';
if (merged.some((k) => k === 'fresh_divorce' || k === 'solo_mom')) prof.hasPartner = false;
if (merged.some((k) => ['grief_loss', 'health_recovery', 'acute_burnout'].includes(k))) prof.energy = 'low';
const ch = getFloUpgradeData(state.lang).lifeChapters.find((c) => c.id === prof.lifeChapter);
if (ch?.room) ensureCircleState().roomId = ch.room;
lastCoachOverride = null; saveState(); $('lifeStageDialog').close(); renderAll();
});

let draftSyms = [], draftSleep = '7_8', draftWater = 5;
function updateCheckinModalUi() {
const fd = getFloUpgradeData(state.lang), prof = activeProfile();
const grid = $('checkinSymptomsGrid'); grid.replaceChildren();
const bsSet = new Set(normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle));
const sorted = [...fd.symptoms].sort((a, b) => (bsSet.has(a.stage) ? -1 : 0) - (bsSet.has(b.stage) ? -1 : 0));
for (const s of sorted) {
const b = mkBtn('symptom-chip-btn', s.label, () => {
draftSyms = draftSyms.includes(s.id) ? draftSyms.filter((x) => x !== s.id) : [...draftSyms, s.id];
updateCheckinModalUi();
});
b.setAttribute('aria-pressed', String(draftSyms.includes(s.id)));
grid.appendChild(b);
}
const sRow = $('checkinSleepRow'); sRow.replaceChildren();
for (const sl of fd.sleepOpts) {
const b = mkBtn('symptom-chip-btn', sl.label, () => { draftSleep = sl.id; updateCheckinModalUi(); });
b.setAttribute('aria-pressed', String(draftSleep === sl.id));
sRow.appendChild(b);
}
setTexts({ waterCountVal: `${draftWater} / 8` });
const picked = fd.symptoms.filter((s) => draftSyms.includes(s.id));
$('checkinInsightBox').textContent = picked.length ? picked.map((p) => `${p.label}: ${p.insight}`).slice(0, 2).join(' ') : fd.symptoms[0].insight;
}
function openCheckinDialog() {
const t = getT(), prof = activeProfile(), ci = prof.checkin || {};
bindT(t, ['checkinDialogTitle', 'checkinDialogSub', 'checkinSymLegend', 'checkinSleepLbl', 'checkinWaterLbl', 'checkinSaveBtn']);
setTexts({ cancelCheckinBtn: t.cancelBtn });
draftSyms = ci.date === todayIso() && Array.isArray(ci.symptoms) ? [...ci.symptoms] : [];
draftSleep = ci.sleep || '7_8';
draftWater = Number(ci.water ?? 5) || 5;
updateCheckinModalUi();
$('checkinDialog').showModal();
}
click('openCheckinBtn', openCheckinDialog);
click('cancelCheckinBtn', () => $('checkinDialog').close());
click('waterMinusBtn', () => { draftWater = Math.max(0, draftWater - 1); updateCheckinModalUi(); });
click('waterPlusBtn', () => { draftWater = Math.min(14, draftWater + 1); updateCheckinModalUi(); });
$('checkinForm').addEventListener('submit', (e) => {
e.preventDefault();
const prof = activeProfile(), d = todayIso();
prof.checkin = { date: d, symptoms: draftSyms, sleep: draftSleep, water: draftWater };
if (draftSyms.some((s) => ['nosleep', 'cramps', 'hotflash', 'sadness'].includes(s)) || draftSleep === 'lt6') prof.energy = 'low';
else if (draftSyms.includes('spark')) prof.energy = 'high';
recordGentleAction(prof, `checkin_${d}`);
lastCoachOverride = null; saveState(); $('checkinDialog').close(); renderAll();
});

function partnerUrlOf(prof) {
const e = ENERGIES.includes(prof.energy) ? prof.energy : 'steady';
return `https://jupitergroop.github.io/lady-zi/?partner=1&e=${e}&l=${state.lang}`;
}
function openPartnerDialog(forcedE = '') {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile();
if (!profOpts(prof).hasPartner && !forcedE) {
const c = getContextualViralCards(state.lang, profOpts(prof))[0];
openShareModal({ ru: c.task, en: c.task, day: 'FLEX', start: '', end: '', delegate: 'partner' }, c.scenario, c.title);
return;
}
const e = ENERGIES.includes(forcedE) ? forcedE : (ENERGIES.includes(prof.energy) ? prof.energy : 'steady');
const tips = fd.partnerTips[e] || fd.partnerTips.steady;
bindT(t, ['partnerDialogTitle', 'partnerDialogSub', 'partnerWaveHeading', 'partnerDoHeading', 'partnerAvoidHeading', 'partnerSendBtn', 'partnerCopyBtn']);
setTexts({ partnerWaveText: tips.wave, partnerDoText: tips.doList, partnerAvoidText: tips.avoid });
$('partnerDialog').showModal();
}
click('openPartnerBtn', () => openPartnerDialog(''));
click('partnerCopyBtn', async () => {
try { await navigator.clipboard.writeText(partnerUrlOf(activeProfile())); $('partnerCopyBtn').textContent = getT().copiedBtn; setTimeout(() => { $('partnerCopyBtn').textContent = getT().partnerCopyBtn; }, 1800); } catch (_) {}
});
click('partnerSendBtn', async () => {
const prof = activeProfile(), url = partnerUrlOf(prof), tips = getFloUpgradeData(state.lang).partnerTips[prof.energy || 'steady'] || getFloUpgradeData(state.lang).partnerTips.steady;
const msg = `${tips.wave}\n• ${tips.doList}\n${url}`;
if (typeof navigator.share === 'function') { try { await navigator.share({ title: 'Lady Zi', text: msg, url }); return; } catch (_) {} }
window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
});

let draftStoryOrder = [...ALL_STORY_KEYS], draftStoryChecked = new Set(), dragCfgKey = '';
function renderStoriesCfgRows() {
const t = getT(), fd = getFloUpgradeData(state.lang), box = $('storiesCfgList');
box.replaceChildren();
draftStoryOrder.forEach((k, idx) => {
const s = fd.stories.find((x) => x.id === k);
if (!s) return;
const row = mk('div', 'story-cfg-row'), left = mk('div', 'story-cfg-check-part'), cid = `st_chk_${k}`;
row.draggable = true;
row.addEventListener('dragstart', (ev) => { dragCfgKey = k; try { ev.dataTransfer?.setData('text/plain', k); } catch (_) {} });
row.addEventListener('dragover', (ev) => { if (dragCfgKey && dragCfgKey !== k) { ev.preventDefault(); row.classList.add('is-drop-target'); } });
row.addEventListener('dragleave', () => row.classList.remove('is-drop-target'));
row.addEventListener('drop', (ev) => {
ev.preventDefault(); row.classList.remove('is-drop-target');
if (!dragCfgKey || dragCfgKey === k) return;
draftStoryOrder = moveStoryOrderKey(draftStoryOrder, dragCfgKey, k);
dragCfgKey = ''; renderStoriesCfgRows();
});
const inp = mk('input'), lbl = mk('label', '', `${s.label} — ${s.desc}`);
inp.type = 'checkbox'; inp.name = 'story_item_chk'; inp.id = cid; inp.value = k; inp.checked = draftStoryChecked.has(k);
inp.addEventListener('change', () => { if (inp.checked) draftStoryChecked.add(k); else draftStoryChecked.delete(k); });
lbl.htmlFor = cid; left.append(inp, lbl);
const btns = mk('div', 'story-cfg-order-btns');
const upB = mkBtn('story-move-btn', '↑', () => {
if (idx > 0) { const tmp = draftStoryOrder[idx - 1]; draftStoryOrder[idx - 1] = draftStoryOrder[idx]; draftStoryOrder[idx] = tmp; renderStoriesCfgRows(); }
}, `${t.storiesMoveUpAria}: ${s.label}`);
upB.disabled = idx === 0;
const dnB = mkBtn('story-move-btn', '↓', () => {
if (idx < draftStoryOrder.length - 1) { const tmp = draftStoryOrder[idx + 1]; draftStoryOrder[idx + 1] = draftStoryOrder[idx]; draftStoryOrder[idx] = tmp; renderStoriesCfgRows(); }
}, `${t.storiesMoveDownAria}: ${s.label}`);
dnB.disabled = idx === draftStoryOrder.length - 1;
btns.append(upB, dnB);
row.append(left, btns);
box.appendChild(row);
});
}
function openStoriesConfigDialog() {
const t = getT(), prof = activeProfile();
draftStoryOrder = storyOrderOf(prof);
draftStoryChecked = new Set(activeStoriesOf(prof).map((s) => s.id));
bindT(t, ['storiesCfgTitle', 'storiesCfgSub', 'storiesCfgBirthLbl', 'storiesCfgZodiacLbl', 'storiesCfgSaveBtn']);
setTexts({ cancelStoriesCfgBtn: t.cancelBtn });
renderStoriesCfgRows();
$('storiesCfgBirthInput').value = prof.birthDate && /^\d{4}-/.test(prof.birthDate) ? prof.birthDate : '';
fillSel('storiesCfgZodiacSelect', t.zodiacSigns, ZODIAC_KEYS.includes(prof.zodiacSign) ? prof.zodiacSign : 'capricorn');
$('storiesConfigDialog').showModal();
}
$('storiesCfgBirthInput').addEventListener('input', (e) => {
const zk = zodiacFromBirthDate(e.target.value);
if (zk && ZODIAC_KEYS.includes(zk)) $('storiesCfgZodiacSelect').value = zk;
});
$('storiesCfgBirthInput').addEventListener('change', (e) => {
const zk = zodiacFromBirthDate(e.target.value);
if (zk && ZODIAC_KEYS.includes(zk)) $('storiesCfgZodiacSelect').value = zk;
});
$('storiesCfgZodiacSelect').addEventListener('change', (e) => {
const curB = zodiacFromBirthDate($('storiesCfgBirthInput').value);
if (curB && curB !== e.target.value) $('storiesCfgBirthInput').value = '';
});
click('cancelStoriesCfgBtn', () => $('storiesConfigDialog').close());
$('storiesCfgForm').addEventListener('submit', (e) => {
e.preventDefault();
const prof = activeProfile();
prof.storyOrder = [...draftStoryOrder];
const picked = draftStoryOrder.filter((k) => draftStoryChecked.has(k));
prof.storyItems = picked.length ? picked : ['wish'];
const bpCfg = parseBirthParts($('storiesCfgBirthInput').value);
if (bpCfg) {
prof.birthDate = bpCfg.iso;
prof.zodiacSign = zodiacFromMonthDay(bpCfg.month, bpCfg.day);
prof.zodiacChosen = true;
const agC = ageGroupFromBirthDate(bpCfg.iso, todayIso());
if (agC) prof.ageGroup = agC;
} else {
prof.birthDate = '';
const zk = $('storiesCfgZodiacSelect').value;
if (ZODIAC_KEYS.includes(zk)) { prof.zodiacSign = zk; prof.zodiacChosen = true; }
}
prof.enableMystic = prof.storyItems.includes('tarot') || prof.storyItems.includes('horo');
saveState(); $('storiesConfigDialog').close(); renderAll();
});

function renderStorySlide(idx) {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile(), d = todayIso();
const list = activeStoriesOf(prof);
activeStoryIdx = ((idx % list.length) + list.length) % list.length;
const st = list[activeStoryIdx], pBars = $('storyProgressBars'), body = $('storyViewerBody');
pBars.replaceChildren();
pBars.style.gridTemplateColumns = `repeat(${list.length}, 1fr)`;
list.forEach((_, i) => pBars.appendChild(mk('span', `story-prog-seg${i <= activeStoryIdx ? ' is-active' : ''}`)));
$('closeStoryViewerBtn').setAttribute('aria-label', t.storyDialogCloseAria);
$('storyHideCurrentBtn').hidden = list.length <= 1;
setTexts({ storyHideCurrentBtn: t.storyHideThisBtn });
$('storyHideCurrentBtn').onclick = () => {
prof.storyItems = list.map((s) => s.id).filter((k) => k !== st.id);
if (!prof.storyItems.includes('tarot') && !prof.storyItems.includes('horo')) prof.enableMystic = false;
saveState(); renderDailyRitualSection();
if (prof.storyItems.length) renderStorySlide(activeStoryIdx); else $('storyViewerDialog').close();
};
body.replaceChildren();
let ttl = st.label, kicker = t.todayStoriesAria, actLbl = t.storyActionBtn, actFn = () => { $('storyViewerDialog').close(); };
if (st.id === 'wish') {
kicker = t.wishKicker;
const wIdx = ((prof.wishIdx || 0) + hashSeed(d)) % fd.wishes.length;
const wTxt = fd.wishes[wIdx];
ttl = st.label; actLbl = t.wishNextBtn;
body.append(mk('p', '', wTxt), mkBtn('story-inline-link-btn', t.wishShareBtn, () => {
$('storyViewerDialog').close();
openShareModal({ ru: wTxt, en: wTxt, day: 'FLEX', start: '', end: '', delegate: 'partner' }, 'friend_warmth', wTxt);
}));
actFn = () => { prof.wishIdx = ((prof.wishIdx || 0) + 1) % fd.wishes.length; saveState(); renderStorySlide(activeStoryIdx); };
} else if (st.id === 'tarot') {
const card = buildTarotCard(activeTarotIdx(prof), state.lang);
const wishBody = card.advice.replace(/^[^:]+:\s*/, '');
ttl = card.title; kicker = t.tarotWishPrefix; actLbl = t.tarotSpinBtn;
body.append(mk('p', '', `${t.tarotWishPrefix} ${wishBody}`), mk('p', '', card.meaning));
actFn = () => {
prof.tarotMode = 'drum';
prof.tarotCardIdx = ((prof.tarotCardIdx >= 0 ? prof.tarotCardIdx : activeTarotIdx(prof)) + 1 + Math.floor(Math.random() * 21)) % 22;
prof.tarotDate = d;
recordGentleAction(prof, `tarot_${d}`);
saveState(); renderDailyRitualSection(); renderStorySlide(activeStoryIdx);
};
} else if (st.id === 'horo') {
if (!prof.zodiacChosen || forceHoroPicker) {
ttl = t.horoscopeHeading; actLbl = t.storiesEditLbl;
const bBox = mk('div', 'story-bday-box'), bLbl = mk('label', 'story-bday-lbl', t.horoBirthPrompt), bRow = mk('div', 'story-bday-row'), bInp = mk('input', 'story-bday-input');
bInp.type = 'date'; bInp.id = 'story_bday_dyn'; bInp.name = 'story_birth_date'; bInp.autocomplete = 'bday'; bInp.min = '1925-01-01'; bInp.max = '2015-12-31';
bInp.value = prof.birthDate && /^\d{4}-/.test(prof.birthDate) ? prof.birthDate : '';
bLbl.htmlFor = 'story_bday_dyn';
const applyStoryBirth = (val) => {
const bp = parseBirthParts(val);
if (!bp) return;
const zk = zodiacFromMonthDay(bp.month, bp.day);
if (!zk) return;
prof.birthDate = bp.iso; prof.zodiacSign = zk; prof.zodiacChosen = true;
const ag = ageGroupFromBirthDate(bp.iso, d);
if (ag) prof.ageGroup = ag;
forceHoroPicker = false;
saveState(); renderAll(); renderStorySlide(activeStoryIdx);
};
bInp.addEventListener('change', () => applyStoryBirth(bInp.value));
const bBtn = mkBtn('btn btn-compact btn-primary', t.horoBirthApplyBtn, () => applyStoryBirth(bInp.value));
bRow.append(bInp, bBtn); bBox.append(bLbl, bRow);
body.append(bBox, mk('p', 'story-manual-caption', t.horoOrPickManual));
const zGrid = mk('div', 'story-zodiac-grid');
for (const zk of ZODIAC_KEYS) {
const zb = mkBtn(`story-zodiac-pick-btn${prof.zodiacChosen && prof.zodiacSign === zk ? ' is-current' : ''}`, '', () => {
prof.zodiacSign = zk; prof.zodiacChosen = true;
if (zodiacFromBirthDate(prof.birthDate) !== zk) prof.birthDate = '';
forceHoroPicker = false;
saveState(); renderDailyRitualSection(); renderStorySlide(activeStoryIdx);
});
const zSv = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
zSv.appendChild(svgEl('path', { d: ZODIAC_SVG_PATHS[zk] }));
zb.append(zSv, mk('span', '', shortZodiacName(t, zk)));
zGrid.appendChild(zb);
}
body.appendChild(zGrid);
actFn = () => { $('storyViewerDialog').close(); openStoriesConfigDialog(); };
} else {
const h = buildDailyHoroscope(prof.zodiacSign, d, state.lang), bpH = parseBirthParts(prof.birthDate);
ttl = `${shortZodiacName(t, prof.zodiacSign)} · ${t.horoscopeHeading}`;
actLbl = t.horoChangeSignBtn;
if (bpH) body.appendChild(mk('span', 'story-bday-badge', `${t.horoDetectedPrefix} ${state.lang === 'en' ? bpH.displayEn : bpH.displayRu} · ${shortZodiacName(t, prof.zodiacSign)}`));
body.append(mk('p', '', h.intuition), mk('p', '', h.love), mk('p', '', h.luck));
actFn = () => { forceHoroPicker = true; renderStorySlide(activeStoryIdx); };
}
} else if (st.id === 'spark') {
const sp = getConnectionSparks(state.lang, state.sparkIndex, profOpts(prof)).primary;
ttl = sp.badge; actLbl = sp.btn;
body.append(mk('p', '', `«${sp.text}»`));
actFn = () => { $('storyViewerDialog').close(); openShareModal({ ru: sp.text, en: sp.text, day: 'FLEX', start: '', end: '', delegate: sp.delegate }, sp.scenario, `«${sp.text}»`); };
} else if (st.id === 'partner') {
const hasP = profOpts(prof).hasPartner, tips = fd.partnerTips[prof.energy || 'steady'] || fd.partnerTips.steady;
ttl = hasP ? t.partnerDialogTitle : t.openSupportLbl;
actLbl = hasP ? t.partnerSendBtn : t.storyActionBtn;
body.append(mk('p', '', tips.wave), mk('p', '', tips.doList));
actFn = () => { $('storyViewerDialog').close(); openPartnerDialog(''); };
} else {
const hc = buildFamilyHealthCards(prof, state.lang)[0];
ttl = hc ? hc.title : t.healthShieldTitle; actLbl = t.doctorOpenBtn;
body.append(mk('p', '', hc ? hc.freeText : t.healthShieldSub));
actFn = () => { $('storyViewerDialog').close(); openDoctorDialog(); };
}
setTexts({ storyViewerKicker: kicker, storyViewerTitle: ttl, storyActionTriggerBtn: actLbl });
$('storyActionTriggerBtn').onclick = actFn;
}
function openStoryViewer(idx = 0) { renderStorySlide(idx); $('storyViewerDialog').showModal(); }
click('storyPrevBtn', () => { forceHoroPicker = false; renderStorySlide(activeStoryIdx - 1); });
click('storyNextBtn', () => { forceHoroPicker = false; renderStorySlide(activeStoryIdx + 1); });

const DOC_VISIT_MODES = ['solo', 'pregnant', 'stroller', 'arms', 'partner'];
function defaultDocVisitMode(prof) {
if (DOC_VISIT_MODES.includes(prof.docVisitMode)) return prof.docVisitMode;
if (activeChaptersOf(prof).includes('baby_expecting')) return 'pregnant';
if (normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle).includes('baby')) return 'arms';
return 'solo';
}
function buildDoctorSummaryLines() {
const t = getT(), fd = getFloUpgradeData(state.lang), prof = activeProfile();
const bsTitles = normalizeBodyStages(prof.bodyStages, prof.bodyStage, prof.trackCycle).map((id) => fd.bodyStages.find((b) => b.id === id)?.title).filter(Boolean).join(' + ');
const chs = activeChaptersOf(prof).map((id) => fd.lifeChapters.find((c) => c.id === id)?.title).filter(Boolean);
const chStr = chs.length ? chs.join(' · ') : fd.lifeChapters[0].title;
const ci = prof.checkin || {}, syms = fd.symptoms.filter((s) => (ci.symptoms || []).includes(s.id)).map((s) => s.label);
const sl = fd.sleepOpts.find((s) => s.id === ci.sleep)?.label || '7–8 ч';
const cards = buildFamilyHealthCards(prof, state.lang);
const vm = defaultDocVisitMode(prof);
const vmNotes = { solo: t.docModeNoteSolo, pregnant: t.docModeNotePregnant, stroller: t.docModeNoteStroller, arms: t.docModeNoteArms, partner: t.docModeNotePartner };
return [
[`${t.onbAgeLbl}: ${t.ageGroups[prof.ageGroup] || prof.ageGroup}`, `${bsTitles} · ${chStr} · ${t.countries[prof.country] || prof.country}`],
[t.docVisitModeLbl, vmNotes[vm] || t.docModeNoteSolo],
[t.checkinSymLegend, `${syms.length ? syms.join(', ') : '—'} · ${t.checkinSleepLbl} ${sl} · ${t.checkinWaterLbl} ${ci.water ?? 5}/8`],
[t.healthShieldTitle, cards.map((c) => `${c.done ? '✓' : '•'} ${c.title}: ${c.freeText}`).join('\n')],
[t.doctorQsHeading, fd.doctorQs.map((q, i) => `${i + 1}. ${q}`).join('\n')]
];
}
function renderDoctorReportBody() {
const box = $('doctorReportBody'); box.replaceChildren();
for (const [hd, txt] of buildDoctorSummaryLines()) {
const sec = mk('div', 'doctor-sec-card');
sec.append(mk('strong', 'pillar-kicker', hd), mk('p', 'partner-tip-text', txt));
box.appendChild(sec);
}
}
function openDoctorDialog() {
const t = getT(), prof = activeProfile();
bindT(t, ['doctorDialogTitle', 'doctorDialogSub', 'docVisitModeLbl', 'doctorCopyBtn', 'doctorPrintBtn']);
fillSel('docVisitModeSelect', { solo: t.docModeSolo, pregnant: t.docModePregnant, stroller: t.docModeStroller, arms: t.docModeArms, partner: t.docModePartner }, defaultDocVisitMode(prof));
renderDoctorReportBody();
$('doctorDialog').showModal();
}
$('docVisitModeSelect').addEventListener('change', (e) => { activeProfile().docVisitMode = e.target.value; saveState(); renderDoctorReportBody(); });
click('fcDadShareBtn', async () => {
const t = getT();
if (typeof navigator.share === 'function') { try { await navigator.share({ title: 'Lady Zi', text: t.fcDadText }); return; } catch (_) {} }
try { await navigator.clipboard.writeText(t.fcDadText); $('fcDadShareBtn').textContent = t.copiedBtn; setTimeout(() => { $('fcDadShareBtn').textContent = getT().fcDadBtn; }, 1800); announceStatus((tr) => tr.fcDadCopied); } catch (_) {}
});
click('openDoctorReportBtn', openDoctorDialog);
click('doctorCopyBtn', async () => {
const plain = buildDoctorSummaryLines().map(([h, b]) => `${h}\n${b}`).join('\n\n');
try { await navigator.clipboard.writeText(plain); $('doctorCopyBtn').textContent = getT().copiedBtn; setTimeout(() => { $('doctorCopyBtn').textContent = getT().doctorCopyBtn; }, 1800); } catch (_) {}
});
click('doctorPrintBtn', () => { $('doctorDialog').close(); window.print(); });

let pinMode = 'setup';
const readPin = () => { try { return localStorage.getItem(PIN_KEY) || ''; } catch (_) { return ''; } };
function syncPinDots() {
const len = $('pinCodeInput').value.length;
$('pinDotsRow').querySelectorAll('.pin-dot').forEach((d, idx) => d.classList.toggle('is-filled', idx < len));
}
function pushPinDigit(dg) {
const inp = $('pinCodeInput');
$('pinErrorText').hidden = true;
if (dg === 'back') inp.value = inp.value.slice(0, -1);
else if (inp.value.length < 4) inp.value += dg;
syncPinDots();
if (inp.value.length === 4 && pinMode === 'unlock') $('pinForm').requestSubmit();
}
function renderPinKeypad() {
const pad = $('pinKeypadGrid');
if (pad.childElementCount) return;
for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back']) {
if (!k) { pad.appendChild(mk('span', 'pin-key-spacer')); continue; }
pad.appendChild(mkBtn('pin-key-btn', k === 'back' ? '⌫' : k, () => pushPinDigit(k), k === 'back' ? 'Backspace' : k));
}
}
function openPinDialog(mode = 'setup') {
const t = getT(), dlg = $('pinDialog'), hasPin = Boolean(readPin());
pinMode = mode;
const isUnlock = mode === 'unlock';
dlg.setAttribute('closedby', isUnlock ? 'none' : 'any');
$('pinCloseForm').hidden = isUnlock;
$('pinDisableBtn').hidden = isUnlock || !hasPin;
$('pinResetBtn').hidden = !isUnlock;
$('pinErrorText').hidden = true;
$('pinCodeInput').value = '';
renderPinKeypad();
syncPinDots();
bindT(t, ['pinDialogSub', 'pinInputLbl', 'pinDisableBtn', 'pinResetBtn']);
setTexts({
pinDialogTitle: isUnlock ? t.pinDialogUnlockTitle : t.pinDialogSetupTitle,
pinSubmitBtn: isUnlock ? t.pinUnlockBtn : t.pinSaveBtn
});
if (!dlg.open) dlg.showModal();
}
document.addEventListener('keydown', (e) => {
if (!$('pinDialog').open) return;
if (/^\d$/.test(e.key)) { e.preventDefault(); pushPinDigit(e.key); }
else if (e.key === 'Backspace') { e.preventDefault(); pushPinDigit('back'); }
});
$('pinDialog').addEventListener('cancel', (e) => { if (pinMode === 'unlock') e.preventDefault(); });
click('openPinBtn', () => openPinDialog('setup'));
click('pinDisableBtn', () => { try { localStorage.removeItem(PIN_KEY); } catch (_) {} $('pinDialog').close(); });
click('pinResetBtn', () => { try { localStorage.removeItem(PIN_KEY); } catch (_) {} pinMode = 'setup'; $('pinDialog').setAttribute('closedby', 'any'); $('pinDialog').close(); });
$('pinForm').addEventListener('submit', (e) => {
e.preventDefault();
const code = $('pinCodeInput').value.trim(), saved = readPin();
if (!/^\d{4}$/.test(code)) { $('pinErrorText').hidden = false; $('pinErrorText').textContent = getT().pinWrongMsg; return; }
if (pinMode === 'unlock') {
if (code === saved) { pinMode = 'setup'; $('pinDialog').setAttribute('closedby', 'any'); $('pinDialog').close(); }
else { $('pinErrorText').hidden = false; $('pinErrorText').textContent = getT().pinWrongMsg; $('pinCodeInput').value = ''; syncPinDots(); }
return;
}
try { localStorage.setItem(PIN_KEY, code); } catch (_) {}
$('pinDialog').close();
});

for (const id of ['calPrevWeekBtn', 'weekPrevBtn']) click(id, () => shiftCalendarWeek(-1));
for (const id of ['calNextWeekBtn', 'weekNextBtn']) click(id, () => shiftCalendarWeek(1));
for (const id of ['calTodayJumpBtn', 'weekTodayBtn']) click(id, () => {
calWeekOffset = 0; selectedDateIso = localIsoOf(new Date()); renderDailyRitualSection(); renderWeekSection();
});
function wireHorizontalSwipe(elId) {
const el = $(elId);
if (!el) return;
let sx = 0, sy = 0;
el.addEventListener('touchstart', (e) => { const t0 = e.changedTouches?.[0]; if (t0) { sx = t0.clientX; sy = t0.clientY; } }, { passive: true });
el.addEventListener('touchend', (e) => {
const t1 = e.changedTouches?.[0];
if (!t1) return;
const dx = t1.clientX - sx, dy = t1.clientY - sy;
if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) shiftCalendarWeek(dx < 0 ? 1 : -1);
}, { passive: true });
}
wireHorizontalSwipe('todayCalendarCard');
wireHorizontalSwipe('weekGridContainer');
$('quickDayForm').addEventListener('submit', (e) => {
e.preventDefault();
const raw = $('quickDayInput').value.trim();
if (raw.length < 2) { $('quickDayInput').focus(); return; }
const prof = activeProfile(), iso = selectedDateIso || localIsoOf(new Date()), dk = weekdayOfIso(iso) || 'MON';
let clean = raw[0].toUpperCase() + raw.slice(1);
const meta = classifyStreamChunk(clean);
let st = meta.start, en = meta.end;
if (!st) {
const tm = clean.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?:\s*[–-]\s*([01]?\d|2[0-3]):([0-5]\d))?\b/);
if (tm) {
st = `${tm[1].padStart(2, '0')}:${tm[2]}`;
if (tm[3]) en = `${tm[3].padStart(2, '0')}:${tm[4]}`;
const stripped = clean.replace(tm[0], '').replace(/\s+(?:в|at)\s*$/i, '').replace(/\s{2,}/g, ' ').trim();
if (stripped.length >= 2) clean = stripped;
}
}
const n = normalizeInterval(dk, st, en);
prof.items.unshift(makeStep({
id: uid('qd'), pillar: meta.pillar, synergyPillars: meta.synergyPillars || [],
day: dk, dateIso: iso, start: n.start, end: n.end, goal: meta.goal,
recurring: false, protected: Boolean(meta.protected), ru: clean, en: clean, delegate: meta.delegate
}));
$('quickDayInput').value = '';
saveState(); renderAll();
});
click('quickDayFullBtn', () => openItemDialog('self.mind', null, selectedDateIso || localIsoOf(new Date())));

const GCAL_TOKEN_KEY = 'lady_zi_gcal_token';
function setCalSyncNote(msg) {
const el = $('calSyncStatusNote');
el.hidden = !msg; el.textContent = msg || '';
}
function openCalendarSyncDialog() {
const t = getT(), prof = activeProfile();
bindT(t, ['calSyncTitle', 'calSyncSub', 'calSyncToggleLbl', 'calAppleHeading', 'calAppleDesc', 'calAppleExportBtn', 'calGoogleHeading', 'calGoogleDesc', 'calGoogleQuickBtn', 'calGoogleApiSummary', 'calGoogleTokenLbl', 'calGooglePullBtn', 'calGooglePushBtn', 'calImportHeading', 'calImportDesc']);
setTexts({ calImportIcsTriggerBtn: t.calImportBtn });
$('calSyncEnableCheck').checked = Boolean(prof.calendarSyncEnabled);
try { $('calGoogleTokenInput').value = sessionStorage.getItem(GCAL_TOKEN_KEY) || ''; } catch (_) {}
setCalSyncNote('');
$('calendarSyncDialog').showModal();
}
for (const id of ['menuCalendarSyncBtn', 'weekCalSyncBtn']) click(id, openCalendarSyncDialog);
$('calSyncEnableCheck').addEventListener('change', (e) => {
activeProfile().calendarSyncEnabled = e.target.checked;
saveState(); renderDailyRitualSection();
});
click('calAppleExportBtn', () => {
const w = weekDatesForOffset(calWeekOffset);
downloadBlob(new Blob([generateIcsContent(activeProfile().items, state.lang, ownerOf(), w[0].dt)], { type: 'text/calendar;charset=utf-8' }), 'lady-zi-apple-calendar.ics');
setCalSyncNote(`${getT().icsDownloadedBanner}`);
});
click('calGoogleQuickBtn', () => {
const prof = activeProfile(), iso = selectedDateIso || localIsoOf(new Date()), dk = weekdayOfIso(iso) || 'MON';
const it = prof.items.find((i) => !i.done && itemMatchesDate(i, iso, dk)) || prof.items.find((i) => !i.done) || makeStep({ ru: 'Мой бережный час — Lady Zi', en: 'My Gentle Hour — Lady Zi', day: dk, dateIso: iso, start: '10:00', end: '11:00' });
window.open(buildGoogleCalendarUrl(it, state.lang, iso), '_blank', 'noopener,noreferrer');
});
click('calImportIcsTriggerBtn', () => $('calImportIcsInput').click());
$('calImportIcsInput').addEventListener('change', async (e) => {
const f = e.target.files?.[0];
if (!f) return;
try {
const imported = parseIcsEvents(await f.text()), prof = activeProfile();
const seen = new Set(prof.items.map((x) => `${x.dateIso || x.day}:${fpOf(x.ru)}`));
let added = 0;
for (const it of imported) {
const k = `${it.dateIso || it.day}:${fpOf(it.ru)}`;
if (!seen.has(k)) { seen.add(k); prof.items.unshift(it); added += 1; }
}
saveState(); renderAll();
setCalSyncNote(`${getT().calSyncDoneMsg} ${added}`);
} catch (_) { setCalSyncNote(getT().importErrorBanner); }
e.target.value = '';
});
async function syncWithGoogleApi(dir) {
const tok = $('calGoogleTokenInput').value.trim(), t = getT();
if (!tok) { $('calGoogleTokenInput').focus(); setCalSyncNote(t.calGoogleErrMsg); return; }
try { sessionStorage.setItem(GCAL_TOKEN_KEY, tok); } catch (_) {}
const w = weekDatesForOffset(calWeekOffset), prof = activeProfile();
try {
if (dir === 'pull') {
const tMin = new Date(w[0].dt.getFullYear(), w[0].dt.getMonth(), w[0].dt.getDate(), 0, 0, 0).toISOString();
const tMax = new Date(w[6].dt.getFullYear(), w[6].dt.getMonth(), w[6].dt.getDate(), 23, 59, 59).toISOString();
const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(tMin)}&timeMax=${encodeURIComponent(tMax)}`, { headers: { Authorization: `Bearer ${tok}` } });
if (!res.ok) throw new Error('gcal');
const data = await res.json();
let count = 0;
const seen = new Set(prof.items.map((x) => `${x.dateIso || x.day}:${fpOf(x.ru)}`));
for (const ev of data.items || []) {
const sum = String(ev.summary || '').trim();
if (sum.length < 2) continue;
const stRaw = ev.start?.dateTime || ev.start?.date || '';
const dm = stRaw.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/);
if (!dm) continue;
const iso = dm[1], dk = weekdayOfIso(iso) || 'MON', em = String(ev.end?.dateTime || '').match(/T(\d{2}:\d{2})/);
const cls = classifyStreamChunk(sum), n = normalizeInterval(dk, dm[2] || '', em ? em[1] : '');
const key = `${iso}:${fpOf(sum)}`;
if (!seen.has(key)) {
seen.add(key); count += 1;
prof.items.unshift(makeStep({ id: uid('gc'), pillar: cls.pillar, day: dk, dateIso: iso, start: n.start, end: n.end, goal: cls.goal, ru: sum.slice(0, 200), en: sum.slice(0, 200), delegate: cls.delegate }));
}
}
saveState(); renderAll(); setCalSyncNote(`${t.calSyncDoneMsg} ${count}`);
} else {
let pushed = 0;
for (const wd of wDaysOfPush(w, prof)) {
const body = {
summary: titleOf(wd.it),
description: noteOf(wd.it),
start: { dateTime: `${wd.dateIso}T${wd.start}:00`, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow' },
end: { dateTime: `${wd.dateIso}T${wd.end}:00`, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow' }
};
const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
method: 'POST',
headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
body: JSON.stringify(body)
});
if (!res.ok) throw new Error('gcal_push');
pushed += 1;
}
setCalSyncNote(`${t.calSyncDoneMsg} ${pushed}`);
}
} catch (_) { setCalSyncNote(t.calGoogleErrMsg); }
}
function wDaysOfPush(w, prof) {
const list = [];
for (const wd of w) {
for (const it of prof.items) {
if (!it.done && itemMatchesDate(it, wd.dateIso, wd.dk)) {
const n = normalizeInterval(wd.dk, it.start || '10:00', it.end || '11:00');
list.push({ it, dateIso: wd.dateIso, start: n.start || '10:00', end: n.end || '11:00' });
}
}
}
return list.slice(0, 25);
}
click('calGooglePullBtn', () => syncWithGoogleApi('pull'));
click('calGooglePushBtn', () => syncWithGoogleApi('push'));

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js?v=12.0').then((r) => r.update()).catch(() => {}); });
}
renderAll();
(() => {
let idleAnimTimer = null;
const pauseIdleAnims = () => {
if (!breathTimer) document.documentElement.setAttribute('data-anim-paused', '1');
};
const resumeIdleAnims = () => {
document.documentElement.removeAttribute('data-anim-paused');
clearTimeout(idleAnimTimer);
if (!document.hidden) idleAnimTimer = setTimeout(pauseIdleAnims, 45000);
};
document.addEventListener('visibilitychange', () => {
if (document.hidden) { clearTimeout(idleAnimTimer); pauseIdleAnims(); }
else resumeIdleAnims();
});
window.addEventListener('blur', () => { clearTimeout(idleAnimTimer); idleAnimTimer = setTimeout(pauseIdleAnims, 10000); });
window.addEventListener('focus', resumeIdleAnims);
for (const ev of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel']) {
window.addEventListener(ev, resumeIdleAnims, { passive: true });
}
if (document.hidden || !document.hasFocus()) idleAnimTimer = setTimeout(pauseIdleAnims, 10000);
else resumeIdleAnims();
})();
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('partner') === '1') {
if (urlParams.get('l') === 'en' || urlParams.get('l') === 'ru') { state.lang = urlParams.get('l'); renderAll(); }
openPartnerDialog(urlParams.get('e') || 'steady');
} else if (readPin() && !urlParams.has('demo')) {
openPinDialog('unlock');
} else if (!state.onboardingDone && !urlParams.has('demo')) {
openOnboardingDialog();
}
})();
