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
    I18N,
    buildOpportunities,
    buildProfilePresets,
    buildMessageTemplate,
    generateQrMatrix
  } = DATA;

  const STORAGE_KEY = 'lady_zi_state_v4';
  const GEMINI_KEY_STORAGE = 'lady_zi_gemini_key';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WEEKDAYS_ONLY = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const ALLOWED_DELEGATES = ['me', 'partner', 'kids', 'caregiver', 'ai'];
  const ALLOWED_GOALS = ['soul', 'mind', 'body', 'path'];

  /* ========================================================================
     1. Pure Engine: Time Clashes, Traffic Lights, Synergies, Spotlight & ICS
     ======================================================================== */

  function parseMinutes(hhmm) {
    if (typeof hhmm !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hhmm)) {
      return null;
    }
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatMinutes(totalMin) {
    const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
    const h = String(Math.floor(clamped / 60)).padStart(2, '0');
    const m = String(clamped % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  function normalizeInterval(day, start, end, defaultDuration = 60) {
    if (!day || day === 'FLEX' || !WEEKDAYS_ONLY.includes(day)) {
      return { day: 'FLEX', start: '', end: '', startMin: null, endMin: null };
    }
    const sMin = parseMinutes(start);
    if (sMin === null) {
      return { day, start: '', end: '', startMin: null, endMin: null };
    }
    let eMin = parseMinutes(end);
    if (eMin === null || eMin <= sMin) {
      eMin = Math.min(23 * 60 + 59, sMin + defaultDuration);
    }
    return {
      day,
      start: formatMinutes(sMin),
      end: formatMinutes(eMin),
      startMin: sMin,
      endMin: eMin
    };
  }

  function detectTimeOverlaps(items) {
    const activeTimed = [];
    for (const item of items) {
      if (item.done || item.day === 'FLEX') continue;
      const norm = normalizeInterval(item.day, item.start, item.end);
      if (norm.startMin !== null) {
        activeTimed.push({ item, ...norm });
      }
    }

    const byDay = new Map();
    for (const entry of activeTimed) {
      if (!byDay.has(entry.day)) byDay.set(entry.day, []);
      byDay.get(entry.day).push(entry);
    }

    const conflicts = [];
    const conflictIds = new Set();
    const conflictPeers = new Map();

    const addPeer = (idA, idB) => {
      if (!conflictPeers.has(idA)) conflictPeers.set(idA, new Set());
      conflictPeers.get(idA).add(idB);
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
            const overlapStart = formatMinutes(Math.max(a.startMin, b.startMin));
            const overlapEnd = formatMinutes(Math.min(a.endMin, b.endMin));
            conflicts.push({
              day,
              interval: `${overlapStart}–${overlapEnd}`,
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
      const hasConflict = activeItems.some((it) => cIds.has(it.id));

      if (pItems.length === 0) {
        statusByPillar[pk] = 'red';
        redCount += 1;
      } else if (hasConflict) {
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

    if (hoverTrace && hoverTrace.type) {
      if (hoverTrace.type === 'item' && hoverTrace.item) {
        const it = hoverTrace.item;
        litItemIds.add(it.id);
        litPillarKeys.add(it.pillar);
        if (it.goal) litGoalIds.add(it.goal);
        for (const sp of getItemSynergies(it)) {
          litPillarKeys.add(sp);
        }
        if (conflictIds.has(it.id)) {
          mode = 'conflict';
          const peers = conflictPeers.get(it.id);
          if (peers) {
            for (const pid of peers) {
              litItemIds.add(pid);
              const peerObj = items.find((x) => x.id === pid);
              if (peerObj) {
                litPillarKeys.add(peerObj.pillar);
                if (peerObj.goal) litGoalIds.add(peerObj.goal);
              }
            }
          }
        } else if (getItemSynergies(it).length > 0) {
          mode = 'synergy';
        }
      } else if (hoverTrace.type === 'goal' && hoverTrace.goalId) {
        const gid = hoverTrace.goalId;
        litGoalIds.add(gid);
        for (const it of items) {
          if (it.goal === gid) {
            litItemIds.add(it.id);
            litPillarKeys.add(it.pillar);
            for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
          }
        }
      } else if (hoverTrace.type === 'pillar' && hoverTrace.pillarKey) {
        const pk = hoverTrace.pillarKey;
        litPillarKeys.add(pk);
        for (const it of items) {
          if (it.pillar === pk || getItemSynergies(it).includes(pk)) {
            litItemIds.add(it.id);
            litPillarKeys.add(it.pillar);
            for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
            if (it.goal) litGoalIds.add(it.goal);
          }
        }
      }

      return {
        active: true,
        mode,
        litItemIds,
        litPillarKeys,
        litGoalIds,
        totalLitCount: litItemIds.size + litPillarKeys.size + litGoalIds.size
      };
    }

    if (!activeLens || activeLens === 'all') {
      return {
        active: false,
        mode: 'normal',
        litItemIds,
        litPillarKeys,
        litGoalIds,
        totalLitCount: 0
      };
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
      const defaultPillarGoal = {
        'self.body': 'body',
        'self.mind': 'mind',
        'self.soul': 'soul',
        'self.path': 'path',
        'family.council': 'path',
        'family.traditions': 'soul',
        'family.kids': 'mind',
        'family.parents': 'body',
        'work.income': 'path',
        'work.team': 'path',
        'work.projects': 'mind',
        'work.impact': 'path'
      };
      for (const pk of PILLAR_KEYS) {
        const st = statusByPillar[pk];
        if (st === 'red' || st === 'yellow' || st === 'overload' || st === 'conflict') {
          litPillarKeys.add(pk);
          if (defaultPillarGoal[pk]) litGoalIds.add(defaultPillarGoal[pk]);
        }
      }
      for (const it of items) {
        if (
          !it.done &&
          (conflictIds.has(it.id) ||
            it.day === 'FLEX' ||
            !it.start ||
            (it.pillar.startsWith('work.') && it.delegate === 'me'))
        ) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          if (it.goal) litGoalIds.add(it.goal);
        }
      }
    } else if (activeLens === 'synergies') {
      mode = 'synergy';
      for (const it of items) {
        const syns = getItemSynergies(it);
        if (syns.length > 0) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          for (const sp of syns) litPillarKeys.add(sp);
          if (it.goal) litGoalIds.add(it.goal);
        }
      }
    } else if (activeLens.startsWith('goal:')) {
      const gid = activeLens.slice(5);
      litGoalIds.add(gid);
      for (const it of items) {
        if (it.goal === gid) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
        }
      }
    } else if (activeLens.startsWith('actor:')) {
      const actor = activeLens.slice(6);
      for (const it of items) {
        const matchDirect = it.delegate === actor;
        const matchKids = actor === 'kids' && it.pillar === 'family.kids';
        const matchCare = actor === 'caregiver' && it.pillar === 'family.parents';
        const matchPartner =
          actor === 'partner' && (it.pillar === 'family.council' || it.pillar === 'family.traditions');
        if (matchDirect || matchKids || matchCare || matchPartner) {
          litItemIds.add(it.id);
          litPillarKeys.add(it.pillar);
          for (const sp of getItemSynergies(it)) litPillarKeys.add(sp);
          if (it.goal) litGoalIds.add(it.goal);
        }
      }
    }

    return {
      active: true,
      mode,
      litItemIds,
      litPillarKeys,
      litGoalIds,
      totalLitCount: litItemIds.size + litPillarKeys.size + litGoalIds.size
    };
  }

  function findFreeSlotForWork(items, excludeIds = new Set(), durationMin = 60) {
    const candidateDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const candidateStarts = [10 * 60, 11 * 60, 12 * 60, 14 * 60, 15 * 60, 16 * 60, 17 * 60];

    for (const day of candidateDays) {
      const busy = items
        .filter((it) => !it.done && !excludeIds.has(it.id) && it.day === day)
        .map((it) => normalizeInterval(it.day, it.start, it.end))
        .filter((n) => n.startMin !== null);

      for (const sMin of candidateStarts) {
        const eMin = sMin + durationMin;
        const collides = busy.some((b) => sMin < b.endMin && eMin > b.startMin);
        if (!collides) {
          return {
            day,
            start: formatMinutes(sMin),
            end: formatMinutes(eMin)
          };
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
    if (movable.pillar.startsWith('work.') && movable.delegate === 'me') {
      movable.delegate = 'ai';
    }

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
    const hasSelf = items.some((i) => i.pillar.startsWith('self.'));
    const hasFamily = items.some((i) => i.pillar.startsWith('family.'));
    const hasWork = items.some((i) => i.pillar.startsWith('work.'));
    const synergyCount = items.filter((i) => getItemSynergies(i).length > 0).length;
    const delegatedRatio = items.filter((i) => i.delegate !== 'me').length / items.length;

    let score = 58;
    if (hasSelf) score += 8;
    if (hasFamily) score += 10;
    if (hasWork) score += 8;
    score += Math.min(8, synergyCount * 2);
    score += Math.min(10, Math.round(delegatedRatio * 16));
    score -= overlapsCount * 12;
    score -= Math.max(0, redCount - overlapsCount) * 5;

    return Math.max(15, Math.min(100, score));
  }

  function normalizeFingerprint(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/gi, ' ')
      .trim()
      .slice(0, 56);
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
      if (/утром|morning/i.test(low)) start = '09:30';
      else if (/вечер|tonight|evening|ужин|dinner/i.test(low)) start = '19:00';
      else start = '11:00';
    }

    const dur = /храм|выставк|ужин|сиделк|помощниц|exhibition|dinner|caregiver/i.test(low) ? 120 : 60;
    const norm = normalizeInterval(day, start, '', dur);
    return { day: norm.day, start: norm.start, end: norm.end };
  }

  function classifyStreamChunk(chunk) {
    const low = chunk.toLowerCase();
    const sched = extractDayAndTime(chunk);

    if (/мам[аеу]|пап[аеу]|родител|старш|бабуш|дедуш|сиделк|помощниц.*дом|caregiver|elder|aging parent|\bmom\b|\bdad\b/i.test(low)) {
      return {
        pillar: 'family.parents',
        synergyPillars: /работ|перел[её]т|поездк|trip|flight/i.test(low) ? ['work.projects'] : [],
        delegate: 'caregiver',
        goal: 'body',
        protected: true,
        recurring: /кажд|еженед|weekly/i.test(low),
        ...sched
      };
    }

    if (/всей семь|с семь|храм|церков|служб|традиц|выставк|музе|театр|родословн|семейн.*ужин|семейн.*вечер|family.*dinner|spiritual.*family|heritage|exhibition/i.test(low)) {
      const d = sched.day === 'FLEX' ? 'SUN' : sched.day;
      const norm = normalizeInterval(d, sched.start || '10:00', '', 150);
      return {
        pillar: 'family.traditions',
        synergyPillars: ['self.soul'],
        delegate: 'partner',
        goal: 'soul',
        protected: true,
        recurring: true,
        day: norm.day,
        start: norm.start,
        end: norm.end
      };
    }

    if (/школ|олимпиад|дет[иямь]|ребен|ребён|сын|доч|урок|сказк|круж|вуз|мгу|school|olympiad|kid|children|son|daughter|tale/i.test(low)) {
      const byPartner = /муж|супруг|папа|отвез|husband|spouse|drives/i.test(low);
      const isWisdomTales = /сказк|мудрост|юпитер|tale/i.test(low);
      return {
        pillar: 'family.kids',
        synergyPillars: isWisdomTales ? ['self.path', 'work.projects'] : [],
        delegate: byPartner ? 'partner' : 'me',
        goal: 'mind',
        protected: sched.day === 'SAT' || sched.day === 'SUN',
        recurring: /вечер.*сказк|еженед|weekly/i.test(low),
        ...sched
      };
    }

    if (/совет семь|с мужем|муж|супруг|семейн.*бюджет|дом.*быт|family council|with husband|spouse/i.test(low)) {
      const d = sched.day === 'FLEX' ? 'TUE' : sched.day;
      const norm = normalizeInterval(d, sched.start || '19:00', '', 60);
      return {
        pillar: 'family.council',
        synergyPillars: /бюджет|поездк|капитал|budget|trip/i.test(low) ? ['work.income'] : [],
        delegate: 'partner',
        goal: 'path',
        protected: true,
        recurring: /совет семь|family council/i.test(low),
        day: norm.day,
        start: norm.start,
        end: norm.end
      };
    }

    if (/тишин|наедине|личн.*молитв|уединен|путев.*дневник|самолет|самолёт|quiet|solitude|solo.*hour|flight/i.test(low)) {
      return {
        pillar: 'self.soul',
        synergyPillars: [],
        delegate: 'me',
        goal: 'soul',
        protected: true,
        recurring: false,
        ...sched
      };
    }

    if (/чекап|врач|анализ|сон|зарядк|спорт|йог|здоровь|checkup|doctor|sleep|workout|vitality/i.test(low)) {
      return {
        pillar: 'self.body',
        synergyPillars: [],
        delegate: 'me',
        goal: 'body',
        protected: true,
        recurring: false,
        ...sched
      };
    }

    if (/глав.*книг|диссертац|dba|личн.*учеб|личн.*курс|английск|книг|keynote|book chapter|english|reading/i.test(low)) {
      return {
        pillar: 'self.mind',
        synergyPillars: /книг|dba|выступлен|keynote/i.test(low) ? ['work.impact'] : [],
        delegate: 'me',
        goal: 'mind',
        protected: false,
        recurring: false,
        ...sched
      };
    }

    if (/грант|пфки|выручк|прибыл|смет|оплат|доход|grant|revenue|profit|budget draft/i.test(low)) {
      const useAi = /ии|агент|черновик|ai|agent|draft/i.test(low);
      return {
        pillar: 'work.income',
        synergyPillars: ['family.council'],
        delegate: useAi ? 'ai' : 'me',
        goal: 'path',
        protected: false,
        recurring: false,
        ...sched
      };
    }

    if (/брикс|инди|банастхали|письм.*намерен|нко|репозитор|форум|brics|india|banasthali|letter of intent|\bloi\b|ngo/i.test(low)) {
      return {
        pillar: 'work.impact',
        synergyPillars: ['self.path'],
        delegate: 'me',
        goal: 'mind',
        protected: false,
        recurring: false,
        ...sched
      };
    }

    if (/ии|агент|сводк|чат.*продав|отдел|бот|ai|agent|brief|digest|sales/i.test(low)) {
      return {
        pillar: 'work.team',
        synergyPillars: [],
        delegate: 'ai',
        goal: 'path',
        protected: false,
        recurring: false,
        ...sched
      };
    }

    return {
      pillar: 'work.projects',
      synergyPillars: [],
      delegate: 'me',
      goal: 'path',
      protected: false,
      recurring: false,
      ...sched
    };
  }

  /**
   * Parses messy chat/voice input into structured items at their REAL extracted times
   * so any time clashes and cross-contour synergies light up transparently on the canvas!
   */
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

      // Deduplicate only exact same-pillar same-time duplicate ritual (e.g., Sunday temple already on canvas)
      if (normNew.startMin !== null) {
        const exactSamePillarSlot = [...existingItems, ...added].some((it) => {
          if (it.done || it.pillar !== meta.pillar || it.day !== normNew.day) return false;
          const n = normalizeInterval(it.day, it.start, it.end);
          return n.startMin === normNew.startMin && n.endMin === normNew.endMin;
        });
        if (exactSamePillarSlot) {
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
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function formatIcsLocalDateTime(year, month, day, hhmm) {
    const [hh, mm] = hhmm.split(':');
    const y = String(year).padStart(4, '0');
    const m = String(month).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function generateIcsContent(items, lang = 'ru', ownerName = 'Lady Zi', refDate = new Date()) {
    const t = I18N[lang] || I18N.ru;
    const base = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const jsDay = base.getDay();
    const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday);

    const dayIndexMap = { MON: 0, TUE: 1, WED: 2, THU: 3, FRI: 4, SAT: 5, SUN: 6 };
    const stamp = '20261111T080000Z';

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Jupiter Group//Lady Zi Unified Canvas v4.0//RU',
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
      const yr = evDate.getFullYear();
      const mo = evDate.getMonth() + 1;
      const da = evDate.getDate();

      const contourKey = it.pillar.split('.')[0];
      const prefix = t.contourShort[contourKey] || 'Lady Zi';
      const title = lang === 'en' ? it.en : it.ru;
      const note = lang === 'en' ? it.noteEn || it.noteRu || '' : it.noteRu || it.noteEn || '';
      const goalTxt = t.goalShort[it.goal] || '';

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${escapeIcsText(it.id)}@lady-zi.jupiter`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART:${formatIcsLocalDateTime(yr, mo, da, norm.start)}`);
      lines.push(`DTEND:${formatIcsLocalDateTime(yr, mo, da, norm.end)}`);
      lines.push(`SUMMARY:${escapeIcsText(`[${prefix}] ${title}`)}`);
      lines.push(`DESCRIPTION:${escapeIcsText([goalTxt, note].filter(Boolean).join(' — '))}`);
      if (it.recurring) {
        lines.push('RRULE:FREQ=WEEKLY');
      }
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
    if (!rawProfile || typeof rawProfile !== 'object') {
      return structuredClone(fallbackPreset);
    }
    const items = Array.isArray(rawProfile.items)
      ? rawProfile.items.map(sanitizeItem).filter(Boolean).slice(0, 200)
      : structuredClone(fallbackPreset.items);

    const strategyGoals = ALLOWED_GOALS.map((gid) => {
      const fb = fallbackPreset.strategyGoals.find((g) => g.id === gid);
      const src = Array.isArray(rawProfile.strategyGoals)
        ? rawProfile.strategyGoals.find((g) => g && g.id === gid)
        : null;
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
      version: 4,
      lang: 'ru',
      activeProfileId: 'brics_zinaida',
      timelineView: 'grid',
      diagAnswers: { q_ai: 4, q_strategy: 4, q_soul: 4, q_care: 4, q_income: 4 },
      profiles
    };
  }

  function validateImportedState(rawObj) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    const presets = buildProfilePresets();
    const base = buildDefaultAppState();

    if (rawObj.lang === 'en' || rawObj.lang === 'ru') {
      base.lang = rawObj.lang;
    }
    if (rawObj.timelineView === 'list' || rawObj.timelineView === 'grid') {
      base.timelineView = rawObj.timelineView;
    }
    if (rawObj.activeProfileId && presets[rawObj.activeProfileId]) {
      base.activeProfileId = rawObj.activeProfileId;
    }
    if (rawObj.diagAnswers && typeof rawObj.diagAnswers === 'object') {
      for (const qk of ['q_ai', 'q_strategy', 'q_soul', 'q_care', 'q_income']) {
        const v = Number(rawObj.diagAnswers[qk]);
        if (v >= 1 && v <= 4) base.diagAnswers[qk] = Math.round(v);
      }
    }

    if (rawObj.profiles && typeof rawObj.profiles === 'object') {
      for (const key of Object.keys(presets)) {
        if (rawObj.profiles[key]) {
          base.profiles[key] = sanitizeProfileData(rawObj.profiles[key], presets[key]);
        }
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
    rolloverWeekItems,
    generateIcsContent,
    validateImportedState,
    buildDefaultAppState
  };

  if (typeof window !== 'undefined') {
    window.LADY_ZI_ENGINE = ENGINE;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ENGINE;
  }

  if (typeof document === 'undefined') {
    return;
  }

  /* ========================================================================
     2. Browser UI Controller: Unified Living Canvas & Interactive Spotlight
     ======================================================================== */

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = validateImportedState(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch (_) {
      // Ignore storage read errors in private/restricted modes
    }
    return buildDefaultAppState();
  }

  let state = loadState();
  let activeLens = 'all';
  let hoverTrace = null;
  let searchQuery = '';
  let statusFilter = 'all';
  let currentShareContext = { taskText: '', slotLabel: '', scenario: 'partner' };
  let lastParsedBatch = null;
  let lastStatusBuilder = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore quota errors
    }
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
    if (pillarKey.startsWith('work.')) {
      return raw[prof.workMode] || raw.business;
    }
    return raw;
  }

  function formatSlotBadge(item) {
    const t = getT();
    const dShort = t.daysShort[item.day] || item.day;
    if (item.day === 'FLEX' || !item.start) return dShort;
    return item.end ? `${dShort} ${item.start}–${item.end}` : `${dShort} ${item.start}`;
  }

  function announceStatus(msgOrFn) {
    if (typeof msgOrFn === 'function') {
      lastStatusBuilder = msgOrFn;
    } else {
      lastStatusBuilder = () => String(msgOrFn || '');
    }
    const el = document.getElementById('liveStatus');
    if (el) el.textContent = lastStatusBuilder(getT());
  }

  /* ------------------------------------------------------------------------
     Theme Override (`modern-web-guidance`: `dark-mode-toggle`)
     ------------------------------------------------------------------------ */
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const sysDarkMql = window.matchMedia('(prefers-color-scheme: dark)');

  function applyStoredScheme(val) {
    metaColorScheme.content = val === 'light' || val === 'dark' ? val : 'light dark';
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    let stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch (_) {
      stored = null;
    }
    const currentRendered =
      stored === 'light' || stored === 'dark' ? stored : sysDarkMql.matches ? 'dark' : 'light';
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    const currentSys = sysDarkMql.matches ? 'dark' : 'light';

    try {
      if (target === currentSys) {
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

  /* ------------------------------------------------------------------------
     Dialog Light-Dismiss Fallback (`modern-web-guidance`: `dialog`)
     ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
     Spotlight DOM Painting (Fast Class Updates Without Rebuilding DOM on Hover)
     ------------------------------------------------------------------------ */
  function applySpotlightClasses() {
    const prof = activeProfile();
    const mainEl = document.getElementById('mainCanvas');
    const spot = evaluateCanvasSpotlight(prof.items, activeLens, hoverTrace);

    mainEl.classList.toggle('has-spotlight', spot.active);

    const litClass =
      spot.mode === 'conflict'
        ? 'is-lit-conflict'
        : spot.mode === 'synergy'
          ? 'is-lit-synergy'
          : 'is-lit';

    const clearLit = (el) => {
      el.classList.remove('is-lit', 'is-lit-conflict', 'is-lit-synergy', 'is-dimmed');
    };

    for (const el of mainEl.querySelectorAll('[data-goal-card]')) {
      clearLit(el);
      if (spot.active) {
        const gid = el.getAttribute('data-goal-card');
        el.classList.add(spot.litGoalIds.has(gid) ? litClass : 'is-dimmed');
      }
    }

    for (const el of mainEl.querySelectorAll('[data-pillar-card]')) {
      clearLit(el);
      if (spot.active) {
        const pk = el.getAttribute('data-pillar-card');
        el.classList.add(spot.litPillarKeys.has(pk) ? litClass : 'is-dimmed');
      }
    }

    for (const el of mainEl.querySelectorAll('[data-item-id]')) {
      clearLit(el);
      if (spot.active) {
        const iid = el.getAttribute('data-item-id');
        el.classList.add(spot.litItemIds.has(iid) ? litClass : 'is-dimmed');
      }
    }

    // Update lens buttons aria-pressed & banner
    const t = getT();
    for (const btn of document.querySelectorAll('[data-lens]')) {
      const lVal = btn.getAttribute('data-lens');
      btn.setAttribute('aria-pressed', String(lVal === activeLens));
    }

    const resetBtn = document.getElementById('lensResetBtn');
    const bannerEl = document.getElementById('activeLensBanner');
    if (activeLens !== 'all') {
      resetBtn.hidden = false;
      const lensName = t.lensLabels[activeLens] || activeLens;
      const pinnedSpot = evaluateCanvasSpotlight(prof.items, activeLens, null);
      bannerEl.hidden = false;
      bannerEl.textContent = t.activeLensBanner(lensName, pinnedSpot.totalLitCount);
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

  /* ------------------------------------------------------------------------
     Section Renderers
     ------------------------------------------------------------------------ */
  function calcContourPct(prefix) {
    const list = activeProfile().items.filter((i) => i.pillar.startsWith(prefix));
    if (list.length === 0) return 0;
    const doneCount = list.filter((i) => i.done).length;
    return Math.round((doneCount / list.length) * 100);
  }

  function renderHeaderAndRadar() {
    const t = getT();
    const prof = activeProfile();
    const ownerName = state.lang === 'en' ? prof.ownerEn : prof.ownerRu;

    document.documentElement.lang = state.lang;
    document.getElementById('headerBadge').textContent = t.headerBadge;
    document.getElementById('headerSubtitle').textContent = t.headerSubtitle;
    document.getElementById('profileBtnLabel').textContent = `${t.profileBtnPrefix} ${ownerName}`;
    document.getElementById('addBtnLabel').textContent = t.addBtnLabel;
    document.getElementById('advisorBtnLabel').textContent = t.advisorBtnLabel;
    document.getElementById('bricsBtnLabel').textContent = t.bricsBtnLabel;
    document.getElementById('langBtn').textContent = t.langSwitchTo;
    document.getElementById('themeDarkLabel').textContent = t.themeSwitchDark;
    document.getElementById('themeLightLabel').textContent = t.themeSwitchLight;

    document.getElementById('canvasJumpNav').setAttribute('aria-label', t.jumpNavLabel);
    document.getElementById('jumpRadarLink').textContent = t.jumpRadar;
    document.getElementById('jumpStrategyLink').textContent = t.jumpStrategy;
    document.getElementById('jumpWeekLink').textContent = t.jumpWeek;
    document.getElementById('jumpContoursLink').textContent = t.jumpContours;
    document.getElementById('jumpGrantsLink').textContent = t.jumpGrants;
    document.getElementById('jumpIndexLink').textContent = t.jumpIndex;

    document.getElementById('radarTitle').textContent = t.radarTitle;
    document.getElementById('radarSub').textContent = t.radarSub;
    document.getElementById('lensResetBtn').textContent = t.lensResetBtn;

    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
    const { redCount, yellowCount, greenCount } = computePillarTrafficLights(prof.items, conflictIds);
    const synergyCount = prof.items.filter((i) => getItemSynergies(i).length > 0).length;
    const sPct = calcContourPct('self.');
    const fPct = calcContourPct('family.');
    const wPct = calcContourPct('work.');
    const reclaimed = computeReclaimedHours(prof.items, prof.bonusHours);

    // Signal Card 1: Conflicts
    const sigConfBtn = document.getElementById('sigBtnConflicts');
    sigConfBtn.classList.toggle('has-clashes', conflicts.length > 0);
    sigConfBtn.classList.toggle('is-clear', conflicts.length === 0);
    document.getElementById('sigConflictsTitle').textContent = t.sigConflictsTitle;
    document.getElementById('sigConflictsBadge').textContent = conflicts.length > 0 ? `${conflicts.length} ⚡` : '✓';
    document.getElementById('sigConflictsVal').textContent =
      conflicts.length > 0 ? t.sigConflictsActive(conflicts.length) : t.sigConflictsClear;
    document.getElementById('sigConflictsHint').textContent =
      conflicts.length > 0 ? t.sigConflictsHintActive : t.sigConflictsHintClear;

    // Signal Card 2: Blindspots Traffic Light
    const sigBlindBtn = document.getElementById('sigBtnBlindspots');
    sigBlindBtn.classList.toggle('has-red', redCount > 0 || yellowCount > 0);
    document.getElementById('sigBlindspotsTitle').textContent = t.sigBlindspotsTitle;
    document.getElementById('sigBlindspotsVal').textContent = t.sigBlindspotsStat(redCount, yellowCount, greenCount);
    document.getElementById('sigBlindspotsHint').textContent = t.sigBlindspotsHint;

    // Signal Card 3: Synergies
    document.getElementById('sigSynergyTitle').textContent = t.sigSynergyTitle;
    document.getElementById('sigSynergyVal').textContent = t.sigSynergyStat(synergyCount);
    document.getElementById('sigSynergyHint').textContent = t.sigSynergyHint;

    // Signal Card 4: Balance & AI
    document.getElementById('sigBalanceTitle').textContent = t.sigBalanceTitle;
    document.getElementById('sigBalanceVal').textContent = t.sigBalanceStat(sPct, fPct, wPct);
    document.getElementById('sigBalanceHint').textContent = t.sigBalanceHint(reclaimed);

    // Lens Strip Labels
    document.getElementById('lensGroupGoalsLabel').textContent = t.lensGroupGoals;
    document.getElementById('lensGroupActorsLabel').textContent = t.lensGroupActors;
    document.getElementById('lensGoalSoul').textContent = t.lensLabels['goal:soul'];
    document.getElementById('lensGoalMind').textContent = t.lensLabels['goal:mind'];
    document.getElementById('lensGoalBody').textContent = t.lensLabels['goal:body'];
    document.getElementById('lensGoalPath').textContent = t.lensLabels['goal:path'];
    document.getElementById('lensActorMe').textContent = t.lensLabels['actor:me'];
    document.getElementById('lensActorPartner').textContent = t.lensLabels['actor:partner'];
    document.getElementById('lensActorKids').textContent = t.lensLabels['actor:kids'];
    document.getElementById('lensActorCare').textContent = t.lensLabels['actor:caregiver'];
    document.getElementById('lensActorAi').textContent = t.lensLabels['actor:ai'];

    // Search & Status Filter
    document.getElementById('searchLabel').textContent = t.searchLabel;
    document.getElementById('searchInput').placeholder = t.searchPlaceholder;
    document.getElementById('fltAllLbl').textContent = t.filterAll;
    document.getElementById('fltActiveLbl').textContent = t.filterActive;
    document.getElementById('fltDoneLbl').textContent = t.filterDone;
    document.getElementById('fltRitualsLbl').textContent = t.filterRituals;

    // Print Sheet Header
    document.getElementById('printTitle').textContent = `Lady Zi — ${ownerName}`;
    document.getElementById('printSubtitle').textContent = `${t.sigBalanceStat(sPct, fPct, wPct)} · ${t.sigBalanceHint(reclaimed)}`;
    document.getElementById('footerFormula').textContent = t.footerFormula;
  }

  function renderCapturePanel() {
    const t = getT();
    document.getElementById('captureHeading').textContent = t.captureHeading;
    document.getElementById('captureSub').textContent = t.captureSub;
    document.getElementById('chaosLabel').textContent = t.chaosLabel;
    document.getElementById('chaosTextarea').placeholder = t.chaosPlaceholder;
    document.getElementById('voiceBtnText').textContent = t.voiceBtnText;
    document.getElementById('parseSubmitText').textContent = t.parseSubmitText;
    document.getElementById('toggleAiKeyBtn').textContent = t.aiKeyToggleBtn;
    document.getElementById('aiKeyLabel').textContent = t.aiKeyLabel;
    document.getElementById('geminiApiKeyInput').placeholder = t.aiKeyPlaceholder;

    const presetWrap = document.getElementById('presetBtnsContainer');
    presetWrap.replaceChildren();
    t.presets.forEach((pr, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-compact btn-subtle';
      b.setAttribute('data-preset', String(idx));
      b.textContent = pr.label;
      b.addEventListener('click', () => {
        document.getElementById('chaosTextarea').value = pr.text;
        document.getElementById('chaosTextarea').focus();
      });
      presetWrap.appendChild(b);
    });

    if (lastStatusBuilder) {
      document.getElementById('liveStatus').textContent = lastStatusBuilder(t);
    }

    const previewEl = document.getElementById('parsedPreview');
    if (lastParsedBatch && lastParsedBatch.length > 0) {
      const { conflictIds } = detectTimeOverlaps(activeProfile().items);
      const team = getTeamLabels();
      previewEl.hidden = false;
      previewEl.replaceChildren();
      for (const item of lastParsedBatch) {
        const chip = document.createElement('div');
        const isClash = conflictIds.has(item.id);
        chip.className = `parsed-chip${isClash ? ' is-conflict' : ''}`;
        const st = document.createElement('strong');
        st.textContent = `${getPillarMeta(item.pillar).kicker}${isClash ? ` · ${t.conflictBadge}` : ''}`;
        const txt = document.createElement('span');
        txt.textContent = state.lang === 'en' ? item.en : item.ru;
        const meta = document.createElement('span');
        meta.className = 'parsed-chip-meta';
        meta.textContent = `🗓 ${formatSlotBadge(item)} · ${team[item.delegate] || item.delegate}`;
        chip.append(st, txt, meta);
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

      const card = document.createElement('article');
      card.className = `strategy-card${g.soul ? ' is-soul' : ''}${hasClash ? ' has-conflict' : ''}`;
      card.setAttribute('data-goal-card', g.id);
      attachHoverTrace(card, { type: 'goal', goalId: g.id });

      const topBlock = document.createElement('div');
      const topLine = document.createElement('div');
      topLine.className = 'strategy-top-line';

      const kicker = document.createElement('span');
      kicker.className = 'strategy-kicker';
      kicker.textContent = state.lang === 'en' ? g.kickerEn : g.kickerRu;

      const badge = document.createElement('span');
      if (hasClash) {
        badge.className = 'traffic-pill tp-conflict';
        badge.textContent = t.conflictBadge;
      } else if (linked.length === 0) {
        badge.className = 'traffic-pill tp-red';
        badge.textContent = t.statusTraffic.red;
      } else {
        badge.className = 'traffic-pill tp-green';
        badge.textContent = t.statusTraffic.green;
      }
      topLine.append(kicker, badge);

      const members = document.createElement('div');
      members.className = 'strategy-members-badge';
      members.textContent = state.lang === 'en' ? g.membersEn : g.membersRu;

      const h3 = document.createElement('h3');
      h3.className = 'strategy-title';
      h3.textContent = state.lang === 'en' ? g.titleEn : g.titleRu;

      const p = document.createElement('p');
      p.className = 'strategy-horizon';
      p.textContent = state.lang === 'en' ? g.horizonEn : g.horizonRu;

      topBlock.append(topLine, members, h3, p);

      const footer = document.createElement('div');
      footer.className = 'strategy-footer';

      const countSpan = document.createElement('span');
      countSpan.textContent = t.linkedStepsCount(doneCnt, linked.length);

      const btnRow = document.createElement('div');
      btnRow.className = 'strategy-btn-row';

      const goalLabelForA11y = state.lang === 'en' ? g.kickerEn : g.kickerRu;
      const lensKey = `goal:${g.id}`;
      const hlBtn = document.createElement('button');
      hlBtn.type = 'button';
      hlBtn.className = 'btn btn-compact btn-subtle';
      hlBtn.setAttribute('data-lens', lensKey);
      hlBtn.setAttribute('aria-pressed', String(activeLens === lensKey));
      hlBtn.textContent = t.highlightGoalBtn;
      hlBtn.setAttribute('aria-label', `${t.highlightGoalBtn}: ${goalLabelForA11y}`);
      hlBtn.addEventListener('click', () => setLens(lensKey));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-compact btn-subtle';
      editBtn.textContent = t.editGoalBtn;
      editBtn.setAttribute('aria-label', `${t.editGoalBtn}: ${goalLabelForA11y}`);
      editBtn.addEventListener('click', () => openStrategyDialog(g.id));

      btnRow.append(hlBtn, editBtn);
      footer.append(countSpan, btnRow);

      card.append(topBlock, footer);
      grid.appendChild(card);
    }
  }

  function renderWeekSection() {
    const t = getT();
    const prof = activeProfile();
    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);

    document.getElementById('timelineTitle').textContent = t.timelineTitle;
    document.getElementById('timelineSub').textContent = t.timelineSub;
    document.getElementById('viewGridBtn').textContent = t.viewGridBtn;
    document.getElementById('viewListBtn').textContent = t.viewListBtn;
    document.getElementById('viewGridBtn').setAttribute('aria-pressed', String(state.timelineView === 'grid'));
    document.getElementById('viewListBtn').setAttribute('aria-pressed', String(state.timelineView === 'list'));
    document.getElementById('simulateConflictBtn').textContent = t.simulateBtn;
    document.getElementById('rolloverWeekBtn').textContent = t.rolloverWeekBtn;
    document.getElementById('icsExportBtn').textContent = t.icsExportBtn;
    document.getElementById('printPlanBtn').textContent = t.printPlanBtn;
    document.getElementById('resolveConflictBtn').textContent = t.resolveBtn;

    const alertBox = document.getElementById('conflictAlertBox');
    const alertList = document.getElementById('conflictAlertText');
    if (conflicts.length > 0) {
      alertBox.hidden = false;
      alertList.replaceChildren();
      for (const c of conflicts) {
        const line = document.createElement('div');
        const titles = c.items.map((it) => (state.lang === 'en' ? it.en : it.ru));
        line.textContent = t.conflictAlertMsg(t.days[c.day] || c.day, c.interval, titles);
        alertList.appendChild(line);
      }
    } else {
      alertBox.hidden = true;
      alertList.replaceChildren();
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
      const col = document.createElement('div');
      col.className = `day-col${dayHasClash ? ' day-has-conflict' : ''}`;

      const hdr = document.createElement('div');
      hdr.className = 'day-col-header';
      const dName = document.createElement('span');
      dName.textContent = t.daysShort[dayKey];
      const dCount = document.createElement('span');
      dCount.textContent = dayHasClash ? '⚡' : String(dayItems.length);
      hdr.append(dName, dCount);
      col.appendChild(hdr);

      if (dayItems.length === 0) {
        const emp = document.createElement('span');
        emp.className = 'day-col-empty';
        emp.textContent = t.emptyDaySlot;
        col.appendChild(emp);
      } else {
        for (const it of dayItems) {
          const contourKey = it.pillar.split('.')[0];
          const isClash = !it.done && conflictIds.has(it.id);
          const syns = getItemSynergies(it);

          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `week-slot-chip contour-${contourKey}${isClash ? ' is-conflict' : ''}${it.done ? ' is-done' : ''}`;
          chip.setAttribute('data-item-id', it.id);
          attachHoverTrace(chip, { type: 'item', item: it });
          chip.addEventListener('click', () => openItemDialog(it.pillar, it));

          const top = document.createElement('span');
          top.className = 'slot-chip-top';
          const timeTxt = document.createElement('span');
          timeTxt.textContent = `${it.start ? `${it.start}–${it.end}` : t.daysShort.FLEX}${it.protected ? ' 🔒' : ''}`;
          const markers = document.createElement('span');
          markers.textContent = `${isClash ? '⚡ ' : ''}${syns.length > 0 ? '✦ ' : ''}${t.contourShort[contourKey]}`;
          top.append(timeTxt, markers);

          const ttl = document.createElement('span');
          ttl.className = 'slot-chip-title';
          ttl.textContent = state.lang === 'en' ? it.en : it.ru;

          chip.append(top, ttl);
          col.appendChild(chip);
        }
      }

      weekGrid.appendChild(col);
    }

    // Chronological List View
    listEl.replaceChildren();
    const dayRank = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6, SUN: 7, FLEX: 8 };
    const sortedAll = [...prof.items].sort(
      (a, b) =>
        (dayRank[a.day] || 9) - (dayRank[b.day] || 9) ||
        (parseMinutes(a.start) ?? 9999) - (parseMinutes(b.start) ?? 9999)
    );

    for (const it of sortedAll) {
      const isClash = !it.done && conflictIds.has(it.id);
      const li = document.createElement('li');
      li.className = `timeline-row${isClash ? ' is-conflict' : ''}`;
      li.setAttribute('data-item-id', it.id);
      attachHoverTrace(li, { type: 'item', item: it });

      const left = document.createElement('span');
      left.textContent = `${formatSlotBadge(it)} · [${t.contourShort[it.pillar.split('.')[0]]}] ${state.lang === 'en' ? it.en : it.ru}`;

      const right = document.createElement('span');
      right.textContent = `${isClash ? t.conflictBadge + ' · ' : ''}${getItemSynergies(it).length > 0 ? '✦ · ' : ''}${t.goalShort[it.goal] || ''}`;

      li.append(left, right);
      listEl.appendChild(li);
    }
  }

  function matchesSearchAndStatus(item) {
    if (statusFilter === 'active' && item.done) return false;
    if (statusFilter === 'done' && !item.done) return false;
    if (statusFilter === 'rituals' && !item.recurring) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = `${item.ru} ${item.en} ${item.noteRu || ''} ${item.noteEn || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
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

      const card = document.createElement('article');
      let trafficCardCls = '';
      if (traffic === 'red') trafficCardCls = ' pillar-traffic-red';
      else if (traffic === 'conflict') trafficCardCls = ' pillar-traffic-conflict';
      else if (traffic === 'yellow' || traffic === 'overload') trafficCardCls = ' pillar-traffic-yellow';

      card.className = `pillar-card${trafficCardCls}`;
      card.setAttribute('data-pillar-card', pk);
      attachHoverTrace(card, { type: 'pillar', pillarKey: pk });

      const top = document.createElement('div');
      top.className = 'pillar-top';

      const headLeft = document.createElement('div');
      const kickerRow = document.createElement('div');
      kickerRow.className = 'pillar-kicker-row';

      const kickerSpan = document.createElement('span');
      kickerSpan.className = 'pillar-kicker';
      kickerSpan.textContent = meta.kicker;

      const tPill = document.createElement('span');
      const tpClass =
        traffic === 'red'
          ? 'tp-red'
          : traffic === 'conflict'
            ? 'tp-conflict'
            : traffic === 'yellow' || traffic === 'overload'
              ? 'tp-yellow'
              : 'tp-green';
      tPill.className = `traffic-pill ${tpClass}`;
      tPill.textContent = t.statusTraffic[traffic] || t.statusTraffic.green;

      kickerRow.append(kickerSpan, tPill);

      const h4 = document.createElement('h4');
      h4.className = 'pillar-name';
      h4.textContent = meta.name;

      const desc = document.createElement('p');
      desc.className = 'pillar-desc';
      desc.textContent = meta.desc;

      headLeft.append(kickerRow, h4, desc);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-compact btn-subtle';
      addBtn.textContent = t.quickAddCardBtn;
      addBtn.setAttribute('aria-label', `${t.quickAddCardBtn}: ${meta.name}`);
      addBtn.addEventListener('click', () => openItemDialog(pk, null));

      top.append(headLeft, addBtn);
      card.appendChild(top);

      // Prominent CTA inside neglected red spheres (0 items)
      if (allPillarItems.length === 0) {
        const ctaBox = document.createElement('div');
        ctaBox.className = 'blindspot-cta-box';
        const ctaSpan = document.createElement('span');
        ctaSpan.className = 'pillar-desc';
        ctaSpan.textContent = t.statusTraffic.red;
        const bookBtn = document.createElement('button');
        bookBtn.type = 'button';
        bookBtn.className = 'btn btn-compact btn-primary';
        bookBtn.textContent = t.fillBlindspotBtn;
        bookBtn.setAttribute('aria-label', `${t.fillBlindspotBtn}: ${meta.name}`);
        bookBtn.addEventListener('click', () => openItemDialog(pk, null));
        ctaBox.append(ctaSpan, bookBtn);
        card.appendChild(ctaBox);
      }

      if (visibleItems.length > 0) {
        const ul = document.createElement('ul');
        ul.className = 'task-list';
        ul.setAttribute('role', 'list');

        for (const item of visibleItems) {
          const isClash = !item.done && conflictIds.has(item.id);
          const syns = getItemSynergies(item);
          const titleTxt = state.lang === 'en' ? item.en : item.ru;
          const noteTxt = state.lang === 'en' ? item.noteEn || item.noteRu : item.noteRu || item.noteEn;

          const li = document.createElement('li');
          li.className = `task-item${item.done ? ' is-done' : ''}${isClash ? ' is-conflict' : ''}${syns.length > 0 ? ' has-synergy' : ''}`;
          li.setAttribute('data-item-id', item.id);
          attachHoverTrace(li, { type: 'item', item });

          const checkWrap = document.createElement('div');
          checkWrap.className = 'task-check-wrap';

          const cbId = `chk_${item.id}`;
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.id = cbId;
          cb.checked = Boolean(item.done);
          cb.addEventListener('change', () => {
            item.done = cb.checked;
            saveState();
            renderAll();
          });

          const textWrap = document.createElement('div');
          textWrap.className = 'task-text-wrap';

          const lbl = document.createElement('label');
          lbl.htmlFor = cbId;
          lbl.className = 'task-label';
          lbl.textContent = titleTxt;
          textWrap.appendChild(lbl);

          if (noteTxt) {
            const np = document.createElement('p');
            np.className = 'task-note-text';
            np.textContent = noteTxt;
            textWrap.appendChild(np);
          }

          const metaRow = document.createElement('div');
          metaRow.className = 'task-meta';

          const slotB = document.createElement('span');
          slotB.className = 'delegate-badge';
          slotB.textContent = `🗓 ${formatSlotBadge(item)}${item.protected ? ' 🔒' : ''}`;
          metaRow.appendChild(slotB);

          if (isClash) {
            const cPill = document.createElement('span');
            cPill.className = 'conflict-pill';
            cPill.textContent = t.conflictBadge;
            metaRow.appendChild(cPill);

            const resBtn = document.createElement('button');
            resBtn.type = 'button';
            resBtn.className = 'inline-resolve-btn';
            resBtn.textContent = t.resolveInlineBtn;
            resBtn.addEventListener('click', () => handleResolveClashes());
            metaRow.appendChild(resBtn);
          }

          if (syns.length > 0) {
            const synNames = syns.map((sk) => getPillarMeta(sk).kicker.split(' · ')[1] || sk).join(' + ');
            const synB = document.createElement('span');
            synB.className = 'synergy-badge';
            synB.textContent = `${t.synergyBadgePrefix} ${synNames}`;
            metaRow.appendChild(synB);
          }

          if (item.recurring) {
            const ritB = document.createElement('span');
            ritB.className = 'ritual-pill';
            ritB.textContent = t.ritualBadge;
            metaRow.appendChild(ritB);
          }

          const delB = document.createElement('span');
          delB.className = 'delegate-badge';
          delB.textContent = team[item.delegate] || item.delegate;
          metaRow.appendChild(delB);

          if (item.goal && t.goalShort[item.goal]) {
            const goalB = document.createElement('span');
            goalB.className = 'goal-link-badge';
            goalB.textContent = t.goalShort[item.goal];
            metaRow.appendChild(goalB);
          }

          textWrap.appendChild(metaRow);
          checkWrap.append(cb, textWrap);

          const actions = document.createElement('div');
          actions.className = 'task-actions';

          const makeIconGlyph = (ch) => {
            const sp = document.createElement('span');
            sp.setAttribute('aria-hidden', 'true');
            sp.textContent = ch;
            return sp;
          };

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'icon-btn';
          editBtn.appendChild(makeIconGlyph('✎'));
          editBtn.setAttribute('aria-label', `${t.editActionLabel}: ${titleTxt}`);
          editBtn.addEventListener('click', () => openItemDialog(item.pillar, item));

          const shareBtn = document.createElement('button');
          shareBtn.type = 'button';
          shareBtn.className = 'icon-btn';
          shareBtn.appendChild(makeIconGlyph('↗'));
          shareBtn.setAttribute('aria-label', `${t.shareActionLabel}: ${titleTxt}`);
          shareBtn.addEventListener('click', () => openShareModal(item));

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'icon-btn';
          delBtn.appendChild(makeIconGlyph('✕'));
          delBtn.setAttribute('aria-label', `${t.deleteActionLabel}: ${titleTxt}`);
          delBtn.addEventListener('click', () => {
            prof.items = prof.items.filter((x) => x.id !== item.id);
            saveState();
            renderAll();
          });

          actions.append(editBtn, shareBtn, delBtn);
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
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-compact btn-subtle';
      b.textContent = tpl.label;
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

    document.getElementById('pWorkTitle').textContent =
      prof.workMode === 'business' ? t.pWorkTitleBusiness : t.pWorkTitleCareer;
    document.getElementById('pWorkSub').textContent = t.pWorkSub;
    document.getElementById('modeLabelBusiness').textContent = t.modeLabelBusiness;
    document.getElementById('modeLabelCareer').textContent = t.modeLabelCareer;
    document.getElementById('modeRadioBusiness').checked = prof.workMode === 'business';
    document.getElementById('modeRadioCareer').checked = prof.workMode === 'career';
    document.getElementById('colWorkPctBadge').textContent = `${calcContourPct('work.')}%`;
    renderPillarStack('gridWork', ['work.income', 'work.team', 'work.projects', 'work.impact']);

    // Grants & BRICS Cooperation Radar
    document.getElementById('radarSectionTitle').textContent = t.radarSectionTitle;
    document.getElementById('radarSectionSub').textContent = t.radarSectionSub;
    const oppGrid = document.getElementById('opportunityGrid');
    oppGrid.replaceChildren();

    for (const opp of buildOpportunities()) {
      const card = document.createElement('article');
      card.className = 'opp-card';

      const top = document.createElement('div');
      const dl = document.createElement('div');
      dl.className = 'opp-deadline';
      dl.textContent = `🗓 ${opp.deadline}`;
      const h3 = document.createElement('h3');
      h3.className = 'opp-title';
      h3.textContent = state.lang === 'en' ? opp.enTitle : opp.ruTitle;
      const p = document.createElement('p');
      p.className = 'opp-desc';
      p.textContent = state.lang === 'en' ? opp.enDesc : opp.ruDesc;
      top.append(dl, h3, p);

      const oppTitleTxt = state.lang === 'en' ? opp.enTitle : opp.ruTitle;
      const addOppBtn = document.createElement('button');
      addOppBtn.type = 'button';
      addOppBtn.className = 'btn btn-compact btn-subtle';
      addOppBtn.textContent = `＋ ${t.radarToPlanBtn}`;
      addOppBtn.setAttribute('aria-label', `＋ ${t.radarToPlanBtn}: ${oppTitleTxt}`);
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
    const count = 5;
    const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / count;

    for (const ring of [0.25, 0.5, 0.75, 1]) {
      const poly = document.createElementNS(SVG_NS, 'polygon');
      const pts = [];
      for (let i = 0; i < count; i += 1) {
        const a = angleAt(i);
        pts.push(`${(cx + Math.cos(a) * maxR * ring).toFixed(1)},${(cy + Math.sin(a) * maxR * ring).toFixed(1)}`);
      }
      poly.setAttribute('points', pts.join(' '));
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', 'currentColor');
      poly.setAttribute('stroke-opacity', '0.18');
      svg.appendChild(poly);
    }

    for (let i = 0; i < count; i += 1) {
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
      const lx = cx + Math.cos(a) * (maxR + 24);
      const ly = cy + Math.sin(a) * (maxR + 18);
      lbl.setAttribute('x', lx.toFixed(1));
      lbl.setAttribute('y', ly.toFixed(1));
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
    dataPoly.setAttribute('fill', 'rgba(245, 158, 11, 0.28)');
    dataPoly.setAttribute('stroke', '#d97706');
    dataPoly.setAttribute('stroke-width', '2.5');
    svg.appendChild(dataPoly);
  }

  function renderIndexAndAdvisor() {
    const t = getT();
    const prof = activeProfile();
    const { conflicts, conflictIds } = detectTimeOverlaps(prof.items);
    const { statusByPillar } = computePillarTrafficLights(prof.items, conflictIds);

    document.getElementById('pIndexTitle').textContent = t.pIndexTitle;
    document.getElementById('pIndexSub').textContent = t.pIndexSub;
    document.getElementById('advisorBoxTitle').textContent = t.advisorBoxTitle;
    document.getElementById('harmonyScoreLabel').textContent = t.harmonyScoreLabel;
    document.getElementById('reclaimedHoursLabel').textContent = t.reclaimedHoursLabel;
    document.getElementById('archivedWinsLabel').textContent = t.archivedWinsLabel;

    const harmonyScore = computeHarmonyScore(prof.items, conflicts.length);
    const reclaimed = computeReclaimedHours(prof.items, prof.bonusHours);
    document.getElementById('harmonyScoreVal').textContent = `${harmonyScore} / 100`;
    document.getElementById('reclaimedHoursVal').textContent = `+${reclaimed.toFixed(1)} ${state.lang === 'en' ? 'hrs' : 'ч'}`;
    document.getElementById('archivedWinsVal').textContent = String(prof.archivedWins || 0);

    const tipsUl = document.getElementById('advisorTipsList');
    tipsUl.replaceChildren();

    const addAdvisorTip = (badgeTxt, bodyTxt, btnLabel, onClick) => {
      const li = document.createElement('li');
      li.className = 'advisor-tip-card';
      const b = document.createElement('span');
      b.className = 'advisor-tip-badge';
      b.textContent = badgeTxt;
      const p = document.createElement('p');
      p.className = 'pillar-desc';
      p.textContent = bodyTxt;
      const act = document.createElement('button');
      act.type = 'button';
      act.className = 'btn btn-compact btn-subtle';
      act.textContent = btnLabel;
      act.addEventListener('click', onClick);
      li.append(b, p, act);
      tipsUl.appendChild(li);
    };

    if (conflicts.length > 0) {
      addAdvisorTip(
        t.advisorTips.conflict.badge,
        t.advisorTips.conflict.text,
        t.advisorTips.conflict.actionLabel,
        () => handleResolveClashes()
      );
    }

    const firstRedPillar = PILLAR_KEYS.find((pk) => statusByPillar[pk] === 'red');
    if (firstRedPillar) {
      const pName = getPillarMeta(firstRedPillar).name;
      addAdvisorTip(
        t.advisorTips.blindspot.badge,
        t.advisorTips.blindspot.text(pName),
        t.advisorTips.blindspot.actionLabel,
        () => openItemDialog(firstRedPillar, null)
      );
    }

    const soloWorkItems = prof.items.filter((i) => !i.done && i.pillar.startsWith('work.') && i.delegate === 'me');
    if (soloWorkItems.length >= 1) {
      addAdvisorTip(
        t.advisorTips.overloadedMeWork.badge,
        t.advisorTips.overloadedMeWork.text,
        t.advisorTips.overloadedMeWork.actionLabel,
        () => {
          soloWorkItems[0].delegate = 'ai';
          saveState();
          renderAll();
        }
      );
    }

    const synergyItems = prof.items.filter((i) => getItemSynergies(i).length > 0);
    if (synergyItems.length > 0) {
      addAdvisorTip(
        t.advisorTips.synergyHighlight.badge,
        t.advisorTips.synergyHighlight.text(synergyItems.length),
        t.advisorTips.synergyHighlight.actionLabel,
        () => {
          activeLens = 'synergies';
          applySpotlightClasses();
          document.getElementById('contoursSection').scrollIntoView({ behavior: 'smooth' });
        }
      );
    }

    if (conflicts.length === 0 && !firstRedPillar) {
      addAdvisorTip(
        t.advisorTips.strongHarmony.badge,
        t.advisorTips.strongHarmony.text,
        t.advisorTips.strongHarmony.actionLabel,
        () => downloadIcsCalendar()
      );
    }

    // 5-Question BRICS Diagnostic & SVG Radar
    document.getElementById('diagBoxTitle').textContent = t.diagBoxTitle;
    document.getElementById('diagBoxSub').textContent = t.diagBoxSub;
    document.getElementById('diagApplyTipBtn').textContent = t.diagApplyTipBtn;
    document.getElementById('diagShareBtn').textContent = t.diagShareBtn;

    const qKeys = ['q_ai', 'q_strategy', 'q_soul', 'q_care', 'q_income'];
    const rawVals = qKeys.map((qk) => state.diagAnswers[qk] || 4);
    const totalScore = Math.round((rawVals.reduce((a, b) => a + b, 0) / 20) * 100);
    const tier =
      t.diagnostic.tiers.find((tr) => totalScore >= tr.min && totalScore <= tr.max) ||
      t.diagnostic.tiers[t.diagnostic.tiers.length - 1];

    document.getElementById('indexTotalVal').textContent = `${totalScore} / 100`;
    document.getElementById('diagLevelBadge').textContent = tier.title;
    document.getElementById('diagSummaryText').textContent = tier.summary;
    renderRadarSvg(rawVals, t.diagnostic.axes);

    const quizContainer = document.getElementById('quizContainer');
    quizContainer.replaceChildren();

    for (const q of t.diagnostic.questions) {
      const fs = document.createElement('fieldset');
      fs.className = 'diag-fieldset';
      const leg = document.createElement('legend');
      leg.className = 'diag-legend';
      leg.textContent = q.legend;
      fs.appendChild(leg);

      const optsWrap = document.createElement('div');
      optsWrap.className = 'diag-options-list';

      for (const opt of q.options) {
        const row = document.createElement('div');
        row.className = 'diag-opt-row';
        const rId = `${q.id}_${opt.val}`;
        const inp = document.createElement('input');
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
        const lbl = document.createElement('label');
        lbl.htmlFor = rId;
        lbl.textContent = opt.label;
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
      openShareModal({
        ru: `Индекс гармонии и ИИ-зрелости Lady Zi (${ownerName}): ${totalScore}/100 — ${tier.title}`,
        en: `Lady Zi BRICS Women’s AI & Harmony Index (${ownerName}): ${totalScore}/100 — ${tier.title}`,
        day: 'FLEX',
        start: '',
        end: '',
        delegate: 'partner'
      });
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

    const box = document.getElementById('qrSvgContainer');
    box.replaceChildren(svg);
  }

  function renderBricsModalContent() {
    const t = getT();
    document.getElementById('bricsDialogTitle').textContent = t.bricsDialogTitle;
    document.getElementById('bricsQuote').textContent = t.bricsQuote;
    document.getElementById('matrixCaption').textContent = t.matrixCaption;
    document.getElementById('thContour').textContent = t.thContour;
    document.getElementById('qrBoxTitle').textContent = t.qrBoxTitle;
    document.getElementById('qrBoxSub').textContent = t.qrBoxSub;
    document.getElementById('dataToolsTitle').textContent = t.dataToolsTitle;
    document.getElementById('modalIcsBtn').textContent = t.icsExportBtn;
    document.getElementById('modalPrintBtn').textContent = t.printPlanBtn;
    document.getElementById('exportJsonBtn').textContent = t.exportJsonBtn;
    document.getElementById('importJsonTriggerBtn').textContent = t.importJsonBtn;
    document.getElementById('resetDemoBtn').textContent = t.resetDemoBtn;
    document.getElementById('bricsCloseBtn').textContent = t.bricsCloseBtn;

    const tbody = document.getElementById('bricsMatrixBody');
    tbody.replaceChildren();
    for (const row of t.matrixRows) {
      const tr = document.createElement('tr');
      row.forEach((cellTxt, idx) => {
        const cell = document.createElement(idx === 0 ? 'th' : 'td');
        if (idx === 0) cell.setAttribute('scope', 'row');
        cell.textContent = cellTxt;
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    }

    const bioBox = document.getElementById('bricsBioBox');
    bioBox.replaceChildren();
    for (const line of t.bricsBio) {
      const p = document.createElement('p');
      p.textContent = line;
      bioBox.appendChild(p);
    }

    const shareUrl =
      window.location.protocol.startsWith('http') && window.location.href.length <= 52
        ? window.location.href
        : 'https://jupiter-wisdom-tales.com';
    renderQrSvg(shareUrl);
  }

  function renderAll() {
    renderHeaderAndRadar();
    renderCapturePanel();
    renderStrategySection();
    renderWeekSection();
    renderContoursAndGrants();
    renderIndexAndAdvisor();
    renderBricsModalContent();
    applySpotlightClasses();
  }

  /* ------------------------------------------------------------------------
     Modal Controllers & Interactive Handlers
     ------------------------------------------------------------------------ */
  function openItemDialog(defaultPillar = 'self.mind', editItem = null) {
    const t = getT();
    const team = getTeamLabels();

    document.getElementById('itemDialogTitle').textContent = editItem ? t.itemDialogEditTitle : t.itemDialogAddTitle;
    document.getElementById('addTitleLabel').textContent = t.addTitleLabel;
    document.getElementById('addNoteLabel').textContent = t.addNoteLabel;
    document.getElementById('addNoteInput').placeholder = t.addNotePlaceholder;
    document.getElementById('addPillarLabel').textContent = t.addPillarLabel;
    document.getElementById('addSynergyLegend').textContent = t.addSynergyLegend;
    document.getElementById('addDayLabel').textContent = t.addDayLabel;
    document.getElementById('addStartLabel').textContent = t.addStartLabel;
    document.getElementById('addEndLabel').textContent = t.addEndLabel;
    document.getElementById('addGoalLabel').textContent = t.addGoalLabel;
    document.getElementById('addRecurringLabel').textContent = t.addRecurringLabel;
    document.getElementById('addProtectedLabel').textContent = t.addProtectedLabel;
    document.getElementById('addDelegateLegend').textContent = t.addDelegateLegend;
    document.getElementById('cancelItemBtn').textContent = t.cancelBtn;
    document.getElementById('saveItemBtn').textContent = t.saveItemBtn;

    const pSel = document.getElementById('addPillarSelect');
    pSel.replaceChildren();
    for (const pk of PILLAR_KEYS) {
      const opt = document.createElement('option');
      opt.value = pk;
      const pm = getPillarMeta(pk);
      opt.textContent = `${pm.kicker} — ${pm.name}`;
      pSel.appendChild(opt);
    }

    const gSel = document.getElementById('addGoalSelect');
    gSel.replaceChildren();
    for (const gid of ALLOWED_GOALS) {
      const opt = document.createElement('option');
      opt.value = gid;
      opt.textContent = t.goalShort[gid];
      gSel.appendChild(opt);
    }

    const dSel = document.getElementById('addDaySelect');
    dSel.replaceChildren();
    for (const dk of DAYS) {
      const opt = document.createElement('option');
      opt.value = dk;
      opt.textContent = t.days[dk];
      dSel.appendChild(opt);
    }

    const currentSyns = editItem ? getItemSynergies(editItem) : [];
    const synWrap = document.getElementById('addSynergyGroup');
    synWrap.replaceChildren();
    for (const sOpt of t.synergyOptions) {
      const row = document.createElement('div');
      row.className = 'radio-row';
      const cid = `syn_chk_${sOpt.val.replace('.', '_')}`;
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = cid;
      cb.name = 'synergy_pillars';
      cb.value = sOpt.val;
      cb.checked = currentSyns.includes(sOpt.val);
      const lbl = document.createElement('label');
      lbl.htmlFor = cid;
      lbl.textContent = sOpt.label;
      row.append(cb, lbl);
      synWrap.appendChild(row);
    }

    const delWrap = document.getElementById('addDelegateRadios');
    delWrap.replaceChildren();
    const selDel = editItem ? editItem.delegate : defaultPillar.startsWith('work.') ? 'ai' : 'me';
    for (const dk of ALLOWED_DELEGATES) {
      const row = document.createElement('div');
      row.className = 'radio-row';
      const rid = `del_rad_${dk}`;
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = 'delegate';
      r.id = rid;
      r.value = dk;
      r.checked = dk === selDel;
      const lbl = document.createElement('label');
      lbl.htmlFor = rid;
      lbl.textContent = team[dk] || dk;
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
    gSel.value = editItem ? editItem.goal : defaultPillar.includes('soul') || defaultPillar.includes('traditions') ? 'soul' : defaultPillar.includes('mind') || defaultPillar.includes('kids') ? 'mind' : defaultPillar.includes('body') || defaultPillar.includes('parents') ? 'body' : 'path';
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
    const prof = activeProfile();
    const goal = prof.strategyGoals.find((g) => g.id === goalId);
    if (!goal) return;

    document.getElementById('strategyDialogTitle').textContent = t.strategyDialogTitle;
    document.getElementById('editGoalTitleLabel').textContent = t.editGoalTitleLabel;
    document.getElementById('editGoalMembersLabel').textContent = t.editGoalMembersLabel;
    document.getElementById('editGoalHorizonLabel').textContent = t.editGoalHorizonLabel;
    document.getElementById('cancelStrategyBtn').textContent = t.cancelBtn;
    document.getElementById('saveStrategyBtn').textContent = t.saveStrategyBtn;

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

    document.getElementById('profileDialogTitle').textContent = t.profileDialogTitle;
    document.getElementById('profileSelectLegend').textContent = t.profileSelectLegend;
    document.getElementById('profileOwnerLabel').textContent = t.profileOwnerLabel;
    document.getElementById('profilePartnerLabel').textContent = t.profilePartnerLabel;
    document.getElementById('profileKidsLabel').textContent = t.profileKidsLabel;
    document.getElementById('profileCareLabel').textContent = t.profileCareLabel;
    document.getElementById('cancelProfileBtn').textContent = t.cancelBtn;
    document.getElementById('profileSaveBtn').textContent = t.profileSaveBtn;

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
      const row = document.createElement('div');
      row.className = 'diag-opt-row';
      const rid = `prof_rad_${pid}`;
      const inp = document.createElement('input');
      inp.type = 'radio';
      inp.name = 'selected_profile';
      inp.id = rid;
      inp.value = pid;
      inp.checked = pid === state.activeProfileId;
      inp.addEventListener('change', () => fillFieldsFor(pObj));
      const lbl = document.createElement('label');
      lbl.htmlFor = rid;
      lbl.textContent = state.lang === 'en' ? presets[pid].labelEn : presets[pid].labelRu;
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

  function openShareModal(item) {
    const t = getT();
    document.getElementById('shareDialogTitle').textContent = t.shareDialogTitle;
    document.getElementById('shareScenarioLegend').textContent = t.shareScenarioLegend;
    document.getElementById('shareMsgLabel').textContent = t.shareMsgLabel;
    document.getElementById('copyShareBtn').textContent = t.copyBtn;

    const { conflictIds } = detectTimeOverlaps(activeProfile().items);
    const defaultScen = conflictIds.has(item.id)
      ? 'boundary'
      : item.delegate === 'caregiver'
        ? 'caregiver'
        : item.delegate === 'kids'
          ? 'kids'
          : item.delegate === 'ai'
            ? 'ai'
            : 'partner';

    currentShareContext = {
      taskText: state.lang === 'en' ? item.en : item.ru,
      slotLabel: formatSlotBadge(item),
      scenario: defaultScen
    };

    const wrap = document.getElementById('shareScenarioRadios');
    wrap.replaceChildren();
    for (const [scKey, scLabel] of Object.entries(t.shareScenarios)) {
      const row = document.createElement('div');
      row.className = 'radio-row';
      const rid = `scen_${scKey}`;
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = 'share_scenario';
      r.id = rid;
      r.value = scKey;
      r.checked = scKey === defaultScen;
      r.addEventListener('change', () => {
        currentShareContext.scenario = scKey;
        updateShareModalText();
      });
      const lbl = document.createElement('label');
      lbl.htmlFor = rid;
      lbl.textContent = scLabel;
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
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lady-zi-week.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    announceStatus((tr) => tr.icsDownloadedBanner);
  }

  /* ------------------------------------------------------------------------
     DOM Event Wiring
     ------------------------------------------------------------------------ */
  for (const btn of document.querySelectorAll('[data-lens]')) {
    btn.addEventListener('click', () => {
      const lVal = btn.getAttribute('data-lens');
      setLens(lVal);
    });
  }

  document.getElementById('lensResetBtn').addEventListener('click', () => {
    activeLens = 'all';
    hoverTrace = null;
    applySpotlightClasses();
  });

  document.getElementById('langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'ru' ? 'en' : 'ru';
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

  // AI Key optional drawer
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

  // Voice Input (Web Speech API)
  const voiceBtn = document.getElementById('voiceBtn');
  let recognition = null;
  let isRecording = false;

  voiceBtn.addEventListener('click', () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      announceStatus((tr) => tr.voiceUnsupported);
      return;
    }
    if (isRecording && recognition) {
      recognition.stop();
      return;
    }
    recognition = new SpeechRec();
    recognition.lang = state.lang === 'en' ? 'en-US' : 'ru-RU';
    recognition.interimResults = false;
    isRecording = true;
    voiceBtn.setAttribute('aria-pressed', 'true');
    document.getElementById('voiceBtnText').textContent = getT().voiceListening;

    recognition.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        const ta = document.getElementById('chaosTextarea');
        ta.value = ta.value ? `${ta.value}; ${transcript}` : transcript;
      }
    };
    const stopRec = () => {
      isRecording = false;
      voiceBtn.setAttribute('aria-pressed', 'false');
      document.getElementById('voiceBtnText').textContent = getT().voiceBtnText;
    };
    recognition.onerror = stopRec;
    recognition.onend = stopRec;
    recognition.start();
  });

  // Stream Triage Form Submit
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
    const hrs = computeReclaimedHours(added, 0);
    announceStatus((tr) => tr.parsedBanner(added.length, conflicts.length, hrs));
    renderAll();
  });

  // Week Controls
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
    const simId = 'sim_clash_sun';
    if (!prof.items.some((i) => i.id === simId)) {
      prof.items.unshift({
        id: simId,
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

  // Item Modal Submit & Cancel
  document.getElementById('cancelItemBtn').addEventListener('click', () => document.getElementById('itemDialog').close());

  document.getElementById('itemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titleVal = document.getElementById('addTitleInput').value.trim();
    if (titleVal.length < 2) return;

    const prof = activeProfile();
    const editId = document.getElementById('itemEditId').value;
    const pillar = document.getElementById('addPillarSelect').value;
    const goal = document.getElementById('addGoalSelect').value;
    const day = document.getElementById('addDaySelect').value;
    const start = document.getElementById('addStartInput').value;
    const end = document.getElementById('addEndInput').value;
    const norm = normalizeInterval(day, start, end);
    const noteVal = document.getElementById('addNoteInput').value.trim();
    const recurring = document.getElementById('addRecurringCheck').checked;
    const isProt = document.getElementById('addProtectedCheck').checked;
    const delRadio = document.querySelector('input[name="delegate"]:checked');
    const delegate = delRadio ? delRadio.value : 'me';

    const synergyPillars = [...document.querySelectorAll('input[name="synergy_pillars"]:checked')]
      .map((cb) => cb.value)
      .filter((pk) => pk !== pillar);

    if (editId) {
      const target = prof.items.find((x) => x.id === editId);
      if (target) {
        target.pillar = pillar;
        target.synergyPillars = synergyPillars;
        target.goal = goal;
        target.day = norm.day;
        target.start = norm.start;
        target.end = norm.end;
        target.recurring = recurring;
        target.protected = isProt;
        target.delegate = delegate;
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

  // Strategy Modal Submit & Cancel
  document.getElementById('cancelStrategyBtn').addEventListener('click', () => document.getElementById('strategyDialog').close());

  document.getElementById('strategyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const gid = document.getElementById('editGoalIdInput').value;
    const goal = activeProfile().strategyGoals.find((g) => g.id === gid);
    if (!goal) return;

    const ttl = document.getElementById('editGoalTitleInput').value.trim();
    const mem = document.getElementById('editGoalMembersInput').value.trim();
    const hor = document.getElementById('editGoalHorizonInput').value.trim();
    if (!ttl || !mem || !hor) return;

    if (state.lang === 'en') {
      goal.titleEn = ttl;
      goal.membersEn = mem;
      goal.horizonEn = hor;
    } else {
      goal.titleRu = ttl;
      goal.membersRu = mem;
      goal.horizonRu = hor;
    }

    saveState();
    document.getElementById('strategyDialog').close();
    renderAll();
  });

  // Profile Modal Submit & Cancel
  document.getElementById('cancelProfileBtn').addEventListener('click', () => document.getElementById('profileDialog').close());

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = document.querySelector('input[name="selected_profile"]:checked');
    if (sel && state.profiles[sel.value]) {
      state.activeProfileId = sel.value;
    }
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
    saveState();
    document.getElementById('profileDialog').close();
    renderAll();
  });

  // Share Copy Button
  document.getElementById('copyShareBtn').addEventListener('click', async () => {
    const txt = document.getElementById('shareMsgText').value;
    const btn = document.getElementById('copyShareBtn');
    try {
      await navigator.clipboard.writeText(txt);
      btn.textContent = getT().copiedBtn;
      setTimeout(() => {
        btn.textContent = getT().copyBtn;
      }, 1800);
    } catch (_) {}
  });

  // JSON Backup Export & Validated Import
  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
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
      const rawText = await file.text();
      const validated = validateImportedState(JSON.parse(rawText));
      if (validated) {
        state = validated;
        activeLens = 'all';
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
      saveState();
      renderAll();
      document.getElementById('bricsDialog').close();
    }
  });

  // Keyboard Shortcuts (`n` -> Add Step, `/` -> Focus Search, `Escape` -> Clear Lens)
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return;
    }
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

  // Service Worker Registration (Offline PWA)
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Initial Paint
  renderAll();
})();
