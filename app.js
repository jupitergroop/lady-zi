(() => {
  'use strict';

  const DATA =
    typeof window !== 'undefined' && window.LADY_ZI_DATA
      ? window.LADY_ZI_DATA
      : typeof require === 'function'
        ? require('./data.js')
        : null;

  if (!DATA) {
    throw new Error('LADY_ZI_DATA must be loaded before app.js');
  }

  const {
    PILLAR_KEYS,
    DAYS,
    SUBSCRIPTION_PLANS,
    I18N,
    buildOpportunities,
    buildProfilePresets,
    buildMessageTemplate,
    generateQrMatrix
  } = DATA;

  const STORAGE_KEY = 'lady_zi_state_v5';
  const LEGACY_STORAGE_KEY = 'lady_zi_state_v4';
  const GEMINI_KEY_STORAGE = 'lady_zi_gemini_key';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WEEKDAYS_ONLY = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const ALLOWED_DELEGATES = ['me', 'partner', 'kids', 'caregiver', 'ai'];
  const ALLOWED_GOALS = ['soul', 'mind', 'body', 'path'];
  const ALLOWED_ENERGIES = ['low', 'steady', 'high'];
  const ALLOWED_PAINS = ['overload', 'noself', 'clashes', 'couple'];
  const ALLOWED_PALETTES = ['rose', 'sage', 'lavender'];

  /* 1. Pure Engine */

  function parseMinutes(hhmm) {
    if (typeof hhmm !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hhmm)) return null;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatMinutes(totalMin) {
    const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
    return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
  }

  function normalizeInterval(day, start, end, defaultDuration = 60) {
    if (!day || day === 'FLEX' || !WEEKDAYS_ONLY.includes(day)) {
      return { day: 'FLEX', start: '', end: '', startMin: null, endMin: null };
    }
    const sMin = parseMinutes(start);
    if (sMin === null) return { day, start: '', end: '', startMin: null, endMin: null };
    let eMin = parseMinutes(end);
    if (eMin === null || eMin <= sMin) eMin = Math.min(23 * 60 + 59, sMin + defaultDuration);
    return { day, start: formatMinutes(sMin), end: formatMinutes(eMin), startMin: sMin, endMin: eMin };
  }

  function detectTimeOverlaps(items) {
    const byDay = new Map();
    for (const item of items) {
      if (item.done || item.day === 'FLEX') continue;
      const norm = normalizeInterval(item.day, item.start, item.end);
      if (norm.startMin !== null) {
        if (!byDay.has(norm.day)) byDay.set(norm.day, []);
        byDay.get(norm.day).push({ item, ...norm });
      }
    }

    const conflicts = [];
    const conflictIds = new Set();
    const conflictPeers = new Map();
    const addPeer = (a, b) => {
      if (!conflictPeers.has(a)) conflictPeers.set(a, new Set());
      conflictPeers.get(a).add(b);
    };

    for (const [day, list] of byDay.entries()) {
      list.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
      for (let i = 0; i < list.length; i += 1) {
        for (let j = i + 1; j < list.length; j += 1) {
          const a = list[i];
          const b = list[j];
          if (a.startMin < b.endMin && a.endMin > b.startMin) {
            conflictIds.add(a.item.id);
            conflictIds.add(b.item.id);
            addPeer(a.item.id, b.item.id);
            addPeer(b.item.id, a.item.id);
            conflicts.push({
              day,
              interval: `${formatMinutes(Math.max(a.startMin, b.startMin))}–${formatMinutes(Math.min(a.endMin, b.endMin))}`,
              items: [a.item, b.item]
            });
          }
        }
      }
    }
    return { conflicts, conflictIds, conflictPeers };
  }

  function computePillarTrafficLights(items, conflictIds = null) {
    const cIds = conflictIds || detectTimeOverlaps(items).conflictIds;
    const statusByPillar = {};
    let redCount = 0;
    let yellowCount = 0;
    let greenCount = 0;

    for (const pk of PILLAR_KEYS) {
      const pItems = items.filter((it) => it.pillar === pk);
      const activeItems = pItems.filter((it) => !it.done);
      if (pItems.length === 0) {
        statusByPillar[pk] = 'red';
        redCount += 1;
      } else if (activeItems.some((it) => cIds.has(it.id))) {
        statusByPillar[pk] = 'conflict';
        yellowCount += 1;
      } else if (activeItems.length > 0 && activeItems.every((it) => it.day === 'FLEX' || !it.start)) {
        statusByPillar[pk] = 'yellow';
        yellowCount += 1;
      } else if (pk.startsWith('work.') && activeItems.filter((it) => it.delegate === 'me').length >= 2) {
        statusByPillar[pk] = 'overload';
        yellowCount += 1;
      } else {
        statusByPillar[pk] = 'green';
        greenCount += 1;
      }
    }
    return { statusByPillar, redCount, yellowCount, greenCount };
  }

  function getItemSynergies(item) {
    if (!item || !Array.isArray(item.synergyPillars)) return [];
    return item.synergyPillars.filter((pk) => PILLAR_KEYS.includes(pk) && pk !== item.pillar);
  }

  function evaluateCanvasSpotlight(items, activeLens = 'all', hoverTrace = null) {
    const { conflictIds, conflictPeers } = detectTimeOverlaps(items);
    const { statusByPillar } = computePillarTrafficLights(items, conflictIds);
    const litItemIds = new Set();
    const litPillarKeys = new Set();
    const litGoalIds = new Set();
    let mode = 'normal';

    const illuminateItem = (it) => {
      litItemIds.add(it.id);
      litPillarKeys.add(it.pillar);
      if (it.goal) litGoalIds.add(it.goal);
      for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
    };

    if (hoverTrace && hoverTrace.type) {
      if (hoverTrace.type === 'item' && hoverTrace.item) {
        const it = hoverTrace.item;
        illuminateItem(it);
        if (conflictIds.has(it.id)) {
          mode = 'conflict';
          for (const pid of conflictPeers.get(it.id) || []) {
            litItemIds.add(pid);
            const peer = items.find((x) => x.id === pid);
            if (peer) {
              litPillarKeys.add(peer.pillar);
              if (peer.goal) litGoalIds.add(peer.goal);
            }
          }
        } else if (getItemSynergies(it).length > 0) {
          mode = 'synergy';
        }
      } else if (hoverTrace.type === 'goal' && hoverTrace.goalId) {
        litGoalIds.add(hoverTrace.goalId);
        for (const it of items) {
          if (it.goal === hoverTrace.goalId) illuminateItem(it);
        }
      } else if (hoverTrace.type === 'pillar' && hoverTrace.pillarKey) {
        const pk = hoverTrace.pillarKey;
        litPillarKeys.add(pk);
        for (const it of items) {
          if (it.pillar === pk || getItemSynergies(it).includes(pk)) illuminateItem(it);
        }
      }
      return { active: true, mode, litItemIds, litPillarKeys, litGoalIds, totalLitCount: litItemIds.size + litPillarKeys.size + litGoalIds.size };
    }

    if (!activeLens || activeLens === 'all') {
      return { active: false, mode: 'normal', litItemIds, litPillarKeys, litGoalIds, totalLitCount: 0 };
    }

    if (activeLens === 'conflicts') {
      mode = 'conflict';
      for (const it of items) {
        if (conflictIds.has(it.id)) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          if (it.goal) litGoalIds.add(it.goal);
        }
      }
    } else if (activeLens === 'blindspots') {
      const defaultGoal = {
        'self.body': 'body', 'self.mind': 'mind', 'self.soul': 'soul', 'self.path': 'path',
        'family.council': 'path', 'family.traditions': 'soul', 'family.kids': 'mind', 'family.parents': 'body',
        'work.income': 'path', 'work.team': 'path', 'work.projects': 'mind', 'work.impact': 'path'
      };
      for (const pk of PILLAR_KEYS) {
        if (statusByPillar[pk] !== 'green') {
          litPillarKeys.add(pk);
          if (defaultGoal[pk]) litGoalIds.add(defaultGoal[pk]);
        }
      }
      for (const it of items) {
        if (!it.done && (conflictIds.has(it.id) || it.day === 'FLEX' || !it.start || (it.pillar.startsWith('work.') && it.delegate === 'me'))) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          if (it.goal) litGoalIds.add(it.goal);
        }
      }
    } else if (activeLens === 'synergies') {
      mode = 'synergy';
      for (const it of items) {
        if (getItemSynergies(it).length > 0) illuminateItem(it);
      }
    } else if (activeLens.startsWith('goal:')) {
      const gid = activeLens.slice(5);
      litGoalIds.add(gid);
      for (const it of items) {
        if (it.goal === gid) illuminateItem(it);
      }
    } else if (activeLens.startsWith('actor:')) {
      const actor = activeLens.slice(6);
      for (const it of items) {
        const match =
          it.delegate === actor ||
          (actor === 'kids' && it.pillar === 'family.kids') ||
          (actor === 'caregiver' && it.pillar === 'family.parents') ||
          (actor === 'partner' && (it.pillar === 'family.council' || it.pillar === 'family.traditions'));
        if (match) illuminateItem(it);
      }
    }

    return { active: true, mode, litItemIds, litPillarKeys, litGoalIds, totalLitCount: litItemIds.size + litPillarKeys.size + litGoalIds.size };
  }

  function findFreeSlotForWork(items, excludeIds = new Set(), durationMin = 60) {
    const candidateDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const candidateStarts = [600, 660, 720, 840, 900, 960, 1020];

    for (const day of candidateDays) {
      const busy = items
        .filter((it) => !it.done && !excludeIds.has(it.id) && it.day === day)
        .map((it) => normalizeInterval(it.day, it.start, it.end))
        .filter((n) => n.startMin !== null);

      for (const sMin of candidateStarts) {
        const eMin = sMin + durationMin;
        if (!busy.some((b) => sMin < b.endMin && eMin > b.startMin)) {
          return { day, start: formatMinutes(sMin), end: formatMinutes(eMin) };
        }
      }
    }
    return { day: 'MON', start: '16:00', end: '17:00' };
  }

  function resolveFirstOverlap(items) {
    const { conflicts } = detectTimeOverlaps(items);
    if (conflicts.length === 0) return { changed: false, movedItem: null };

    const pair = conflicts[0].items;
    const movable =
      pair.find((it) => it.pillar.startsWith('work.') && !it.protected) ||
      pair.find((it) => !it.protected) ||
      pair[pair.length - 1];

    const normOld = normalizeInterval(movable.day, movable.start, movable.end);
    const dur = normOld.startMin !== null ? Math.max(30, normOld.endMin - normOld.startMin) : 60;
    const nextSlot = findFreeSlotForWork(items, new Set([movable.id]), dur);

    movable.day = nextSlot.day;
    movable.start = nextSlot.start;
    movable.end = nextSlot.end;
    if (movable.pillar.startsWith('work.') && movable.delegate === 'me') movable.delegate = 'ai';
    return { changed: true, movedItem: movable, nextSlot };
  }

  function resolveAllOverlaps(items) {
    let lastResult = { changed: false, movedItem: null, nextSlot: null };
    let guard = 0;
    while (detectTimeOverlaps(items).conflicts.length > 0 && guard < 20) {
      const res = resolveFirstOverlap(items);
      if (!res.changed) break;
      lastResult = res;
      guard += 1;
    }
    return lastResult;
  }

  function computeReclaimedHours(items, bonusHours = 0) {
    let total = Number(bonusHours) || 0;
    for (const it of items) {
      if (it.delegate === 'ai') total += 1.2;
      else if (it.delegate === 'caregiver') total += 2.5;
      else if (it.delegate === 'partner') total += 0.9;
      else if (it.delegate === 'kids') total += 0.5;
    }
    return Math.round(total * 10) / 10;
  }

  function computeHarmonyScore(items, overlapsCount) {
    if (!items || items.length === 0) return 75;
    const { redCount } = computePillarTrafficLights(items);
    let score = 58;
    if (items.some((i) => i.pillar.startsWith('self.'))) score += 8;
    if (items.some((i) => i.pillar.startsWith('family.'))) score += 10;
    if (items.some((i) => i.pillar.startsWith('work.'))) score += 8;
    score += Math.min(8, items.filter((i) => getItemSynergies(i).length > 0).length * 2);
    score += Math.min(10, Math.round((items.filter((i) => i.delegate !== 'me').length / items.length) * 16));
    score -= overlapsCount * 12;
    score -= Math.max(0, redCount - overlapsCount) * 5;
    return Math.max(15, Math.min(100, score));
  }

  function normalizeFingerprint(str) {
    return String(str || '').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, ' ').trim().slice(0, 56);
  }

  function extractDayAndTime(chunk) {
    const low = chunk.toLowerCase();
    let day = 'FLEX';
    if (/понедельн|\bпн\b|monday|\bmon\b/i.test(low)) day = 'MON';
    else if (/вторни|\bвт\b|tuesday|\btue\b/i.test(low)) day = 'TUE';
    else if (/сред[ауеыой]|\bср\b|wednesday|\bwed\b/i.test(low)) day = 'WED';
    else if (/четверг|\bчт\b|thursday|\bthu\b/i.test(low)) day = 'THU';
    else if (/пятни[цч]|\bпт\b|friday|\bfri\b/i.test(low)) day = 'FRI';
    else if (/суббот|\bсб\b|saturday|\bsat\b/i.test(low)) day = 'SAT';
    else if (/воскрес|\bвс\b|sunday|\bsun\b/i.test(low)) day = 'SUN';

    const timeMatch = chunk.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    let start = '';
    if (timeMatch) {
      start = `${String(Number(timeMatch[1])).padStart(2, '0')}:${timeMatch[2]}`;
    } else if (day !== 'FLEX') {
      start = /утром|morning/i.test(low) ? '09:30' : /вечер|tonight|evening|ужин|dinner/i.test(low) ? '19:00' : '11:00';
    }

    const dur = /храм|выставк|ужин|сиделк|помощниц|exhibition|dinner|caregiver/i.test(low) ? 120 : 60;
    const norm = normalizeInterval(day, start, '', dur);
    return { day: norm.day, start: norm.start, end: norm.end };
  }

  function classifyStreamChunk(chunk) {
    const low = chunk.toLowerCase();
    const sched = extractDayAndTime(chunk);

    if (/мам[аеу]|пап[аеу]|родител|старш|бабуш|дедуш|сиделк|помощниц.*дом|caregiver|elder|aging parent|\bmom\b|\bdad\b/i.test(low)) {
      return { pillar: 'family.parents', synergyPillars: /работ|перел[её]т|поездк|trip|flight/i.test(low) ? ['work.projects'] : [], delegate: 'caregiver', goal: 'body', protected: true, recurring: /кажд|еженед|weekly/i.test(low), ...sched };
    }
    if (/всей семь|с семь|храм|церков|служб|традиц|выставк|музе|театр|родословн|семейн.*ужин|семейн.*вечер|family.*dinner|spiritual.*family|heritage|exhibition/i.test(low)) {
      const norm = normalizeInterval(sched.day === 'FLEX' ? 'SUN' : sched.day, sched.start || '10:00', '', 150);
      return { pillar: 'family.traditions', synergyPillars: ['self.soul'], delegate: 'partner', goal: 'soul', protected: true, recurring: true, day: norm.day, start: norm.start, end: norm.end };
    }
    if (/школ|олимпиад|дет[иямь]|ребен|ребён|сын|доч|урок|сказк|круж|вуз|мгу|school|olympiad|kid|children|son|daughter|tale/i.test(low)) {
      const byPartner = /муж|супруг|папа|отвез|husband|spouse|drives/i.test(low);
      const isTales = /сказк|мудрост|юпитер|tale/i.test(low);
      return { pillar: 'family.kids', synergyPillars: isTales ? ['self.path', 'work.projects'] : [], delegate: byPartner ? 'partner' : 'me', goal: 'mind', protected: sched.day === 'SAT' || sched.day === 'SUN', recurring: /вечер.*сказк|еженед|weekly/i.test(low), ...sched };
    }
    if (/совет семь|с мужем|муж|супруг|ужин|семейн.*бюджет|дом.*быт|family council|with husband|spouse|dinner/i.test(low)) {
      const norm = normalizeInterval(sched.day === 'FLEX' ? 'TUE' : sched.day, sched.start || '19:00', '', 60);
      return { pillar: 'family.council', synergyPillars: /бюджет|поездк|капитал|budget|trip/i.test(low) ? ['work.income'] : [], delegate: 'partner', goal: 'path', protected: true, recurring: /совет семь|family council/i.test(low), day: norm.day, start: norm.start, end: norm.end };
    }
    if (/тишин|наедине|личн.*молитв|уединен|выдох|устал|отдых|ванн|путев.*дневник|самолет|самолёт|quiet|solitude|solo.*hour|rest|exhausted|flight/i.test(low)) {
      return { pillar: 'self.soul', synergyPillars: [], delegate: 'me', goal: 'soul', protected: true, recurring: false, ...sched };
    }
    if (/чекап|врач|анализ|сон|зарядк|спорт|йог|здоровь|checkup|doctor|sleep|workout|vitality/i.test(low)) {
      return { pillar: 'self.body', synergyPillars: [], delegate: 'me', goal: 'body', protected: true, recurring: false, ...sched };
    }
    if (/глав.*книг|диссертац|dba|личн.*учеб|личн.*курс|английск|книг|keynote|book chapter|english|reading/i.test(low)) {
      return { pillar: 'self.mind', synergyPillars: /книг|dba|выступлен|keynote/i.test(low) ? ['work.impact'] : [], delegate: 'me', goal: 'mind', protected: false, recurring: false, ...sched };
    }
    if (/грант|пфки|выручк|прибыл|смет|оплат|доход|grant|revenue|profit|budget draft/i.test(low)) {
      return { pillar: 'work.income', synergyPillars: ['family.council'], delegate: /ии|агент|черновик|ai|agent|draft/i.test(low) ? 'ai' : 'me', goal: 'path', protected: false, recurring: false, ...sched };
    }
    if (/брикс|инди|банастхали|письм.*намерен|нко|репозитор|форум|стартап|brics|india|banasthali|letter of intent|\bloi\b|ngo|startup/i.test(low)) {
      return { pillar: 'work.impact', synergyPillars: ['self.path'], delegate: 'me', goal: 'mind', protected: false, recurring: false, ...sched };
    }
    if (/ии|агент|сводк|чат.*продав|отдел|бот|ai|agent|brief|digest|sales/i.test(low)) {
      return { pillar: 'work.team', synergyPillars: [], delegate: 'ai', goal: 'path', protected: false, recurring: false, ...sched };
    }
    return { pillar: 'work.projects', synergyPillars: [], delegate: 'me', goal: 'path', protected: false, recurring: false, ...sched };
  }

  function parseChaosText(rawText, existingItems = []) {
    const chunks = String(rawText || '')
      .split(/[;\n]+|(?:\s+[—•]\s+)/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);

    const seen = new Set();
    for (const it of existingItems) {
      seen.add(normalizeFingerprint(it.ru));
      seen.add(normalizeFingerprint(it.en));
    }

    const added = [];
    let deduped = 0;

    for (const chunk of chunks) {
      const cleanTitle = chunk.charAt(0).toUpperCase() + chunk.slice(1);
      const fp = normalizeFingerprint(cleanTitle);
      if (!fp || seen.has(fp)) {
        deduped += 1;
        continue;
      }
      seen.add(fp);

      const meta = classifyStreamChunk(cleanTitle);
      const normNew = normalizeInterval(meta.day, meta.start, meta.end);

      if (normNew.startMin !== null) {
        const sameSlot = [...existingItems, ...added].some((it) => {
          if (it.done || it.pillar !== meta.pillar || it.day !== normNew.day) return false;
          const n = normalizeInterval(it.day, it.start, it.end);
          return n.startMin === normNew.startMin && n.endMin === normNew.endMin;
        });
        if (sameSlot) {
          deduped += 1;
          continue;
        }
      }

      added.push({
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        pillar: meta.pillar,
        synergyPillars: Array.isArray(meta.synergyPillars) ? meta.synergyPillars : [],
        day: normNew.day,
        start: normNew.start,
        end: normNew.end,
        goal: meta.goal,
        recurring: Boolean(meta.recurring),
        protected: Boolean(meta.protected),
        ru: cleanTitle.slice(0, 200),
        en: cleanTitle.slice(0, 200),
        noteRu: '',
        noteEn: '',
        delegate: meta.delegate,
        done: false
      });
    }
    return { added, deduped };
  }

  function extractFirstName(ownerLabel) {
    const clean = String(ownerLabel || '')
      .replace(/^Dr\.\s+/i, '')
      .split(/[,\s·]+/)[0]
      .trim();
    return clean || 'Lady Zi';
  }

  function buildDailyCoachResponse(rawText, energyLevel = 'steady', lang = 'ru', firstName = 'Анна', existingItems = []) {
    const eKey = ALLOWED_ENERGIES.includes(energyLevel) ? energyLevel : 'steady';
    const t = I18N[lang] || I18N.ru;
    const trimmed = String(rawText || '').trim();

    if (!trimmed) {
      const base = t.coachDefaults[eKey];
      return {
        energy: eKey,
        empathy: `${firstName}, ${base.empathy}`,
        focus: { self: base.self, family: base.family, work: base.work },
        suggestedScenario: eKey === 'low' ? 'sos_husband' : 'partner',
        added: []
      };
    }

    const low = trimmed.toLowerCase();
    const isTired = /устал|сил нет|выгор|тревож|вин[аы]|тяжел|одна|голове|exhaust|tired|overwhelm|anxi|guilt|alone/i.test(low);
    const hasKids = /дет|школ|урок|сын|доч|олимпиад|круж|kid|school|homework|son|daughter/i.test(low);
    const hasClash = /звонок|созвон|аврал|пересеч|поверх|четверг|суббот|call|clash|overlap|work/i.test(low);
    const parsed = parseChaosText(trimmed, existingItems);
    const nextEnergy = isTired ? 'low' : eKey;
    const base = t.coachDefaults[nextEnergy];

    const empathy =
      lang === 'en'
        ? isTired
          ? `${firstName}, ${t.coachDefaults.low.empathy}`
          : hasKids
            ? `${firstName}, your care for your kids is full of love — let’s separate school logistics from warm evening connection.`
            : `${firstName}, everything is safely captured onto your canvas — focus on just 3 calm anchors today.`
        : isTired
          ? `${firstName}, ${t.coachDefaults.low.empathy}`
          : hasKids
            ? `${firstName}, тревога за детей — от большой любви: логистику делим с семьёй, а вечером дарим ребёнку тёплое принятие.`
            : `${firstName}, всё бережно выгружено из головы на полотно — оставляем только 3 спокойные опоры дня.`;

    return {
      energy: nextEnergy,
      empathy,
      focus: {
        self: base.self,
        family: hasKids
          ? lang === 'en'
            ? 'Send your child a warm note without homework nagging.'
            : 'Отправить ребёнку тёплую карточку поддержки без контроля уроков.'
          : base.family,
        work: hasClash
          ? lang === 'en'
            ? 'Resolve overlapping work calls in 1 click and let AI prep the brief.'
            : 'Развести накладки в 1 клик, чтобы звонок не съел вечер семьи, а сводку поручить ИИ.'
          : base.work
      },
      suggestedScenario: isTired ? 'sos_husband' : hasKids ? 'kids' : hasClash ? 'boundary' : 'partner',
      added: parsed.added
    };
  }

  function applyQuickOnboarding(appState, opts = {}) {
    const presets = buildProfilePresets();
    const cleanBase = sanitizeProfileData(presets.personal_clean, presets.personal_clean);
    const name = String(opts.name || 'Анна').trim().slice(0, 60) || 'Анна';
    const hasPartner = opts.hasPartner !== false;
    const hasKids = opts.hasKids !== false;
    const hasParents = Boolean(opts.hasParents);
    const isBusiness = Boolean(opts.isBusiness);
    const pain = ALLOWED_PAINS.includes(opts.pain) ? opts.pain : 'overload';

    cleanBase.ownerRu = name;
    cleanBase.ownerEn = name;
    cleanBase.workMode = isBusiness ? 'business' : 'career';
    cleanBase.pain = pain;
    cleanBase.energy = pain === 'overload' || pain === 'noself' ? 'low' : 'steady';
    cleanBase.team.ru.partner = hasPartner ? 'Муж и семья' : 'Близкий круг';
    cleanBase.team.en.partner = hasPartner ? 'Husband & Family' : 'Inner Circle';

    if (hasKids) {
      cleanBase.items.push({
        id: 'onb_kids',
        pillar: 'family.kids',
        synergyPillars: ['self.soul'],
        day: 'WED',
        start: '20:00',
        end: '20:40',
        goal: 'mind',
        recurring: true,
        protected: true,
        ru: 'Тёплый вечерний разговор или чтение с детьми без проверки дневника',
        en: 'Warm evening story & heart-to-heart talk with kids (no homework nagging)',
        noteRu: '',
        noteEn: '',
        delegate: 'me',
        done: false
      });
    }
    if (hasParents) {
      cleanBase.items.push({
        id: 'onb_parents',
        pillar: 'family.parents',
        synergyPillars: [],
        day: 'THU',
        start: '11:00',
        end: '12:00',
        goal: 'body',
        recurring: true,
        protected: true,
        ru: 'Звонок заботы старшим родителям и доставка всего нужного на неделю',
        en: 'Warm check-in call with aging parents & weekly care delivery',
        noteRu: '',
        noteEn: '',
        delegate: 'caregiver',
        done: false
      });
    }

    appState.profiles.personal_clean = cleanBase;
    appState.activeProfileId = 'personal_clean';
    appState.onboardingDone = true;
    return appState;
  }

  function activateTrialSubscription(appState, planId = 'yearly') {
    const plan = planId === 'monthly' ? 'monthly' : 'yearly';
    appState.subscription = {
      trialActive: true,
      plan,
      activatedAt: '2026-12-12'
    };
    return appState;
  }

  function rolloverWeekItems(items) {
    const nextItems = [];
    let archivedOneOffs = 0;
    let refreshedRituals = 0;

    for (const it of items) {
      if (it.recurring) {
        if (it.done) refreshedRituals += 1;
        nextItems.push({ ...it, done: false });
      } else if (it.done) {
        archivedOneOffs += 1;
      } else {
        nextItems.push({ ...it });
      }
    }
    return { nextItems, archivedOneOffs, refreshedRituals };
  }

  function escapeIcsText(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function formatIcsLocalDateTime(year, month, day, hhmm) {
    const [hh, mm] = hhmm.split(':');
    return `${String(year).padStart(4, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}T${hh}${mm}00`;
  }

  function generateIcsContent(items, lang = 'ru', ownerName = 'Lady Zi', refDate = new Date()) {
    const t = I18N[lang] || I18N.ru;
    const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const jsDay = base.getDay();
    const monday = new Date(base);
    monday.setDate(base.getDate() + (jsDay === 0 ? -6 : 1 - jsDay));

    const dayIndexMap = { MON: 0, TUE: 1, WED: 2, THU: 3, FRI: 4, SAT: 5, SUN: 6 };
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Jupiter Group//Lady Zi Women AI Startup v5.0//RU',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${escapeIcsText('Lady Zi — ' + ownerName)}`
    ];

    for (const it of items) {
      if (it.done || !(it.day in dayIndexMap)) continue;
      const norm = normalizeInterval(it.day, it.start, it.end);
      if (norm.startMin === null) continue;

      const evDate = new Date(monday);
      evDate.setDate(monday.getDate() + dayIndexMap[it.day]);
      const prefix = t.contourShort[it.pillar.split('.')[0]] || 'Lady Zi';
      const title = lang === 'en' ? it.en : it.ru;
      const note = lang === 'en' ? it.noteEn || it.noteRu || '' : it.noteRu || it.noteEn || '';
      const goalTxt = t.goalShort[it.goal] || '';

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${escapeIcsText(it.id)}@lady-zi.jupiter`);
      lines.push('DTSTAMP:20261212T080000Z');
      lines.push(`DTSTART:${formatIcsLocalDateTime(evDate.getFullYear(), evDate.getMonth() + 1, evDate.getDate(), norm.start)}`);
      lines.push(`DTEND:${formatIcsLocalDateTime(evDate.getFullYear(), evDate.getMonth() + 1, evDate.getDate(), norm.end)}`);
      lines.push(`SUMMARY:${escapeIcsText(`[${prefix}] ${title}`)}`);
      lines.push(`DESCRIPTION:${escapeIcsText([goalTxt, note].filter(Boolean).join(' — '))}`);
      if (it.recurring) lines.push('RRULE:FREQ=WEEKLY');
      lines.push('END:VEVENT');
    }

    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  function sanitizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const pillar = PILLAR_KEYS.includes(raw.pillar) ? raw.pillar : 'work.projects';
    const day = DAYS.includes(raw.day) ? raw.day : 'FLEX';
    const norm = normalizeInterval(day, String(raw.start || ''), String(raw.end || ''));
    const ru = String(raw.ru || raw.en || '').trim().slice(0, 200);
    const en = String(raw.en || raw.ru || '').trim().slice(0, 200);
    if (!ru && !en) return null;

    const synergyPillars = Array.isArray(raw.synergyPillars)
      ? raw.synergyPillars.filter((pk) => PILLAR_KEYS.includes(pk) && pk !== pillar).slice(0, 4)
      : [];

    return {
      id: String(raw.id || `imp_${Math.random().toString(36).slice(2, 9)}`).slice(0, 48),
      pillar,
      synergyPillars,
      day: norm.day,
      start: norm.start,
      end: norm.end,
      goal: ALLOWED_GOALS.includes(raw.goal) ? raw.goal : 'path',
      recurring: Boolean(raw.recurring),
      protected: Boolean(raw.protected),
      ru: ru || en,
      en: en || ru,
      noteRu: String(raw.noteRu || '').slice(0, 240),
      noteEn: String(raw.noteEn || '').slice(0, 240),
      delegate: ALLOWED_DELEGATES.includes(raw.delegate) ? raw.delegate : 'me',
      done: Boolean(raw.done)
    };
  }

  function sanitizeProfileData(rawProfile, fallbackPreset) {
    if (!rawProfile || typeof rawProfile !== 'object') return structuredClone(fallbackPreset);
    const items = Array.isArray(rawProfile.items)
      ? rawProfile.items.map(sanitizeItem).filter(Boolean).slice(0, 200)
      : structuredClone(fallbackPreset.items);

    const strategyGoals = ALLOWED_GOALS.map((gid) => {
      const fb = fallbackPreset.strategyGoals.find((g) => g.id === gid);
      const src = Array.isArray(rawProfile.strategyGoals) ? rawProfile.strategyGoals.find((g) => g && g.id === gid) : null;
      if (!src) return structuredClone(fb);
      return {
        id: gid,
        soul: gid === 'soul',
        kickerRu: String(src.kickerRu || fb.kickerRu).slice(0, 90),
        kickerEn: String(src.kickerEn || fb.kickerEn).slice(0, 90),
        membersRu: String(src.membersRu || fb.membersRu).slice(0, 160),
        membersEn: String(src.membersEn || fb.membersEn).slice(0, 160),
        titleRu: String(src.titleRu || fb.titleRu).slice(0, 140),
        titleEn: String(src.titleEn || fb.titleEn).slice(0, 140),
        horizonRu: String(src.horizonRu || fb.horizonRu).slice(0, 460),
        horizonEn: String(src.horizonEn || fb.horizonEn).slice(0, 460)
      };
    });

    const teamRu = rawProfile.team && rawProfile.team.ru ? rawProfile.team.ru : fallbackPreset.team.ru;
    const teamEn = rawProfile.team && rawProfile.team.en ? rawProfile.team.en : fallbackPreset.team.en;

    return {
      id: fallbackPreset.id,
      labelRu: fallbackPreset.labelRu,
      labelEn: fallbackPreset.labelEn,
      ownerRu: String(rawProfile.ownerRu || fallbackPreset.ownerRu).slice(0, 90),
      ownerEn: String(rawProfile.ownerEn || fallbackPreset.ownerEn).slice(0, 90),
      workMode: rawProfile.workMode === 'career' ? 'career' : 'business',
      energy: ALLOWED_ENERGIES.includes(rawProfile.energy) ? rawProfile.energy : fallbackPreset.energy || 'steady',
      pain: ALLOWED_PAINS.includes(rawProfile.pain) ? rawProfile.pain : fallbackPreset.pain || 'overload',
      archivedWins: Math.max(0, Math.min(9999, Number(rawProfile.archivedWins) || 0)),
      bonusHours: Math.max(0, Math.min(500, Number(rawProfile.bonusHours) || 0)),
      team: {
        ru: {
          me: String(teamRu.me || fallbackPreset.team.ru.me).slice(0, 70),
          partner: String(teamRu.partner || fallbackPreset.team.ru.partner).slice(0, 70),
          kids: String(teamRu.kids || fallbackPreset.team.ru.kids).slice(0, 70),
          caregiver: String(teamRu.caregiver || fallbackPreset.team.ru.caregiver).slice(0, 70),
          ai: String(teamRu.ai || fallbackPreset.team.ru.ai).slice(0, 70)
        },
        en: {
          me: String(teamEn.me || fallbackPreset.team.en.me).slice(0, 70),
          partner: String(teamEn.partner || fallbackPreset.team.en.partner).slice(0, 70),
          kids: String(teamEn.kids || fallbackPreset.team.en.kids).slice(0, 70),
          caregiver: String(teamEn.caregiver || fallbackPreset.team.en.caregiver).slice(0, 70),
          ai: String(teamEn.ai || fallbackPreset.team.en.ai).slice(0, 70)
        }
      },
      strategyGoals,
      items
    };
  }

  function buildDefaultAppState() {
    const presets = buildProfilePresets();
    const profiles = {};
    for (const key of Object.keys(presets)) {
      profiles[key] = sanitizeProfileData(presets[key], presets[key]);
    }
    return {
      version: 5,
      lang: 'ru',
      palette: 'rose',
      activeProfileId: 'brics_zinaida',
      timelineView: 'grid',
      onboardingDone: false,
      subscription: { trialActive: false, plan: 'yearly', activatedAt: '' },
      diagAnswers: { q_ai: 4, q_strategy: 4, q_soul: 4, q_care: 4, q_income: 4 },
      profiles
    };
  }

  function validateImportedState(rawObj) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    const presets = buildProfilePresets();
    const base = buildDefaultAppState();

    if (rawObj.lang === 'en' || rawObj.lang === 'ru') base.lang = rawObj.lang;
    if (ALLOWED_PALETTES.includes(rawObj.palette)) base.palette = rawObj.palette;
    if (rawObj.timelineView === 'list' || rawObj.timelineView === 'grid') base.timelineView = rawObj.timelineView;
    if (rawObj.activeProfileId && presets[rawObj.activeProfileId]) base.activeProfileId = rawObj.activeProfileId;
    base.onboardingDone = Boolean(rawObj.onboardingDone);

    if (rawObj.subscription && typeof rawObj.subscription === 'object') {
      base.subscription = {
        trialActive: Boolean(rawObj.subscription.trialActive),
        plan: rawObj.subscription.plan === 'monthly' ? 'monthly' : 'yearly',
        activatedAt: String(rawObj.subscription.activatedAt || '').slice(0, 24)
      };
    }

    if (rawObj.diagAnswers && typeof rawObj.diagAnswers === 'object') {
      for (const qk of ['q_ai', 'q_strategy', 'q_soul', 'q_care', 'q_income']) {
        const v = Number(rawObj.diagAnswers[qk]);
        if (v >= 1 && v <= 4) base.diagAnswers[qk] = Math.round(v);
      }
    }

    if (rawObj.profiles && typeof rawObj.profiles === 'object') {
      for (const key of Object.keys(presets)) {
        if (rawObj.profiles[key]) base.profiles[key] = sanitizeProfileData(rawObj.profiles[key], presets[key]);
      }
      return base;
    }

    if (Array.isArray(rawObj.items)) {
      const targetId = base.activeProfileId;
      base.profiles[targetId] = sanitizeProfileData(rawObj, presets[targetId]);
      return base;
    }
    return null;
  }

  const ENGINE = {
    parseMinutes,
    formatMinutes,
    normalizeInterval,
    detectTimeOverlaps,
    computePillarTrafficLights,
    getItemSynergies,
    evaluateCanvasSpotlight,
    findFreeSlotForWork,
    resolveFirstOverlap,
    resolveAllOverlaps,
    computeReclaimedHours,
    computeHarmonyScore,
    parseChaosText,
    extractFirstName,
    buildDailyCoachResponse,
    applyQuickOnboarding,
    activateTrialSubscription,
    rolloverWeekItems,
    generateIcsContent,
    validateImportedState,
    buildDefaultAppState
  };

  if (typeof window !== 'undefined') window.LADY_ZI_ENGINE = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
  if (typeof document === 'undefined') return;

  /* 2. Browser UI Controller */

  const mk = (tag, cls, txt) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined && txt !== null) el.textContent = txt;
    return el;
  };
  const setTexts = (map) => {
    for (const [id, val] of Object.entries(map)) document.getElementById(id).textContent = val;
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = validateImportedState(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch (_) {}
    return buildDefaultAppState();
  }

  let state = loadState();
  let activeLens = 'all';
  let hoverTrace = null;
  let searchQuery = '';
  let statusFilter = 'all';
  let currentShareContext = { taskText: '', slotLabel: '', scenario: 'sos_husband' };
  let lastParsedBatch = null;
  let lastStatusBuilder = null;
  let lastCoachOverride = null;

  // Telegram Mini App safe adaptation
  const tgWebApp = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tgWebApp) {
    try {
      tgWebApp.ready();
      tgWebApp.expand();
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function activeProfile() {
    return state.profiles[state.activeProfileId] || state.profiles.brics_zinaida;
  }

  function getT() {
    return I18N[state.lang] || I18N.ru;
  }

  function getTeamLabels() {
    const prof = activeProfile();
    return (prof.team && prof.team[state.lang]) || getT().delegatesDefault;
  }

  function getPillarMeta(pillarKey) {
    const t = getT();
    const prof = activeProfile();
    const raw = t.pillars[pillarKey];
    if (!raw) return { kicker: pillarKey, name: pillarKey, desc: '', soul: false };
    return pillarKey.startsWith('work.') ? raw[prof.workMode] || raw.business : raw;
  }

  function formatSlotBadge(item) {
    const t = getT();
    const dShort = t.daysShort[item.day] || item.day;
    if (item.day === 'FLEX' || !item.start) return dShort;
    return item.end ? `${dShort} ${item.start}–${item.end}` : `${dShort} ${item.start}`;
  }

  function announceStatus(msgOrFn) {
    lastStatusBuilder = typeof msgOrFn === 'function' ? msgOrFn : () => String(msgOrFn || '');
    const el = document.getElementById('liveStatus');
    if (el) el.textContent = lastStatusBuilder(getT());
  }

  // Theme Override
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const sysDarkMql = window.matchMedia('(prefers-color-scheme: dark)');

  function applyStoredScheme(val) {
    metaColorScheme.content = val === 'light' || val === 'dark' ? val : 'light dark';
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    let stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch (_) {}
    const currentRendered = stored === 'light' || stored === 'dark' ? stored : sysDarkMql.matches ? 'dark' : 'light';
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    try {
      if (target === (sysDarkMql.matches ? 'dark' : 'light')) {
        localStorage.removeItem('color-scheme');
        applyStoredScheme(null);
      } else {
        localStorage.setItem('color-scheme', target);
        applyStoredScheme(target);
      }
    } catch (_) {
      applyStoredScheme(target);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') applyStoredScheme(e.newValue);
  });

  // Dialog Light-Dismiss Fallback (`modern-web-guidance`: `dialog`)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dlg) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
      let downOut = false;
      dlg.addEventListener('pointerdown', (e) => {
        downOut = isOutside(e, dlg);
      });
      dlg.addEventListener('pointerup', (e) => {
        if (downOut && isOutside(e, dlg)) dlg.close();
      });
    }
  }

  for (const dlg of document.querySelectorAll('dialog')) {
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
    });
  }

  // Spotlight DOM Painting
  function applySpotlightClasses() {
    const prof = activeProfile();
    const mainEl = document.getElementById('mainCanvas');
    const spot = evaluateCanvasSpotlight(prof.items, activeLens, hoverTrace);
    mainEl.classList.toggle('has-spotlight', spot.active);

    const litClass = spot.mode === 'conflict' ? 'is-lit-conflict' : spot.mode === 'synergy' ? 'is-lit-synergy' : 'is-lit';
    const paint = (selector, attr, set) => {
      for (const el of mainEl.querySelectorAll(selector)) {
        el.classList.remove('is-lit', 'is-lit-conflict', 'is-lit-synergy', 'is-dimmed');
        if (spot.active) el.classList.add(set.has(el.getAttribute(attr)) ? litClass : 'is-dimmed');
      }
    };

    paint('[data-goal-card]', 'data-goal-card', spot.litGoalIds);
    paint('[data-pillar-card]', 'data-pillar-card', spot.litPillarKeys);
    paint('[data-item-id]', 'data-item-id', spot.litItemIds);

    const t = getT();
    for (const btn of document.querySelectorAll('[data-lens]')) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lens') === activeLens));
    }

    const resetBtn = document.getElementById('lensResetBtn');
    const bannerEl = document.getElementById('activeLensBanner');
    if (activeLens !== 'all') {
      resetBtn.hidden = false;
      const pinnedSpot = evaluateCanvasSpotlight(prof.items, activeLens, null);
      bannerEl.hidden = false;
      bannerEl.textContent = t.activeLensBanner(t.lensLabels[activeLens] || activeLens, pinnedSpot.totalLitCount);
    } else {
      resetBtn.hidden = true;
      bannerEl.hidden = true;
      bannerEl.textContent = '';
    }
  }

  function setLens(nextLens) {
    activeLens = activeLens === nextLens && nextLens !== 'all' ? 'all' : nextLens;
    hoverTrace = null;
    applySpotlightClasses();
  }

  function attachHoverTrace(el, traceObj) {
    el.addEventListener('pointerenter', () => {
      hoverTrace = traceObj;
      applySpotlightClasses();
    });
    el.addEventListener('pointerleave', () => {
      hoverTrace = null;
      applySpotlightClasses();
    });
  }

  function calcContourPct(prefix) {
    const list = activeProfile().items.filter((i) => i.pillar.startsWith(prefix));
    return list.length === 0 ? 0 : Math.round((list.filter((i) => i.done).length / list.length) * 100);
  }

  /* Section 0: 60-Second Daily Ritual */
  function renderDailyRitualSection() {
    const t = getT();
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
    const firstName = extractFirstName(ownerName);
    const energy = ALLOWED_ENERGIES.includes(prof.energy) ? prof.energy : 'steady';

    setTexts({
      ritualKicker: t.ritualKicker,
      ritualTitle: t.ritualGreeting(firstName),
      ritualSub: t.ritualSub,
      energyLegend: t.energyLegend,
      energyBtnLow: t.energyLow,
      energyBtnSteady: t.energySteady,
      energyBtnHigh: t.energyHigh,
      ritualTriggersLabel: t.ritualTriggersLabel,
      writeToggleLabel: t.writeToggleLabel,
      ritualInputLabel: t.ritualInputLabel,
      ritualVoiceLabel: t.ritualVoiceBtn,
      ritualVoiceHint: t.ritualVoiceHint,
      ritualSubmitLabel: t.ritualSubmitBtn
    });

    for (const [eVal, btnId] of [['low', 'energyBtnLow'], ['steady', 'energyBtnSteady'], ['high', 'energyBtnHigh']]) {
      document.getElementById(btnId).setAttribute('aria-pressed', String(energy === eVal));
    }

    const trigWrap = document.getElementById('ritualTriggersWrap');
    trigWrap.replaceChildren();
    for (const trig of t.ritualTriggers) {
      const chip = mk('button', 'btn btn-compact btn-subtle ritual-trigger-chip', trig.label);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        const inp = document.getElementById('ritualInput');
        inp.value = trig.text;
        handleRitualDumpSubmit(trig.text);
      });
      trigWrap.appendChild(chip);
    }

    document.getElementById('ritualInput').placeholder = t.ritualPlaceholder;

    const coach =
      lastCoachOverride && lastCoachOverride.lang === state.lang
        ? lastCoachOverride.data
        : buildDailyCoachResponse('', energy, state.lang, firstName, prof.items);

    const badgeTxt =
      energy === 'low' ? t.ritualCoachBadgeLow : energy === 'high' ? t.ritualCoachBadgeHigh : t.ritualCoachBadgeSteady;
    document.getElementById('ritualCoachCard').setAttribute('data-energy-state', energy);
    setTexts({
      ritualCoachBadge: badgeTxt,
      ritualCoachEmpathy: coach.empathy,
      ritualFocusSelfTitle: t.ritualFocusTitles.self,
      ritualFocusSelfText: coach.focus.self,
      ritualFocusFamilyTitle: t.ritualFocusTitles.family,
      ritualFocusFamilyText: coach.focus.family,
      ritualFocusWorkTitle: t.ritualFocusTitles.work,
      ritualFocusWorkText: coach.focus.work,
      ritualSosBtn: t.ritualSosBtn,
      ritualPersonalizeBtn: t.ritualPersonalizeBtn,
      viralBarTitle: t.viralBarTitle
    });

    const viralWrap = document.getElementById('viralCardsContainer');
    viralWrap.replaceChildren();
    for (const vc of t.viralCards) {
      const btn = mk('button', 'viral-card-btn');
      btn.type = 'button';
      btn.setAttribute('data-viral-id', vc.id);
      const bdg = mk('span', 'viral-card-badge', vc.badge);
      const ttl = mk('strong', 'viral-card-title', vc.title);
      btn.append(bdg, ttl);
      btn.addEventListener('click', () => {
        openShareModal({ ru: vc.task, en: vc.task, day: 'FLEX', start: '', end: '', delegate: 'partner' }, vc.scenario);
      });
      viralWrap.appendChild(btn);
    }
  }

  function renderHeaderAndRadar() {
    const t = getT();
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
    const isPlus = Boolean(state.subscription && state.subscription.trialActive);

    const curPal = ALLOWED_PALETTES.includes(state.palette) ? state.palette : 'rose';
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.palette = curPal;
    setTexts({
      headerBadge: t.headerBadge,
      headerSubtitle: t.headerSubtitle,
      menuBtnLabel: t.menuBtnLabel,
      onbHeaderBtnLabel: t.onbHeaderBtn,
      paywallBtnLabel: isPlus ? t.paywallBtnActive : t.paywallBtnFree,
      footerPlusBtn: isPlus ? t.paywallBtnActive : t.mobNavPlusFree,
      profileBtnLabel: `${t.profileBtnPrefix} ${ownerName}`,
      addBtnLabel: t.addBtnLabel,
      advisorBtnLabel: t.advisorBtnLabel,
      bricsBtnLabel: t.bricsBtnLabel,
      brandbookBtnLabel: t.brandbookBtnLabel,
      paletteBtnLabel: t.palettes[curPal],
      langBtn: t.langSwitchTo,
      themeDarkLabel: t.themeSwitchDark,
      themeLightLabel: t.themeSwitchLight,
      jumpRitualLink: t.jumpRitual,
      jumpRadarLink: t.jumpRadar,
      jumpStrategyLink: t.jumpStrategy,
      jumpWeekLink: t.jumpWeek,
      jumpContoursLink: t.jumpContours,
      jumpGrantsLink: t.jumpGrants,
      jumpIndexLink: t.jumpIndex,
      mobNavRitualLbl: t.mobNavRitual,
      mobNavWeekLbl: t.mobNavWeek,
      mobNavContoursLbl: t.mobNavContours,
      mobNavPlusLbl: isPlus ? t.mobNavPlusActive : t.mobNavPlusFree,
      drawerStrategySummary: t.drawerStrategySummary,
      drawerStrategyHint: t.drawerStrategyHint,
      drawerBricsSummary: t.drawerBricsSummary,
      drawerBricsHint: t.drawerBricsHint,
      radarTitle: t.radarTitle,
      radarSub: t.radarSub,
      lensResetBtn: t.lensResetBtn
    });
    document.getElementById('openPaywallBtn').classList.toggle('is-plus-active', isPlus);
    document.getElementById('canvasJumpNav').setAttribute('aria-label', t.jumpNavLabel);
    document.getElementById('mobileBottomNav').setAttribute('aria-label', t.mobNavAria);

    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
    const { redCount, yellowCount, greenCount } = computePillarTrafficLights(prof.items, conflictIds);
    const synergyCount = prof.items.filter((i) => getItemSynergies(i).length > 0).length;
    const sPct = calcContourPct('self.');
    const fPct = calcContourPct('family.');
    const wPct = calcContourPct('work.');
    const reclaimed = computeReclaimedHours(prof.items, prof.bonusHours);

    const sigConfBtn = document.getElementById('sigBtnConflicts');
    sigConfBtn.classList.toggle('has-clashes', conflicts.length > 0);
    sigConfBtn.classList.toggle('is-clear', conflicts.length === 0);
    document.getElementById('sigConflictsTitle').textContent = t.sigConflictsTitle;
    document.getElementById('sigConflictsBadge').textContent = conflicts.length > 0 ? String(conflicts.length) : '✓';
    document.getElementById('sigConflictsVal').textContent = conflicts.length > 0 ? t.sigConflictsActive(conflicts.length) : t.sigConflictsClear;
    document.getElementById('sigConflictsHint').textContent = conflicts.length > 0 ? t.sigConflictsHintActive : t.sigConflictsHintClear;

    document.getElementById('sigBtnBlindspots').classList.toggle('has-red', redCount > 0 || yellowCount > 0);
    document.getElementById('sigBlindspotsTitle').textContent = t.sigBlindspotsTitle;
    document.getElementById('sigBlindspotsVal').textContent = t.sigBlindspotsStat(redCount, yellowCount, greenCount);
    document.getElementById('sigBlindspotsHint').textContent = t.sigBlindspotsHint;

    document.getElementById('sigSynergyTitle').textContent = t.sigSynergyTitle;
    document.getElementById('sigSynergyVal').textContent = t.sigSynergyStat(synergyCount);
    document.getElementById('sigSynergyHint').textContent = t.sigSynergyHint;

    document.getElementById('sigBalanceTitle').textContent = t.sigBalanceTitle;
    document.getElementById('sigBalanceVal').textContent = t.sigBalanceStat(sPct, fPct, wPct);
    document.getElementById('sigBalanceHint').textContent = t.sigBalanceHint(reclaimed);

    setTexts({
      lensGroupGoalsLabel: t.lensGroupGoals,
      lensGroupActorsLabel: t.lensGroupActors,
      lensGoalSoul: t.lensLabels['goal:soul'],
      lensGoalMind: t.lensLabels['goal:mind'],
      lensGoalBody: t.lensLabels['goal:body'],
      lensGoalPath: t.lensLabels['goal:path'],
      lensActorMe: t.lensLabels['actor:me'],
      lensActorPartner: t.lensLabels['actor:partner'],
      lensActorKids: t.lensLabels['actor:kids'],
      lensActorCare: t.lensLabels['actor:caregiver'],
      lensActorAi: t.lensLabels['actor:ai'],
      searchLabel: t.searchLabel,
      fltAllLbl: t.filterAll,
      fltActiveLbl: t.filterActive,
      fltDoneLbl: t.filterDone,
      fltRitualsLbl: t.filterRituals,
      printTitle: `Lady Zi — ${ownerName}`,
      printSubtitle: `${t.sigBalanceStat(sPct, fPct, wPct)} · ${t.sigBalanceHint(reclaimed)}`,
      footerFormula: t.footerFormula
    });
    document.getElementById('searchInput').placeholder = t.searchPlaceholder;
  }

  function renderCapturePanel() {
    const t = getT();
    setTexts({
      captureHeading: t.captureHeading,
      captureSub: t.captureSub,
      chaosLabel: t.chaosLabel,
      voiceBtnText: t.voiceBtnText,
      parseSubmitText: t.parseSubmitText,
      toggleAiKeyBtn: t.aiKeyToggleBtn,
      aiKeyLabel: t.aiKeyLabel
    });
    document.getElementById('chaosTextarea').placeholder = t.chaosPlaceholder;
    document.getElementById('geminiApiKeyInput').placeholder = t.aiKeyPlaceholder;

    const presetWrap = document.getElementById('presetBtnsContainer');
    presetWrap.replaceChildren();
    t.presets.forEach((pr, idx) => {
      const b = mk('button', 'btn btn-compact btn-subtle', pr.label);
      b.type = 'button';
      b.setAttribute('data-preset', String(idx));
      b.addEventListener('click', () => {
        const ta = document.getElementById('chaosTextarea');
        ta.value = pr.text;
        ta.focus();
      });
      presetWrap.appendChild(b);
    });

    if (lastStatusBuilder) document.getElementById('liveStatus').textContent = lastStatusBuilder(t);

    const previewEl = document.getElementById('parsedPreview');
    if (lastParsedBatch && lastParsedBatch.length > 0) {
      const { conflictIds } = detectTimeOverlaps(activeProfile().items);
      const team = getTeamLabels();
      previewEl.hidden = false;
      previewEl.replaceChildren();
      for (const item of lastParsedBatch) {
        const isClash = conflictIds.has(item.id);
        const chip = mk('div', `parsed-chip${isClash ? ' is-conflict' : ''}`);
        chip.append(
          mk('strong', '', `${getPillarMeta(item.pillar).kicker}${isClash ? ` · ${t.conflictBadge}` : ''}`),
          mk('span', '', state.lang === 'en' ? item.en : item.ru),
          mk('span', 'parsed-chip-meta', `${formatSlotBadge(item)} · ${team[item.delegate] || item.delegate}`)
        );
        previewEl.appendChild(chip);
      }
    } else {
      previewEl.hidden = true;
      previewEl.replaceChildren();
    }
  }

  function renderStrategySection() {
    const t = getT();
    const prof = activeProfile();
    const { conflictIds } = detectTimeOverlaps(prof.items);

    document.getElementById('pStratTitle').textContent = t.pStratTitle;
    document.getElementById('pStratSub').textContent = t.pStratSub;
    document.getElementById('pStratPill').textContent = t.pStratPill;

    const grid = document.getElementById('strategyGrid');
    grid.replaceChildren();

    for (const g of prof.strategyGoals) {
      const linked = prof.items.filter((it) => it.goal === g.id);
      const doneCnt = linked.filter((it) => it.done).length;
      const hasClash = linked.some((it) => !it.done && conflictIds.has(it.id));

      const card = mk('article', `strategy-card${g.soul ? ' is-soul' : ''}${hasClash ? ' has-conflict' : ''}`);
      card.setAttribute('data-goal-card', g.id);
      attachHoverTrace(card, { type: 'goal', goalId: g.id });

      const topBlock = mk('div');
      const topLine = mk('div', 'strategy-top-line');
      const kickerTxt = state.lang === 'en' ? g.kickerEn : g.kickerRu;
      const badge = hasClash
        ? mk('span', 'traffic-pill tp-conflict', t.conflictBadge)
        : linked.length === 0
          ? mk('span', 'traffic-pill tp-red', t.statusTraffic.red)
          : mk('span', 'traffic-pill tp-green', t.statusTraffic.green);
      topLine.append(mk('span', 'strategy-kicker', kickerTxt), badge);

      topBlock.append(
        topLine,
        mk('div', 'strategy-members-badge', state.lang === 'en' ? g.membersEn : g.membersRu),
        mk('h3', 'strategy-title', state.lang === 'en' ? g.titleEn : g.titleRu),
        mk('p', 'strategy-horizon', state.lang === 'en' ? g.horizonEn : g.horizonRu)
      );

      const footer = mk('div', 'strategy-footer');
      const btnRow = mk('div', 'strategy-btn-row');
      const lensKey = `goal:${g.id}`;
      const hlBtn = mk('button', 'btn btn-compact btn-subtle', t.highlightGoalBtn);
      hlBtn.type = 'button';
      hlBtn.setAttribute('data-lens', lensKey);
      hlBtn.setAttribute('aria-pressed', String(activeLens === lensKey));
      hlBtn.setAttribute('aria-label', `${t.highlightGoalBtn}: ${kickerTxt}`);
      hlBtn.addEventListener('click', () => setLens(lensKey));

      const editBtn = mk('button', 'btn btn-compact btn-subtle', t.editGoalBtn);
      editBtn.type = 'button';
      editBtn.setAttribute('aria-label', `${t.editGoalBtn}: ${kickerTxt}`);
      editBtn.addEventListener('click', () => openStrategyDialog(g.id));

      btnRow.append(hlBtn, editBtn);
      footer.append(mk('span', '', t.linkedStepsCount(doneCnt, linked.length)), btnRow);
      card.append(topBlock, footer);
      grid.appendChild(card);
    }
  }

  function renderWeekSection() {
    const t = getT();
    const prof = activeProfile();
    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);

    setTexts({
      timelineTitle: t.timelineTitle,
      timelineSub: t.timelineSub,
      viewGridBtn: t.viewGridBtn,
      viewListBtn: t.viewListBtn,
      simulateConflictBtn: t.simulateBtn,
      rolloverWeekBtn: t.rolloverWeekBtn,
      icsExportBtn: t.icsExportBtn,
      printPlanBtn: t.printPlanBtn,
      resolveConflictBtn: t.resolveBtn
    });
    document.getElementById('viewGridBtn').setAttribute('aria-pressed', String(state.timelineView === 'grid'));
    document.getElementById('viewListBtn').setAttribute('aria-pressed', String(state.timelineView === 'list'));

    const alertBox = document.getElementById('conflictAlertBox');
    const alertList = document.getElementById('conflictAlertText');
    alertBox.hidden = conflicts.length === 0;
    alertList.replaceChildren();
    for (const c of conflicts) {
      alertList.appendChild(
        mk('div', '', t.conflictAlertMsg(t.days[c.day] || c.day, c.interval, c.items.map((it) => (state.lang === 'en' ? it.en : it.ru))))
      );
    }

    const weekGrid = document.getElementById('weekGridContainer');
    const listEl = document.getElementById('timelineList');
    weekGrid.hidden = state.timelineView !== 'grid';
    listEl.hidden = state.timelineView !== 'list';

    weekGrid.replaceChildren();
    for (const dayKey of WEEKDAYS_ONLY) {
      const dayItems = prof.items
        .filter((it) => it.day === dayKey)
        .sort((a, b) => (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999));

      const dayHasClash = dayItems.some((it) => !it.done && conflictIds.has(it.id));
      const col = mk('div', `day-col${dayHasClash ? ' day-has-conflict' : ''}`);
      const hdr = mk('div', 'day-col-header');
      hdr.append(mk('span', '', t.daysShort[dayKey]), mk('span', 'day-count-dot', dayHasClash ? '!' : String(dayItems.length)));
      col.appendChild(hdr);

      if (dayItems.length === 0) {
        col.appendChild(mk('span', 'day-col-empty', t.emptyDaySlot));
      } else {
        for (const it of dayItems) {
          const contourKey = it.pillar.split('.')[0];
          const isClash = !it.done && conflictIds.has(it.id);
          const chip = mk('button', `week-slot-chip contour-${contourKey}${isClash ? ' is-conflict' : ''}${it.done ? ' is-done' : ''}`);
          chip.type = 'button';
          chip.setAttribute('data-item-id', it.id);
          attachHoverTrace(chip, { type: 'item', item: it });
          chip.addEventListener('click', () => openItemDialog(it.pillar, it));

          const top = mk('span', 'slot-chip-top');
          top.append(
            mk('span', '', it.start ? `${it.start}–${it.end}` : t.daysShort.FLEX),
            mk('span', '', t.contourShort[contourKey])
          );
          chip.append(top, mk('span', 'slot-chip-title', state.lang === 'en' ? it.en : it.ru));
          col.appendChild(chip);
        }
      }
      weekGrid.appendChild(col);
    }

    listEl.replaceChildren();
    const dayRank = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6, SUN: 7, FLEX: 8 };
    const sortedAll = [...prof.items].sort(
      (a, b) => (dayRank[a.day] || 9) - (dayRank[b.day] || 9) || (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999)
    );
    for (const it of sortedAll) {
      const isClash = !it.done && conflictIds.has(it.id);
      const li = mk('li', `timeline-row${isClash ? ' is-conflict' : ''}`);
      li.setAttribute('data-item-id', it.id);
      attachHoverTrace(li, { type: 'item', item: it });
      li.append(
        mk('span', '', `${formatSlotBadge(it)} · [${t.contourShort[it.pillar.split('.')[0]]}] ${state.lang === 'en' ? it.en : it.ru}`),
        mk('span', '', `${isClash ? t.conflictBadge + ' · ' : ''}${getItemSynergies(it).length > 0 ? '✦ · ' : ''}${t.goalShort[it.goal] || ''}`)
      );
      listEl.appendChild(li);
    }
  }

  function matchesSearchAndStatus(item) {
    if (statusFilter === 'active' && item.done) return false;
    if (statusFilter === 'done' && !item.done) return false;
    if (statusFilter === 'rituals' && !item.recurring) return false;
    if (searchQuery) {
      const hay = `${item.ru} ${item.en} ${item.noteRu || ''} ${item.noteEn || ''}`.toLowerCase();
      if (!hay.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  }

  function renderPillarStack(containerId, pillarKeys) {
    const t = getT();
    const prof = activeProfile();
    const team = getTeamLabels();
    const { conflictIds } = detectTimeOverlaps(prof.items);
    const { statusByPillar } = computePillarTrafficLights(prof.items, conflictIds);
    const container = document.getElementById(containerId);
    container.replaceChildren();

    for (const pk of pillarKeys) {
      const meta = getPillarMeta(pk);
      const traffic = statusByPillar[pk];
      const allPillarItems = prof.items.filter((it) => it.pillar === pk);
      const visibleItems = allPillarItems.filter(matchesSearchAndStatus);

      const trafficCls =
        traffic === 'red'
          ? ' pillar-traffic-red'
          : traffic === 'conflict'
            ? ' pillar-traffic-conflict'
            : traffic === 'yellow' || traffic === 'overload'
              ? ' pillar-traffic-yellow'
              : '';
      const card = mk('article', `pillar-card${trafficCls}`);
      card.setAttribute('data-pillar-card', pk);
      attachHoverTrace(card, { type: 'pillar', pillarKey: pk });

      const top = mk('div', 'pillar-top');
      const headLeft = mk('div');
      const kickerRow = mk('div', 'pillar-kicker-row');
      const tpClass = traffic === 'red' ? 'tp-red' : traffic === 'conflict' ? 'tp-conflict' : traffic === 'green' ? 'tp-green' : 'tp-yellow';
      kickerRow.append(mk('span', 'pillar-kicker', meta.kicker), mk('span', `traffic-pill ${tpClass}`, t.statusTraffic[traffic] || t.statusTraffic.green));
      headLeft.append(kickerRow, mk('h4', 'pillar-name', meta.name), mk('p', 'pillar-desc', meta.desc));

      const addBtn = mk('button', 'btn btn-compact btn-subtle', t.quickAddCardBtn);
      addBtn.type = 'button';
      addBtn.setAttribute('aria-label', `${t.quickAddCardBtn}: ${meta.name}`);
      addBtn.addEventListener('click', () => openItemDialog(pk, null));
      top.append(headLeft, addBtn);
      card.appendChild(top);

      if (allPillarItems.length === 0) {
        const ctaBox = mk('div', 'blindspot-cta-box');
        const bookBtn = mk('button', 'btn btn-compact btn-primary', t.fillBlindspotBtn);
        bookBtn.type = 'button';
        bookBtn.setAttribute('aria-label', `${t.fillBlindspotBtn}: ${meta.name}`);
        bookBtn.addEventListener('click', () => openItemDialog(pk, null));
        ctaBox.append(mk('span', 'pillar-desc', t.statusTraffic.red), bookBtn);
        card.appendChild(ctaBox);
      }

      if (visibleItems.length > 0) {
        const ul = mk('ul', 'task-list');
        ul.setAttribute('role', 'list');

        for (const item of visibleItems) {
          const isClash = !item.done && conflictIds.has(item.id);
          const syns = getItemSynergies(item);
          const titleTxt = state.lang === 'en' ? item.en : item.ru;
          const noteTxt = state.lang === 'en' ? item.noteEn || item.noteRu : item.noteRu || item.noteEn;

          const li = mk('li', `task-item${item.done ? ' is-done' : ''}${isClash ? ' is-conflict' : ''}${syns.length > 0 ? ' has-synergy' : ''}`);
          li.setAttribute('data-item-id', item.id);
          attachHoverTrace(li, { type: 'item', item });

          const checkWrap = mk('div', 'task-check-wrap');
          const cbId = `chk_${item.id}`;
          const cb = mk('input');
          cb.type = 'checkbox';
          cb.id = cbId;
          cb.checked = Boolean(item.done);
          cb.addEventListener('change', () => {
            item.done = cb.checked;
            saveState();
            renderAll();
          });

          const textWrap = mk('div', 'task-text-wrap');
          const lbl = mk('label', 'task-label', titleTxt);
          lbl.htmlFor = cbId;
          textWrap.appendChild(lbl);
          if (noteTxt) textWrap.appendChild(mk('p', 'task-note-text', noteTxt));

          const metaRow = mk('div', 'task-meta');
          metaRow.appendChild(mk('span', 'delegate-badge', `${formatSlotBadge(item)} · ${team[item.delegate] || item.delegate}`));

          if (isClash) {
            const resBtn = mk('button', 'inline-resolve-btn', t.resolveInlineBtn);
            resBtn.type = 'button';
            resBtn.addEventListener('click', () => handleResolveClashes());
            metaRow.appendChild(resBtn);
          } else if (item.recurring) {
            metaRow.appendChild(mk('span', 'ritual-pill', t.ritualBadge));
          }

          textWrap.appendChild(metaRow);
          checkWrap.append(cb, textWrap);

          const actions = mk('div', 'task-actions');
          const makeActionBtn = (glyph, labelTxt, handler) => {
            const b = mk('button', 'icon-btn');
            b.type = 'button';
            const sp = mk('span', '', glyph);
            sp.setAttribute('aria-hidden', 'true');
            b.appendChild(sp);
            b.setAttribute('aria-label', `${labelTxt}: ${titleTxt}`);
            b.addEventListener('click', handler);
            return b;
          };

          actions.append(
            makeActionBtn('✎', t.editActionLabel, () => openItemDialog(item.pillar, item)),
            makeActionBtn('↗', t.shareActionLabel, () => openShareModal(item)),
            makeActionBtn('✕', t.deleteActionLabel, () => {
              prof.items = prof.items.filter((x) => x.id !== item.id);
              saveState();
              renderAll();
            })
          );

          li.append(checkWrap, actions);
          ul.appendChild(li);
        }
        card.appendChild(ul);
      }
      container.appendChild(card);
    }
  }

  function renderContoursAndGrants() {
    const t = getT();
    const prof = activeProfile();

    document.getElementById('contoursCanvasTitle').textContent = t.contoursCanvasTitle;
    document.getElementById('contoursCanvasSub').textContent = t.contoursCanvasSub;
    document.getElementById('pSelfTitle').textContent = t.pSelfTitle;
    document.getElementById('pSelfSub').textContent = t.pSelfSub;
    document.getElementById('colSelfPctBadge').textContent = `${calcContourPct('self.')}%`;
    renderPillarStack('gridSelf', ['self.body', 'self.mind', 'self.soul', 'self.path']);

    document.getElementById('pFamilyTitle').textContent = t.pFamilyTitle;
    document.getElementById('pFamilySub').textContent = t.pFamilySub;
    document.getElementById('colFamilyPctBadge').textContent = `${calcContourPct('family.')}%`;
    document.getElementById('familyQuickTemplatesTitle').textContent = t.familyQuickTemplatesTitle;

    const quickWrap = document.getElementById('familyQuickBtnsWrap');
    quickWrap.replaceChildren();
    for (const tpl of t.familyQuickBtns) {
      const b = mk('button', 'btn btn-compact btn-subtle', tpl.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        prof.items.unshift({
          id: `rit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          pillar: tpl.pillar,
          synergyPillars: Array.isArray(tpl.synergyPillars) ? tpl.synergyPillars : [],
          day: tpl.day,
          start: tpl.start,
          end: tpl.end,
          goal: tpl.pillar === 'family.kids' ? 'mind' : tpl.pillar === 'family.parents' ? 'body' : 'path',
          recurring: true,
          protected: true,
          ru: tpl.title,
          en: tpl.title,
          noteRu: '',
          noteEn: '',
          delegate: tpl.delegate,
          done: false
        });
        saveState();
        renderAll();
      });
      quickWrap.appendChild(b);
    }
    renderPillarStack('gridFamily', ['family.council', 'family.traditions', 'family.kids', 'family.parents']);

    document.getElementById('pWorkTitle').textContent = prof.workMode === 'business' ? t.pWorkTitleBusiness : t.pWorkTitleCareer;
    document.getElementById('pWorkSub').textContent = t.pWorkSub;
    document.getElementById('modeLabelBusiness').textContent = t.modeLabelBusiness;
    document.getElementById('modeLabelCareer').textContent = t.modeLabelCareer;
    document.getElementById('modeRadioBusiness').checked = prof.workMode === 'business';
    document.getElementById('modeRadioCareer').checked = prof.workMode === 'career';
    document.getElementById('colWorkPctBadge').textContent = `${calcContourPct('work.')}%`;
    renderPillarStack('gridWork', ['work.income', 'work.team', 'work.projects', 'work.impact']);

    document.getElementById('radarSectionTitle').textContent = t.radarSectionTitle;
    document.getElementById('radarSectionSub').textContent = t.radarSectionSub;
    const oppGrid = document.getElementById('opportunityGrid');
    oppGrid.replaceChildren();

    for (const opp of buildOpportunities()) {
      const card = mk('article', 'opp-card');
      const top = mk('div');
      const oppTitleTxt = state.lang === 'en' ? opp.enTitle : opp.ruTitle;
      top.append(
        mk('div', 'opp-deadline', opp.deadline),
        mk('h3', 'opp-title', oppTitleTxt),
        mk('p', 'opp-desc', state.lang === 'en' ? opp.enDesc : opp.ruDesc)
      );

      const addOppBtn = mk('button', 'btn btn-compact btn-subtle', `+ ${t.radarToPlanBtn}`);
      addOppBtn.type = 'button';
      addOppBtn.setAttribute('aria-label', `${t.radarToPlanBtn}: ${oppTitleTxt}`);
      addOppBtn.addEventListener('click', () => {
        const free = findFreeSlotForWork(prof.items, new Set(), 60);
        prof.items.unshift({
          id: `opp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          pillar: opp.pillar,
          synergyPillars: ['family.council'],
          day: free.day,
          start: free.start,
          end: free.end,
          goal: opp.goal,
          recurring: false,
          protected: false,
          ru: opp.ruTitle,
          en: opp.enTitle,
          noteRu: opp.ruDesc,
          noteEn: opp.enDesc,
          delegate: 'ai',
          done: false
        });
        saveState();
        renderAll();
      });
      card.append(top, addOppBtn);
      oppGrid.appendChild(card);
    }
  }

  function renderRadarSvg(scores, axesLabels) {
    const svg = document.getElementById('radarSvg');
    svg.replaceChildren();
    const titleEl = document.createElementNS(SVG_NS, 'title');
    titleEl.id = 'radarChartTitle';
    titleEl.textContent = state.lang === 'en' ? '5-Axis BRICS Women’s Harmony Radar' : 'Пятилучевая диаграмма Индекса женщины-лидера БРИКС';
    svg.appendChild(titleEl);

    const cx = 150;
    const cy = 142;
    const maxR = 88;
    const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / 5;

    for (const ring of [0.25, 0.5, 0.75, 1]) {
      const poly = document.createElementNS(SVG_NS, 'polygon');
      const pts = [0, 1, 2, 3, 4].map((i) => `${(cx + Math.cos(angleAt(i)) * maxR * ring).toFixed(1)},${(cy + Math.sin(angleAt(i)) * maxR * ring).toFixed(1)}`);
      poly.setAttribute('points', pts.join(' '));
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', 'currentColor');
      poly.setAttribute('stroke-opacity', '0.18');
      svg.appendChild(poly);
    }

    for (let i = 0; i < 5; i += 1) {
      const a = angleAt(i);
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', String(cx));
      line.setAttribute('y1', String(cy));
      line.setAttribute('x2', (cx + Math.cos(a) * maxR).toFixed(1));
      line.setAttribute('y2', (cy + Math.sin(a) * maxR).toFixed(1));
      line.setAttribute('stroke', 'currentColor');
      line.setAttribute('stroke-opacity', '0.2');
      svg.appendChild(line);

      const lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('x', (cx + Math.cos(a) * (maxR + 24)).toFixed(1));
      lbl.setAttribute('y', (cy + Math.sin(a) * (maxR + 18)).toFixed(1));
      lbl.setAttribute('text-anchor', 'middle');
      lbl.setAttribute('dominant-baseline', 'middle');
      lbl.setAttribute('fill', 'currentColor');
      lbl.setAttribute('font-size', '9.5');
      lbl.setAttribute('font-weight', '700');
      lbl.textContent = axesLabels[i] || '';
      svg.appendChild(lbl);
    }

    const dataPts = scores.map((val, i) => {
      const ratio = Math.max(0.2, Math.min(1, val / 4));
      const a = angleAt(i);
      return `${(cx + Math.cos(a) * maxR * ratio).toFixed(1)},${(cy + Math.sin(a) * maxR * ratio).toFixed(1)}`;
    });

    const dataPoly = document.createElementNS(SVG_NS, 'polygon');
    dataPoly.setAttribute('points', dataPts.join(' '));
    dataPoly.setAttribute('class', 'radar-data-poly');
    svg.appendChild(dataPoly);
  }

  function renderIndexAndAdvisor() {
    const t = getT();
    const prof = activeProfile();
    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
    const { statusByPillar } = computePillarTrafficLights(prof.items, conflictIds);

    setTexts({
      pIndexTitle: t.pIndexTitle,
      pIndexSub: t.pIndexSub,
      advisorBoxTitle: t.advisorBoxTitle,
      harmonyScoreLabel: t.harmonyScoreLabel,
      reclaimedHoursLabel: t.reclaimedHoursLabel,
      archivedWinsLabel: t.archivedWinsLabel,
      harmonyScoreVal: `${computeHarmonyScore(prof.items, conflicts.length)} / 100`,
      reclaimedHoursVal: `+${computeReclaimedHours(prof.items, prof.bonusHours).toFixed(1)} ${state.lang === 'en' ? 'hrs' : 'ч'}`,
      archivedWinsVal: String(prof.archivedWins || 0)
    });

    const tipsUl = document.getElementById('advisorTipsList');
    tipsUl.replaceChildren();
    const addTip = (badgeTxt, bodyTxt, btnLabel, onClick) => {
      const li = mk('li', 'advisor-tip-card');
      const act = mk('button', 'btn btn-compact btn-subtle', btnLabel);
      act.type = 'button';
      act.addEventListener('click', onClick);
      li.append(mk('span', 'advisor-tip-badge', badgeTxt), mk('p', 'pillar-desc', bodyTxt), act);
      tipsUl.appendChild(li);
    };

    if (conflicts.length > 0) {
      addTip(t.advisorTips.conflict.badge, t.advisorTips.conflict.text, t.advisorTips.conflict.actionLabel, () => handleResolveClashes());
    }
    const firstRed = PILLAR_KEYS.find((pk) => statusByPillar[pk] === 'red');
    if (firstRed) {
      addTip(t.advisorTips.blindspot.badge, t.advisorTips.blindspot.text(getPillarMeta(firstRed).name), t.advisorTips.blindspot.actionLabel, () => openItemDialog(firstRed, null));
    }
    const soloWork = prof.items.filter((i) => !i.done && i.pillar.startsWith('work.') && i.delegate === 'me');
    if (soloWork.length >= 1) {
      addTip(t.advisorTips.overloadedMeWork.badge, t.advisorTips.overloadedMeWork.text, t.advisorTips.overloadedMeWork.actionLabel, () => {
        soloWork[0].delegate = 'ai';
        saveState();
        renderAll();
      });
    }
    const synergyItems = prof.items.filter((i) => getItemSynergies(i).length > 0);
    if (synergyItems.length > 0) {
      addTip(t.advisorTips.synergyHighlight.badge, t.advisorTips.synergyHighlight.text(synergyItems.length), t.advisorTips.synergyHighlight.actionLabel, () => {
        activeLens = 'synergies';
        applySpotlightClasses();
        document.getElementById('contoursSection').scrollIntoView({ behavior: 'smooth' });
      });
    }
    if (conflicts.length === 0 && !firstRed) {
      addTip(t.advisorTips.strongHarmony.badge, t.advisorTips.strongHarmony.text, t.advisorTips.strongHarmony.actionLabel, () => downloadIcsCalendar());
    }

    document.getElementById('diagBoxTitle').textContent = t.diagBoxTitle;
    document.getElementById('diagBoxSub').textContent = t.diagBoxSub;
    document.getElementById('diagApplyTipBtn').textContent = t.diagApplyTipBtn;
    document.getElementById('diagShareBtn').textContent = t.diagShareBtn;

    const rawVals = ['q_ai', 'q_strategy', 'q_soul', 'q_care', 'q_income'].map((qk) => state.diagAnswers[qk] || 4);
    const totalScore = Math.round((rawVals.reduce((a, b) => a + b, 0) / 20) * 100);
    const tier = t.diagnostic.tiers.find((tr) => totalScore >= tr.min && totalScore <= tr.max) || t.diagnostic.tiers[t.diagnostic.tiers.length - 1];

    document.getElementById('indexTotalVal').textContent = `${totalScore} / 100`;
    document.getElementById('diagLevelBadge').textContent = tier.title;
    document.getElementById('diagSummaryText').textContent = tier.summary;
    renderRadarSvg(rawVals, t.diagnostic.axes);

    const quizContainer = document.getElementById('quizContainer');
    quizContainer.replaceChildren();
    for (const q of t.diagnostic.questions) {
      const fs = mk('fieldset', 'diag-fieldset');
      fs.appendChild(mk('legend', 'diag-legend', q.legend));
      const optsWrap = mk('div', 'diag-options-list');
      for (const opt of q.options) {
        const row = mk('div', 'diag-opt-row');
        const rId = `${q.id}_${opt.val}`;
        const inp = mk('input');
        inp.type = 'radio';
        inp.name = q.id;
        inp.id = rId;
        inp.value = String(opt.val);
        inp.checked = (state.diagAnswers[q.id] || 4) === opt.val;
        inp.addEventListener('change', () => {
          state.diagAnswers[q.id] = opt.val;
          saveState();
          renderIndexAndAdvisor();
        });
        const lbl = mk('label', '', opt.label);
        lbl.htmlFor = rId;
        row.append(inp, lbl);
        optsWrap.appendChild(row);
      }
      fs.appendChild(optsWrap);
      quizContainer.appendChild(fs);
    }

    document.getElementById('diagApplyTipBtn').onclick = () => {
      const free = findFreeSlotForWork(prof.items, new Set(), 60);
      prof.items.unshift({
        id: `diag_${Date.now()}`,
        pillar: tier.recPillar,
        synergyPillars: ['family.council'],
        day: free.day,
        start: free.start,
        end: free.end,
        goal: 'path',
        recurring: false,
        protected: false,
        ru: tier.recText,
        en: tier.recText,
        noteRu: '',
        noteEn: '',
        delegate: 'ai',
        done: false
      });
      saveState();
      renderAll();
      document.getElementById('contoursSection').scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('diagShareBtn').onclick = () => {
      const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
      openShareModal(
        {
          ru: `Индекс гармонии и ИИ-зрелости Lady Zi (${ownerName}): ${totalScore}/100 — ${tier.title}`,
          en: `Lady Zi BRICS Women’s AI & Harmony Index (${ownerName}): ${totalScore}/100 — ${tier.title}`,
          day: 'FLEX',
          start: '',
          end: '',
          delegate: 'partner'
        },
        'friend_gift'
      );
    };
  }

  function renderQrSvg(urlText) {
    const matrix = generateQrMatrix(urlText);
    const n = matrix.length;
    const quiet = 2;
    const total = n + quiet * 2;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    svg.setAttribute('aria-hidden', 'true');

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);

    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        if (matrix[y][x]) {
          const rect = document.createElementNS(SVG_NS, 'rect');
          rect.setAttribute('x', String(x + quiet));
          rect.setAttribute('y', String(y + quiet));
          rect.setAttribute('width', '1');
          rect.setAttribute('height', '1');
          rect.setAttribute('fill', '#0f172a');
          svg.appendChild(rect);
        }
      }
    }
    document.getElementById('qrSvgContainer').replaceChildren(svg);
  }

  function renderBricsModalContent() {
    const t = getT();
    setTexts({
      bricsDialogTitle: t.bricsDialogTitle,
      bricsQuote: t.bricsQuote,
      matrixCaption: t.matrixCaption,
      thContour: t.thContour,
      qrBoxTitle: t.qrBoxTitle,
      qrBoxSub: t.qrBoxSub,
      dataToolsTitle: t.dataToolsTitle,
      modalIcsBtn: t.icsExportBtn,
      modalPrintBtn: t.printPlanBtn,
      exportJsonBtn: t.exportJsonBtn,
      importJsonTriggerBtn: t.importJsonBtn,
      resetDemoBtn: t.resetDemoBtn,
      bricsCloseBtn: t.bricsCloseBtn
    });

    const tbody = document.getElementById('bricsMatrixBody');
    tbody.replaceChildren();
    for (const row of t.matrixRows) {
      const tr = mk('tr');
      row.forEach((cellTxt, idx) => {
        const cell = mk(idx === 0 ? 'th' : 'td', '', cellTxt);
        if (idx === 0) cell.setAttribute('scope', 'row');
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    }

    const bioBox = document.getElementById('bricsBioBox');
    bioBox.replaceChildren();
    for (const line of t.bricsBio) bioBox.appendChild(mk('p', '', line));

    const shareUrl =
      window.location.protocol.startsWith('http') && window.location.href.length <= 52
        ? window.location.href
        : 'https://jupiter-wisdom-tales.com';
    renderQrSvg(shareUrl);
  }

  function renderPaywallContent() {
    const t = getT();
    const isEn = state.lang === 'en';
    const sub = state.subscription || { trialActive: false, plan: 'yearly' };

    setTexts({
      paywallDialogTitle: t.paywallDialogTitle,
      paywallDialogSub: t.paywallDialogSub,
      paywallPlansLegend: t.paywallPlansLegend,
      paywallBadgeBest: t.paywallBadgeBest,
      paywallPlanYearlyTitle: t.paywallPlanYearlyTitle,
      paywallYearlyPrice: isEn ? SUBSCRIPTION_PLANS.yearly.priceEn : SUBSCRIPTION_PLANS.yearly.priceRu,
      paywallYearlySub: isEn ? SUBSCRIPTION_PLANS.yearly.perMonthEn : SUBSCRIPTION_PLANS.yearly.perMonthRu,
      paywallPlanMonthlyTitle: t.paywallPlanMonthlyTitle,
      paywallMonthlyPrice: isEn ? SUBSCRIPTION_PLANS.monthly.priceEn : SUBSCRIPTION_PLANS.monthly.priceRu,
      paywallMonthlySub: isEn ? SUBSCRIPTION_PLANS.monthly.perMonthEn : SUBSCRIPTION_PLANS.monthly.perMonthRu,
      paywallFeaturesTitle: t.paywallFeaturesTitle,
      paywallLegalNote: t.paywallLegalNote,
      cancelPaywallBtn: t.cancelBtn,
      paywallActivateBtn: sub.trialActive ? t.paywallManageActiveBtn : t.paywallActivateBtn
    });
    document.getElementById('planYearlyRadio').checked = sub.plan !== 'monthly';
    document.getElementById('planMonthlyRadio').checked = sub.plan === 'monthly';
    const ul = document.getElementById('paywallFeaturesList');
    ul.replaceChildren();
    for (const feat of t.paywallFeatures) ul.appendChild(mk('li', '', feat));

    const activeBanner = document.getElementById('paywallActiveBanner');
    if (sub.trialActive) {
      const chosen = SUBSCRIPTION_PLANS[sub.plan] || SUBSCRIPTION_PLANS.yearly;
      activeBanner.hidden = false;
      activeBanner.textContent = t.paywallActiveStatus(isEn ? chosen.priceEn : chosen.priceRu);
    } else {
      activeBanner.hidden = true;
      activeBanner.textContent = '';
    }
  }

  function renderAll() {
    renderHeaderAndRadar();
    renderDailyRitualSection();
    renderCapturePanel();
    renderStrategySection();
    renderWeekSection();
    renderContoursAndGrants();
    renderIndexAndAdvisor();
    renderBricsModalContent();
    renderPaywallContent();
    applySpotlightClasses();
  }

  /* Modal Controllers */
  function openOnboardingDialog() {
    const t = getT();
    const prof = activeProfile();
    setTexts({
      onbDialogTitle: t.onbDialogTitle,
      onbDialogSub: t.onbDialogSub,
      onbNameLabel: t.onbNameLabel,
      onbFamilyLegend: t.onbFamilyLegend,
      onbHasPartnerLbl: t.onbHasPartnerLbl,
      onbHasKidsLbl: t.onbHasKidsLbl,
      onbHasParentsLbl: t.onbHasParentsLbl,
      onbModeBusinessLbl: t.onbModeBusinessLbl,
      onbPainLegend: t.onbPainLegend,
      cancelOnbBtn: t.cancelBtn,
      onbSubmitBtn: t.onbSubmitBtn
    });
    document.getElementById('onbNameInput').placeholder = t.onbNamePlaceholder;

    const tgFirstName = tgWebApp && tgWebApp.initDataUnsafe && tgWebApp.initDataUnsafe.user ? tgWebApp.initDataUnsafe.user.first_name : '';
    const currentFirst = state.activeProfileId === 'personal_clean' ? extractFirstName(state.lang === 'en' ? prof.ownerEn : prof.ownerRu) : '';
    document.getElementById('onbNameInput').value = tgFirstName || currentFirst || '';
    document.getElementById('onbModeBusiness').checked = prof.workMode === 'business';

    const painWrap = document.getElementById('onbPainContainer');
    painWrap.replaceChildren();
    const curPain = prof.pain || 'overload';
    for (const pOpt of t.onbPains) {
      const row = mk('div', 'diag-opt-row');
      const rid = `onb_pain_${pOpt.val}`;
      const r = mk('input');
      r.type = 'radio';
      r.name = 'onb_pain';
      r.id = rid;
      r.value = pOpt.val;
      r.checked = pOpt.val === curPain;
      const lbl = mk('label', '', pOpt.label);
      lbl.htmlFor = rid;
      row.append(r, lbl);
      painWrap.appendChild(row);
    }

    document.getElementById('onboardingDialog').showModal();
  }

  function openPaywallDialog() {
    renderPaywallContent();
    document.getElementById('paywallDialog').showModal();
  }

  function handleRitualDumpSubmit(rawText) {
    const clean = String(rawText || '').trim();
    if (!clean) {
      document.getElementById('ritualInput').focus();
      return;
    }
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
    const firstName = extractFirstName(ownerName);
    const resp = buildDailyCoachResponse(clean, prof.energy || 'steady', state.lang, firstName, prof.items);

    prof.energy = resp.energy;
    if (resp.added.length > 0) {
      prof.items.unshift(...resp.added);
      lastParsedBatch = resp.added;
    }
    lastCoachOverride = { lang: state.lang, data: resp };
    document.getElementById('ritualInput').value = '';
    saveState();

    const { conflicts } = detectTimeOverlaps(prof.items);
    const hrs = computeReclaimedHours(resp.added, 0);
    announceStatus((tr) => tr.parsedBanner(resp.added.length, conflicts.length, hrs));
    renderAll();
  }

  function openItemDialog(defaultPillar = 'self.mind', editItem = null) {
    const t = getT();
    const team = getTeamLabels();
    setTexts({
      itemDialogTitle: editItem ? t.itemDialogEditTitle : t.itemDialogAddTitle,
      addTitleLabel: t.addTitleLabel,
      addNoteLabel: t.addNoteLabel,
      addPillarLabel: t.addPillarLabel,
      addSynergyLegend: t.addSynergyLegend,
      addDayLabel: t.addDayLabel,
      addStartLabel: t.addStartLabel,
      addEndLabel: t.addEndLabel,
      addGoalLabel: t.addGoalLabel,
      addRecurringLabel: t.addRecurringLabel,
      addProtectedLabel: t.addProtectedLabel,
      addDelegateLegend: t.addDelegateLegend,
      cancelItemBtn: t.cancelBtn,
      saveItemBtn: t.saveItemBtn
    });
    document.getElementById('addNoteInput').placeholder = t.addNotePlaceholder;

    const pSel = document.getElementById('addPillarSelect');
    pSel.replaceChildren();
    for (const pk of PILLAR_KEYS) {
      const opt = mk('option', '', `${getPillarMeta(pk).kicker} — ${getPillarMeta(pk).name}`);
      opt.value = pk;
      pSel.appendChild(opt);
    }

    const gSel = document.getElementById('addGoalSelect');
    gSel.replaceChildren();
    for (const gid of ALLOWED_GOALS) {
      const opt = mk('option', '', t.goalShort[gid]);
      opt.value = gid;
      gSel.appendChild(opt);
    }

    const dSel = document.getElementById('addDaySelect');
    dSel.replaceChildren();
    for (const dk of DAYS) {
      const opt = mk('option', '', t.days[dk]);
      opt.value = dk;
      dSel.appendChild(opt);
    }

    const currentSyns = editItem ? getItemSynergies(editItem) : [];
    const synWrap = document.getElementById('addSynergyGroup');
    synWrap.replaceChildren();
    for (const sOpt of t.synergyOptions) {
      const row = mk('div', 'radio-row');
      const cid = `syn_chk_${sOpt.val.replace('.', '_')}`;
      const cb = mk('input');
      cb.type = 'checkbox';
      cb.id = cid;
      cb.name = 'synergy_pillars';
      cb.value = sOpt.val;
      cb.checked = currentSyns.includes(sOpt.val);
      const lbl = mk('label', '', sOpt.label);
      lbl.htmlFor = cid;
      row.append(cb, lbl);
      synWrap.appendChild(row);
    }

    const delWrap = document.getElementById('addDelegateRadios');
    delWrap.replaceChildren();
    const selDel = editItem ? editItem.delegate : defaultPillar.startsWith('work.') ? 'ai' : 'me';
    for (const dk of ALLOWED_DELEGATES) {
      const row = mk('div', 'radio-row');
      const rid = `del_rad_${dk}`;
      const r = mk('input');
      r.type = 'radio';
      r.name = 'delegate';
      r.id = rid;
      r.value = dk;
      r.checked = dk === selDel;
      const lbl = mk('label', '', team[dk] || dk);
      lbl.htmlFor = rid;
      row.append(r, lbl);
      delWrap.appendChild(row);
    }

    document.getElementById('itemEditId').value = editItem ? editItem.id : '';
    document.getElementById('addTitleInput').value = editItem ? (state.lang === 'en' ? editItem.en : editItem.ru) : '';
    document.getElementById('addNoteInput').value = editItem
      ? state.lang === 'en'
        ? editItem.noteEn || editItem.noteRu || ''
        : editItem.noteRu || editItem.noteEn || ''
      : '';
    pSel.value = editItem ? editItem.pillar : defaultPillar;
    gSel.value = editItem
      ? editItem.goal
      : defaultPillar.includes('soul') || defaultPillar.includes('traditions')
        ? 'soul'
        : defaultPillar.includes('mind') || defaultPillar.includes('kids')
          ? 'mind'
          : defaultPillar.includes('body') || defaultPillar.includes('parents')
            ? 'body'
            : 'path';
    dSel.value = editItem ? editItem.day : 'WED';
    document.getElementById('addStartInput').value = editItem && editItem.start ? editItem.start : '11:00';
    document.getElementById('addEndInput').value = editItem && editItem.end ? editItem.end : '12:00';
    document.getElementById('addRecurringCheck').checked = editItem ? Boolean(editItem.recurring) : false;
    document.getElementById('addProtectedCheck').checked = editItem
      ? Boolean(editItem.protected)
      : defaultPillar.startsWith('family.') || defaultPillar.startsWith('self.');

    document.getElementById('itemDialog').showModal();
  }

  function openStrategyDialog(goalId) {
    const t = getT();
    const goal = activeProfile().strategyGoals.find((g) => g.id === goalId);
    if (!goal) return;
    setTexts({
      strategyDialogTitle: t.strategyDialogTitle,
      editGoalTitleLabel: t.editGoalTitleLabel,
      editGoalMembersLabel: t.editGoalMembersLabel,
      editGoalHorizonLabel: t.editGoalHorizonLabel,
      cancelStrategyBtn: t.cancelBtn,
      saveStrategyBtn: t.saveStrategyBtn
    });

    document.getElementById('editGoalIdInput').value = goal.id;
    document.getElementById('editGoalTitleInput').value = state.lang === 'en' ? goal.titleEn : goal.titleRu;
    document.getElementById('editGoalMembersInput').value = state.lang === 'en' ? goal.membersEn : goal.membersRu;
    document.getElementById('editGoalHorizonInput').value = state.lang === 'en' ? goal.horizonEn : goal.horizonRu;
    document.getElementById('strategyDialog').showModal();
  }

  function openProfileDialog() {
    const t = getT();
    const presets = buildProfilePresets();
    const prof = activeProfile();
    setTexts({
      profileDialogTitle: t.profileDialogTitle,
      profileSelectLegend: t.profileSelectLegend,
      profileOwnerLabel: t.profileOwnerLabel,
      profilePartnerLabel: t.profilePartnerLabel,
      profileKidsLabel: t.profileKidsLabel,
      profileCareLabel: t.profileCareLabel,
      cancelProfileBtn: t.cancelBtn,
      profileSaveBtn: t.profileSaveBtn
    });

    const fillFieldsFor = (pObj) => {
      const tm = pObj.team[state.lang] || pObj.team.ru;
      document.getElementById('profileOwnerInput').value = state.lang === 'en' ? pObj.ownerEn : pObj.ownerRu;
      document.getElementById('profilePartnerInput').value = tm.partner;
      document.getElementById('profileKidsInput').value = tm.kids;
      document.getElementById('profileCareInput').value = tm.caregiver;
    };

    const radWrap = document.getElementById('profileRadiosContainer');
    radWrap.replaceChildren();
    for (const pid of Object.keys(presets)) {
      const pObj = state.profiles[pid] || presets[pid];
      const row = mk('div', 'diag-opt-row');
      const rid = `prof_rad_${pid}`;
      const inp = mk('input');
      inp.type = 'radio';
      inp.name = 'selected_profile';
      inp.id = rid;
      inp.value = pid;
      inp.checked = pid === state.activeProfileId;
      inp.addEventListener('change', () => fillFieldsFor(pObj));
      const lbl = mk('label', '', state.lang === 'en' ? presets[pid].labelEn : presets[pid].labelRu);
      lbl.htmlFor = rid;
      row.append(inp, lbl);
      radWrap.appendChild(row);
    }

    fillFieldsFor(prof);
    document.getElementById('profileDialog').showModal();
  }

  function updateShareModalText() {
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
    const msg = buildMessageTemplate(
      currentShareContext.scenario,
      state.lang,
      currentShareContext.taskText,
      currentShareContext.slotLabel,
      ownerName
    );
    document.getElementById('shareMsgText').value = msg;
    const enc = encodeURIComponent(msg);
    document.getElementById('tgShareLink').href = `https://t.me/share/url?url=${encodeURIComponent('https://jupiter-wisdom-tales.com')}&text=${enc}`;
    document.getElementById('waShareLink').href = `https://wa.me/?text=${enc}`;
  }

  function openShareModal(item, forcedScenario = null) {
    const t = getT();
    document.getElementById('shareDialogTitle').textContent = t.shareDialogTitle;
    document.getElementById('shareScenarioLegend').textContent = t.shareScenarioLegend;
    document.getElementById('shareMsgLabel').textContent = t.shareMsgLabel;
    document.getElementById('copyShareBtn').textContent = t.copyBtn;

    const nativeBtn = document.getElementById('nativeShareBtn');
    nativeBtn.textContent = t.nativeShareBtn;
    nativeBtn.hidden = typeof navigator.share !== 'function';

    const { conflictIds } = detectTimeOverlaps(activeProfile().items);
    const defaultScen =
      forcedScenario ||
      (item.id && conflictIds.has(item.id)
        ? 'boundary'
        : item.delegate === 'caregiver'
          ? 'caregiver'
          : item.delegate === 'kids'
            ? 'kids'
            : item.delegate === 'ai'
              ? 'ai'
              : 'partner');

    currentShareContext = {
      taskText: state.lang === 'en' ? item.en : item.ru,
      slotLabel: formatSlotBadge(item),
      scenario: defaultScen
    };

    const wrap = document.getElementById('shareScenarioRadios');
    wrap.replaceChildren();
    for (const [scKey, scLabel] of Object.entries(t.shareScenarios)) {
      const row = mk('div', 'radio-row');
      const rid = `scen_${scKey}`;
      const r = mk('input');
      r.type = 'radio';
      r.name = 'share_scenario';
      r.id = rid;
      r.value = scKey;
      r.checked = scKey === defaultScen;
      r.addEventListener('change', () => {
        currentShareContext.scenario = scKey;
        updateShareModalText();
      });
      const lbl = mk('label', '', scLabel);
      lbl.htmlFor = rid;
      row.append(r, lbl);
      wrap.appendChild(row);
    }

    updateShareModalText();
    document.getElementById('shareDialog').showModal();
  }

  function handleResolveClashes() {
    const prof = activeProfile();
    const res = resolveAllOverlaps(prof.items);
    if (res.changed && res.nextSlot) {
      prof.bonusHours = Math.round(((prof.bonusHours || 0) + 0.8) * 10) / 10;
      if (activeLens === 'conflicts') activeLens = 'all';
      saveState();
      renderAll();
      announceStatus((tr) => tr.resolvedBanner(`${tr.daysShort[res.nextSlot.day]} ${res.nextSlot.start}–${res.nextSlot.end}`));
    }
  }

  function downloadIcsCalendar() {
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;
    const ics = generateIcsContent(prof.items, state.lang, ownerName);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = mk('a');
    a.href = url;
    a.download = 'lady-zi-week.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    announceStatus((tr) => tr.icsDownloadedBanner);
  }

  /* Event Wiring */
  for (const [eVal, btnId] of [['low', 'energyBtnLow'], ['steady', 'energyBtnSteady'], ['high', 'energyBtnHigh']]) {
    document.getElementById(btnId).addEventListener('click', () => {
      activeProfile().energy = eVal;
      lastCoachOverride = null;
      saveState();
      renderDailyRitualSection();
    });
  }

  document.getElementById('ritualForm').addEventListener('submit', (e) => {
    e.preventDefault();
    handleRitualDumpSubmit(document.getElementById('ritualInput').value);
  });

  document.getElementById('ritualSosBtn').addEventListener('click', () => {
    const t = getT();
    const sosCard = t.viralCards[0];
    openShareModal({ ru: sosCard.task, en: sosCard.task, day: 'FLEX', start: '', end: '', delegate: 'partner' }, 'sos_husband');
  });

  document.getElementById('ritualPersonalizeBtn').addEventListener('click', openOnboardingDialog);
  document.getElementById('openOnboardingBtn').addEventListener('click', openOnboardingDialog);
  document.getElementById('cancelOnbBtn').addEventListener('click', () => document.getElementById('onboardingDialog').close());

  document.getElementById('onboardingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = document.getElementById('onbNameInput').value.trim();
    if (nameVal.length < 2) return;
    const painEl = document.querySelector('input[name="onb_pain"]:checked');
    applyQuickOnboarding(state, {
      name: nameVal,
      hasPartner: document.getElementById('onbHasPartner').checked,
      hasKids: document.getElementById('onbHasKids').checked,
      hasParents: document.getElementById('onbHasParents').checked,
      isBusiness: document.getElementById('onbModeBusiness').checked,
      pain: painEl ? painEl.value : 'overload'
    });
    activeLens = 'all';
    lastCoachOverride = null;
    saveState();
    document.getElementById('onboardingDialog').close();
    renderAll();
    announceStatus((tr) => tr.onbDoneBanner(nameVal));
  });

  document.getElementById('openPaywallBtn').addEventListener('click', openPaywallDialog);
  document.getElementById('footerPlusBtn').addEventListener('click', openPaywallDialog);
  document.getElementById('mobNavPlusBtn').addEventListener('click', openPaywallDialog);
  document.getElementById('cancelPaywallBtn').addEventListener('click', () => document.getElementById('paywallDialog').close());

  document.getElementById('paywallForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const selPlan = document.querySelector('input[name="sub_plan"]:checked');
    activateTrialSubscription(state, selPlan ? selPlan.value : 'yearly');
    saveState();
    renderAll();
  });

  for (const btn of document.querySelectorAll('[data-lens]')) {
    btn.addEventListener('click', () => setLens(btn.getAttribute('data-lens')));
  }

  document.getElementById('lensResetBtn').addEventListener('click', () => {
    activeLens = 'all';
    hoverTrace = null;
    applySpotlightClasses();
  });

  document.getElementById('paletteBtn').addEventListener('click', () => {
    const idx = ALLOWED_PALETTES.indexOf(state.palette || 'rose');
    state.palette = ALLOWED_PALETTES[(idx + 1) % ALLOWED_PALETTES.length];
    saveState();
    renderHeaderAndRadar();
  });

  document.getElementById('langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'ru' ? 'en' : 'ru';
    lastCoachOverride = null;
    saveState();
    renderAll();
  });

  document.getElementById('openAddModalBtn').addEventListener('click', () => openItemDialog('self.mind', null));
  document.getElementById('openProfileBtn').addEventListener('click', openProfileDialog);
  document.getElementById('openBricsBtn').addEventListener('click', () => document.getElementById('bricsDialog').showModal());
  document.getElementById('footerBricsLink').addEventListener('click', () => document.getElementById('bricsDialog').showModal());

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderContoursAndGrants();
    applySpotlightClasses();
  });

  for (const r of document.querySelectorAll('input[name="status_flt"]')) {
    r.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderContoursAndGrants();
      applySpotlightClasses();
    });
  }

  for (const r of document.querySelectorAll('input[name="work_mode"]')) {
    r.addEventListener('change', (e) => {
      activeProfile().workMode = e.target.value === 'career' ? 'career' : 'business';
      saveState();
      renderContoursAndGrants();
      applySpotlightClasses();
    });
  }

  // Optional Gemini Key drawer
  const toggleAiKeyBtn = document.getElementById('toggleAiKeyBtn');
  const aiKeyDrawer = document.getElementById('aiKeyDrawer');
  const geminiKeyInput = document.getElementById('geminiApiKeyInput');
  try {
    geminiKeyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch (_) {}

  toggleAiKeyBtn.addEventListener('click', () => {
    const nextOpen = aiKeyDrawer.hidden;
    aiKeyDrawer.hidden = !nextOpen;
    toggleAiKeyBtn.setAttribute('aria-expanded', String(nextOpen));
  });

  document.getElementById('saveAiKeyBtn').addEventListener('click', () => {
    try {
      const v = geminiKeyInput.value.trim();
      if (v) localStorage.setItem(GEMINI_KEY_STORAGE, v);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (_) {}
    aiKeyDrawer.hidden = true;
    toggleAiKeyBtn.setAttribute('aria-expanded', 'false');
    announceStatus((tr) => tr.aiKeySaved);
  });

  // Shared Web Speech Voice Controller (used for both 60-sec Hero Ritual & Batch Stream Triage)
  function wireVoiceInput(btnId, labelId, textareaId, idleKey, listenKey, autoSubmitHero = false) {
    const btn = document.getElementById(btnId);
    let rec = null;
    let recording = false;

    btn.addEventListener('click', () => {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        announceStatus((tr) => tr.voiceUnsupported);
        return;
      }
      if (recording && rec) {
        rec.stop();
        return;
      }
      rec = new SpeechRec();
      rec.lang = state.lang === 'en' ? 'en-US' : 'ru-RU';
      rec.interimResults = false;
      recording = true;
      btn.setAttribute('aria-pressed', 'true');
      document.getElementById(labelId).textContent = getT()[listenKey];

      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          const ta = document.getElementById(textareaId);
          ta.value = ta.value ? `${ta.value}; ${transcript}` : transcript;
          if (autoSubmitHero) handleRitualDumpSubmit(ta.value);
        }
      };
      const stopRec = () => {
        recording = false;
        btn.setAttribute('aria-pressed', 'false');
        document.getElementById(labelId).textContent = getT()[idleKey];
      };
      rec.onerror = stopRec;
      rec.onend = stopRec;
      rec.start();
    });
  }

  wireVoiceInput('ritualVoiceBtn', 'ritualVoiceLabel', 'ritualInput', 'ritualVoiceBtn', 'ritualVoiceListening', true);
  wireVoiceInput('voiceBtn', 'voiceBtnText', 'chaosTextarea', 'voiceBtnText', 'voiceListening', false);

  document.getElementById('chaosForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const ta = document.getElementById('chaosTextarea');
    const raw = ta.value.trim();
    if (!raw) {
      ta.focus();
      return;
    }
    const prof = activeProfile();
    const { added } = parseChaosText(raw, prof.items);
    if (added.length > 0) {
      prof.items.unshift(...added);
      lastParsedBatch = added;
      saveState();
    }
    e.target.reset();
    const { conflicts } = detectTimeOverlaps(prof.items);
    announceStatus((tr) => tr.parsedBanner(added.length, conflicts.length, computeReclaimedHours(added, 0)));
    renderAll();
  });

  document.getElementById('viewGridBtn').addEventListener('click', () => {
    state.timelineView = 'grid';
    saveState();
    renderWeekSection();
    applySpotlightClasses();
  });

  document.getElementById('viewListBtn').addEventListener('click', () => {
    state.timelineView = 'list';
    saveState();
    renderWeekSection();
    applySpotlightClasses();
  });

  document.getElementById('simulateConflictBtn').addEventListener('click', () => {
    const prof = activeProfile();
    if (!prof.items.some((i) => i.id === 'sim_clash_sun')) {
      prof.items.unshift({
        id: 'sim_clash_sun',
        pillar: 'work.projects',
        synergyPillars: [],
        day: 'SUN',
        start: '10:30',
        end: '11:30',
        goal: 'path',
        recurring: false,
        protected: false,
        ru: 'Срочный внеплановый рабочий звонок в воскресенье (пример накладки на семейный храм)',
        en: 'Unplanned Sunday business call (demo clash against protected family ritual)',
        noteRu: '',
        noteEn: '',
        delegate: 'me',
        done: false
      });
    }
    activeLens = 'conflicts';
    saveState();
    renderAll();
  });

  document.getElementById('resolveConflictBtn').addEventListener('click', handleResolveClashes);

  document.getElementById('rolloverWeekBtn').addEventListener('click', () => {
    const prof = activeProfile();
    const { nextItems, archivedOneOffs, refreshedRituals } = rolloverWeekItems(prof.items);
    prof.items = nextItems;
    prof.archivedWins = (prof.archivedWins || 0) + archivedOneOffs;
    saveState();
    renderAll();
    announceStatus((tr) => tr.rolloverBanner(archivedOneOffs, refreshedRituals));
  });

  document.getElementById('icsExportBtn').addEventListener('click', downloadIcsCalendar);
  document.getElementById('modalIcsBtn').addEventListener('click', downloadIcsCalendar);
  document.getElementById('footerExportIcsBtn').addEventListener('click', downloadIcsCalendar);

  const triggerPrint = () => {
    const bricsDlg = document.getElementById('bricsDialog');
    if (bricsDlg.open) bricsDlg.close();
    window.print();
  };
  document.getElementById('printPlanBtn').addEventListener('click', triggerPrint);
  document.getElementById('modalPrintBtn').addEventListener('click', triggerPrint);
  document.getElementById('footerPrintBtn').addEventListener('click', triggerPrint);

  document.getElementById('cancelItemBtn').addEventListener('click', () => document.getElementById('itemDialog').close());

  document.getElementById('itemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titleVal = document.getElementById('addTitleInput').value.trim();
    if (titleVal.length < 2) return;

    const prof = activeProfile();
    const editId = document.getElementById('itemEditId').value;
    const pillar = document.getElementById('addPillarSelect').value;
    const goal = document.getElementById('addGoalSelect').value;
    const norm = normalizeInterval(document.getElementById('addDaySelect').value, document.getElementById('addStartInput').value, document.getElementById('addEndInput').value);
    const noteVal = document.getElementById('addNoteInput').value.trim();
    const recurring = document.getElementById('addRecurringCheck').checked;
    const isProt = document.getElementById('addProtectedCheck').checked;
    const delRadio = document.querySelector('input[name="delegate"]:checked');
    const delegate = delRadio ? delRadio.value : 'me';
    const synergyPillars = [...document.querySelectorAll('input[name="synergy_pillars"]:checked')].map((cb) => cb.value).filter((pk) => pk !== pillar);

    if (editId) {
      const target = prof.items.find((x) => x.id === editId);
      if (target) {
        Object.assign(target, { pillar, synergyPillars, goal, day: norm.day, start: norm.start, end: norm.end, recurring, protected: isProt, delegate });
        if (state.lang === 'en') {
          target.en = titleVal;
          target.noteEn = noteVal;
        } else {
          target.ru = titleVal;
          target.noteRu = noteVal;
        }
      }
    } else {
      prof.items.unshift({
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        pillar,
        synergyPillars,
        day: norm.day,
        start: norm.start,
        end: norm.end,
        goal,
        recurring,
        protected: isProt,
        ru: titleVal,
        en: titleVal,
        noteRu: noteVal,
        noteEn: noteVal,
        delegate,
        done: false
      });
    }

    saveState();
    document.getElementById('itemDialog').close();
    renderAll();
  });

  document.getElementById('cancelStrategyBtn').addEventListener('click', () => document.getElementById('strategyDialog').close());

  document.getElementById('strategyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const goal = activeProfile().strategyGoals.find((g) => g.id === document.getElementById('editGoalIdInput').value);
    if (!goal) return;
    const ttl = document.getElementById('editGoalTitleInput').value.trim();
    const mem = document.getElementById('editGoalMembersInput').value.trim();
    const hor = document.getElementById('editGoalHorizonInput').value.trim();
    if (!ttl || !mem || !hor) return;

    if (state.lang === 'en') Object.assign(goal, { titleEn: ttl, membersEn: mem, horizonEn: hor });
    else Object.assign(goal, { titleRu: ttl, membersRu: mem, horizonRu: hor });

    saveState();
    document.getElementById('strategyDialog').close();
    renderAll();
  });

  document.getElementById('cancelProfileBtn').addEventListener('click', () => document.getElementById('profileDialog').close());

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = document.querySelector('input[name="selected_profile"]:checked');
    if (sel && state.profiles[sel.value]) state.activeProfileId = sel.value;
    const prof = activeProfile();
    const ownerVal = document.getElementById('profileOwnerInput').value.trim();
    const partnerVal = document.getElementById('profilePartnerInput').value.trim();
    const kidsVal = document.getElementById('profileKidsInput').value.trim();
    const careVal = document.getElementById('profileCareInput').value.trim();

    if (ownerVal) {
      if (state.lang === 'en') prof.ownerEn = ownerVal;
      else prof.ownerRu = ownerVal;
    }
    const tm = prof.team[state.lang];
    if (partnerVal) tm.partner = partnerVal;
    if (kidsVal) tm.kids = kidsVal;
    if (careVal) tm.caregiver = careVal;

    activeLens = 'all';
    lastParsedBatch = null;
    lastCoachOverride = null;
    saveState();
    document.getElementById('profileDialog').close();
    renderAll();
  });

  document.getElementById('nativeShareBtn').addEventListener('click', async () => {
    if (typeof navigator.share !== 'function') return;
    try {
      await navigator.share({ title: 'Lady Zi 🌸', text: document.getElementById('shareMsgText').value });
    } catch (_) {}
  });

  document.getElementById('copyShareBtn').addEventListener('click', async () => {
    const btn = document.getElementById('copyShareBtn');
    try {
      await navigator.clipboard.writeText(document.getElementById('shareMsgText').value);
      btn.textContent = getT().copiedBtn;
      setTimeout(() => {
        btn.textContent = getT().copyBtn;
      }, 1800);
    } catch (_) {}
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = mk('a');
    a.href = url;
    a.download = `lady-zi-backup-${state.activeProfileId}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  const importJsonInput = document.getElementById('importJsonInput');
  document.getElementById('importJsonTriggerBtn').addEventListener('click', () => importJsonInput.click());

  importJsonInput.addEventListener('change', async () => {
    const file = importJsonInput.files?.[0];
    if (!file) return;
    try {
      const validated = validateImportedState(JSON.parse(await file.text()));
      if (validated) {
        state = validated;
        activeLens = 'all';
        lastCoachOverride = null;
        saveState();
        renderAll();
        document.getElementById('bricsDialog').close();
        announceStatus((tr) => tr.importSuccessBanner);
      } else {
        announceStatus((tr) => tr.importErrorBanner);
      }
    } catch (_) {
      announceStatus((tr) => tr.importErrorBanner);
    } finally {
      importJsonInput.value = '';
    }
  });

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    const presets = buildProfilePresets();
    const pid = state.activeProfileId;
    if (presets[pid]) {
      state.profiles[pid] = sanitizeProfileData(presets[pid], presets[pid]);
      activeLens = 'all';
      lastParsedBatch = null;
      lastCoachOverride = null;
      saveState();
      renderAll();
      document.getElementById('bricsDialog').close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (document.querySelector('dialog[open]')) return;

    if (e.key === 'n' || e.key === 'N' || e.key === 'т' || e.key === 'Т') {
      e.preventDefault();
      openItemDialog('self.mind', null);
    } else if (e.key === '/') {
      e.preventDefault();
      document.getElementById('searchInput').focus();
    } else if (e.key === 'Escape' && activeLens !== 'all') {
      activeLens = 'all';
      applySpotlightClasses();
    }
  });

  // Auto-close header menu popover & auto-open drawers when navigating via jump links
  const studioMenu = document.getElementById('studioMenuDetails');
  document.addEventListener('click', (e) => {
    if (studioMenu && studioMenu.open && !studioMenu.contains(e.target)) studioMenu.open = false;
  });
  for (const mBtn of studioMenu.querySelectorAll('button, a')) {
    mBtn.addEventListener('click', () => {
      if (mBtn.id !== 'paletteBtn' && mBtn.id !== 'langBtn' && mBtn.id !== 'themeBtn') studioMenu.open = false;
    });
  }
  for (const [linkId, drawerId] of [
    ['jumpStrategyLink', 'strategyDrawer'],
    ['jumpRadarLink', 'strategyDrawer'],
    ['jumpIndexLink', 'bricsDrawer'],
    ['jumpGrantsLink', 'bricsDrawer'],
    ['jumpAdvisorBtn', 'bricsDrawer']
  ]) {
    document.getElementById(linkId).addEventListener('click', () => {
      document.getElementById(drawerId).open = true;
    });
  }

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=5.3').then((r) => r.update()).catch(() => {});
    });
  }

  renderAll();
})();
