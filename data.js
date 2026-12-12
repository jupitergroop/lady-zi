(() => {
  'use strict';

  const PILLAR_KEYS = [
    'self.body', 'self.mind', 'self.soul', 'self.path',
    'family.council', 'family.traditions', 'family.kids', 'family.parents',
    'work.income', 'work.team', 'work.projects', 'work.impact'
  ];

  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'FLEX'];

  const SUBSCRIPTION_PLANS = {
    yearly: {
      id: 'yearly',
      trialDays: 7,
      priceRu: '1 290 ₽ / год',
      perMonthRu: '107 ₽/мес · выгода 28%',
      priceEn: '$14.90 / year',
      perMonthEn: '$1.24/mo · save 38%'
    },
    monthly: {
      id: 'monthly',
      trialDays: 7,
      priceRu: '149 ₽ / мес',
      perMonthRu: 'СБП / карта РФ · отмена в 1 тап',
      priceEn: '$1.99 / month',
      perMonthEn: 'Cancel anytime in 1 tap'
    }
  };

  const wp = (kicker, bName, bDesc, cName, cDesc) => ({
    business: { kicker, name: bName, desc: bDesc },
    career: { kicker, name: cName, desc: cDesc }
  });
  const opts = (pairs) => pairs.map(([val, label]) => ({ val, label }));
  const vc = (id, badge, title, scenario, task) => ({ id, badge, title, scenario, task });
  const fqb = (label, pillar, synergyPillars, day, start, end, delegate, title) => ({ label, pillar, synergyPillars, day, start, end, delegate, recurring: true, title });
  const dq = (id, legend, a, b, c, d) => ({ id, legend, options: [a, b, c, d].map((label, i) => ({ val: i + 1, label })) });
  const tier = (min, max, title, summary, recPillar, recText) => ({ min, max, title, summary, recPillar, recText });
  const pl = (kicker, name, desc, soul = false) => (soul ? { kicker, name, desc, soul } : { kicker, name, desc });

  const I18N = {
    ru: {
      appName: 'Lady Zi',
      headerBadge: 'Бережный баланс женщины и семьи',
      headerSubtitle: 'Я · Семья · Дело — в едином живом ритме (автор: Зинаида Юпитер, DBA)',
      menuBtnLabel: 'Меню',
      onbHeaderBtn: 'Настроить под себя',
      paywallBtnFree: 'Plus · 7 дней 0 ₽',
      paywallBtnActive: 'Plus активен',
      profileBtnPrefix: 'Профиль:',
      addBtnLabel: 'Шаг',
      advisorBtnLabel: 'Индекс БРИКС',
      bricsBtnLabel: 'Паспорт и QR',
      brandbookBtnLabel: 'Брендбук',
      langSwitchTo: 'English',
      palettes: { rose: 'Палитра: Пион', sage: 'Палитра: Шалфей', lavender: 'Палитра: Лаванда' },
      themeSwitchDark: 'Ночная тема',
      themeSwitchLight: 'Дневная тема',

      jumpNavLabel: 'Навигация по пространству',
      jumpRitual: 'Сегодня',
      jumpWeek: 'Неделя',
      jumpContours: 'Три сферы',
      jumpStrategy: 'Стратегия «Мы»',
      jumpRadar: 'Подсветка связей',
      jumpGrants: 'Окна БРИКС+',
      jumpIndex: 'Индекс гармонии',

      mobNavAria: 'Быстрый доступ',
      mobNavRitual: 'Сегодня',
      mobNavWeek: 'Неделя',
      mobNavContours: 'Баланс',
      mobNavPlusFree: 'Plus · 149 ₽',
      mobNavPlusActive: 'Plus',

      ritualKicker: 'Утренний настрой · 60 секунд тишины и ясности',
      ritualEveningKicker: 'Вечерний выдох · отпускаем день без вины',
      ritualModeMorning: 'Утро · настрой',
      ritualModeEvening: 'Вечер · выдох',
      gentleDaysLabel: (n) => `Бережных дней: ${n}`,
      ritualGreeting: (fn) => `${fn}, как ты чувствуешь себя сегодня?`,
      ritualEveningGreeting: (fn) => `${fn}, выдохни — день позади, ты сделала достаточно`,
      ritualSub: 'Отметь свой ритм и волну цикла, коснись живой сферы — сниму лишнее и соберу три спокойные опоры дня.',
      ritualEveningSub: 'Оставь дела на полотне до утра, подыши со сферой 30 секунд и подари тёплый вопрос близким.',
      energyLegend: 'Твоё состояние:',
      energyLow: 'Мало сил · бережём меня',
      energySteady: 'Ровный ритм',
      energyHigh: 'На подъёме · творю',

      cycleLegend: 'Волна цикла:',
      cyclePhases: { rise: 'Подъём', peak: 'Расцвет', sensitive: 'Чуткость', rest: 'Дни тишины' },
      cycleNotes: {
        rise: 'Волна подъёма: лёгкость для свежих замыслов и учёбы.',
        peak: 'Волна расцвета: максимум тепла для встреч и переговоров.',
        sensitive: 'Фаза чуткости: бережём нервную систему от вечерних авралов.',
        rest: 'Дни тишины: режим бережности к телу, сну и нагрузке.'
      },
      protectLoadBtn: 'Разгрузить накладку бережно',

      breathIdleBtn: 'Экстренный выдох · 30 сек',
      breathStopBtn: 'Остановить дыхание',
      breathInhalePrompt: (sec, step) => `Вдох носом… ${sec} с (${step}/3)`,
      breathExhalePrompt: (sec, step) => `Плавный длинный выдох… ${sec} с (${step}/3)`,
      breathDoneBanner: 'Пульс замедлился. +1 бережный день в твоей копилке.',

      closeDayBtn: 'Отпустить день до утра (+1 в копилку)',
      closeDayDoneBtn: 'День бережно отпущен до утра',
      dayClosedBanner: 'День закрыт без чувства вины. +1 бережный день в копилке.',
      gentleDayAddedBanner: (n) => `Копилка заботы пополнилась: бережных дней — ${n}.`,

      restoreAnchors: {
        tea: '15 минут тишины с тёплым чаем без телефона',
        walk: '15 минут неспешной прогулки на воздухе',
        bath: 'тёплая ванна и сон на 40 минут раньше',
        book: '15 минут с любимой книгой или молитвой'
      },
      memoryLine: (team, rest) => `Бережно помню о тебе: ${team} · якорь восстановления — ${rest}.`,
      eveningEmpathy: 'день завершён — сними с плеч всё, что не успелось. Дела ждут утра на полотне, а сейчас время тепла и сна.',

      ritualTriggersLabel: 'Или выбери готовую мысль в одно касание:',
      ritualTriggers: [
        { label: 'Всё в голове, устала', text: 'Устала держать всё в голове одна: ужин, школа детей и рабочие чаты — нужен тихий вечер' },
        { label: 'Тревожно за детей', text: 'В школьном чате суета про уроки и субботу 18:30; хочу поддержать детей тепло' },
        { label: 'Работа и дом столкнулись', text: 'В четверг в 15:30 рабочий звонок поверх семейного дела; развести график и попросить мужа с ужином' }
      ],
      writeToggleLabel: 'Написать текстом вместо голоса',
      ritualInputLabel: 'Выговорись или напиши за 60 секунд:',
      ritualPlaceholder: 'Напиши всё, что тревожит: усталость, дети, ужин, чаты…',
      ritualVoiceBtn: 'Выговориться · 60 сек',
      ritualVoiceListening: 'Слушаю бережно… говори',
      ritualVoiceHint: 'Коснись сферы и расскажи, что тревожит',
      ritualSubmitBtn: 'Разгрузить голову и собрать день',
      ritualCoachBadgeLow: 'Бережная защита ресурса',
      ritualCoachBadgeSteady: 'Спокойный устойчивый ритм',
      ritualCoachBadgeHigh: 'Созидание без выгорания',
      ritualFocusTitles: { self: 'Для себя · Я', family: 'Тепло дома · Мы', work: 'В деле · с ИИ' },
      ritualSosBtn: 'Тёплая весточка мужу',
      ritualPersonalizeBtn: 'Настроить под мою семью',

      coachDefaults: {
        low: {
          empathy: 'выдохни бережно — ты не обязана тащить всё одна. Сбереги сон и тепло: быт делим с близкими, рутину отдаём ИИ.',
          self: '25 минут тишины с тёплым чаем и сон пораньше.',
          family: 'Попросить мужа подхватить ужин и побыть в тишине вдвоём.',
          work: 'Одно главное решение дня, сводки поручить ИИ.'
        },
        steady: {
          empathy: 'ты в устойчивом ритме. Держим фокус на трёх опорах дня — остальное сохранено на полотне.',
          self: 'Личный час восстановления — прогулка, книга или тишина.',
          family: 'Тёплый вечерний разговор с близкими без быта.',
          work: 'Ключевой шаг недели и разведение накладок с семьёй.'
        },
        high: {
          empathy: 'светлая энергия. Направь волну в главный проект, сохранив уютный вечер для семьи.',
          self: 'Записать свежую идею на волне вдохновения.',
          family: 'Поделиться радостью дня за ужином и наметить выходной.',
          work: 'Смелый шаг в проекте, подготовка — на ИИ.'
        }
      },

      sparksTitle: 'Тёплый вопрос вечера · близость за 1 минуту',
      nextSparkBtn: 'Другой вопрос',
      sparkPartnerBadge: 'Мужу · без быта',
      sparkKidsBadge: 'Ребёнку · по душам',
      sparkSendPartnerBtn: 'Отправить мужу',
      sparkSendKidsBtn: 'Отправить ребёнку',
      storyQuickBtn: 'Открытка ритма (.png)',
      connectionSparks: {
        partner: [
          'За какой момент недели ты похвалил себя — и как мне теплее всего согреть тебя вечером?',
          'Если бы в выходные у нас было два тихих часа вдвоём без телефонов — чего бы тебе хотелось?',
          'Какой наш общий момент недавно дал тебе больше всего спокойствия и опоры?',
          'О чём ты тихо мечтаешь на этот год, где я могу быть твоим самым надёжным тылом?'
        ],
        kids: [
          'Что сегодня вызвало у тебя самую искреннюю улыбку или удивило?',
          'Если бы у тебя была суперсила помочь человеку или герою сказки — кого бы ты выбрал?',
          'Какой свой шаг на этой неделе ты считаешь смелым? Я очень тобой горжусь.',
          'О чём интересном помечтаем перед сном без разговоров про уроки?'
        ]
      },

      viralBarTitle: 'Тёплые карточки близким и подруге в одно касание',
      viralCards: [
        vc('sos_husband', 'Мужу · без упрёков', '«Мне сегодня нужна опора и тихий вечер»', 'sos_husband', 'Подхватить ужин и подарить 20 минут тихого вечера вдвоём'),
        vc('weekend_sync', 'Мужу · выходные', '«Сверим планы семьи за 10 минут за чаем»', 'partner', '10 минут за чаем: выберем радость на выходные и разделим дела'),
        vc('kid_warmth', 'Ребёнку · любовь', '«Тёплое слово опоры без разговоров про уроки»', 'kids', 'Я рядом и верю в тебя — вечером обнимемся и поговорим'),
        vc('friend_gift', 'Подруге · подарок', '«Дарю 7 дней бережной помощницы Lady Zi»', 'friend_gift', '60-сек разгрузка головы, баланс семьи и тёплые карточки в Lady Zi')
      ],

      drawerStrategySummary: 'Стратегия семьи «Мы» (1–3–5 лет) и радар связей',
      drawerStrategyHint: '4 опоры семьи, светофор 12 сфер и разбор переписок из чатов',
      drawerBricsSummary: 'Трек женщины-лидера БРИКС+: Индекс гармонии и окна возможностей',
      drawerBricsHint: 'Диагностика ИИ-зрелости, аудит недели и международные конкурсы',

      onbDialogTitle: 'Настроим пространство бережно под тебя',
      onbDialogSub: 'Короткая настройка — чтобы я помнила твою семью и берегла твои силы.',
      onbNameLabel: '1. Как к тебе обращаться по-тёплому? *',
      onbNamePlaceholder: 'Например: Анна',
      onbFamilyLegend: '2. Кто в твоей главной команде жизни?',
      onbHasPartnerLbl: 'Муж / партнёр',
      onbHasKidsLbl: 'Дети',
      onbHasParentsLbl: 'Старшие родители',
      onbModeBusinessLbl: 'Веду свой бизнес или проект',
      onbPainLegend: '3. Что сейчас сильнее всего забирает силы?',
      onbPains: opts([
        ['overload', 'Держу сто дел в голове — устала контролировать сама'],
        ['noself', 'На всех хватает, а на себя и сон — ноль времени'],
        ['clashes', 'Работа и дом сталкиваются, вечером чувство вины'],
        ['couple', 'Хочется тёплой помощи от мужа без споров']
      ]),
      onbRestoreLegend: '4. Что возвращает тебе силы за 15 минут?',
      onbRestores: opts([
        ['tea', 'Тишина и тёплый чай без телефона'],
        ['walk', 'Неспешная прогулка на воздухе'],
        ['bath', 'Тёплая ванна и ранний сон'],
        ['book', 'Любимая книга или молитва в тишине']
      ]),
      onbSubmitBtn: 'Собрать моё пространство',
      onbDoneBanner: (name) => `Пространство бережно настроено под тебя, ${name}.`,

      paywallDialogTitle: 'Lady Zi Plus — твоя хранительница баланса',
      paywallDialogSub: 'Меньше чашки кофе в месяц: снимает тревогу за 60 секунд и бережёт до 8 часов в неделю.',
      paywallPlansLegend: 'Выбери тариф (первые 7 дней — 0 ₽, отмена в одно касание):',
      paywallBadgeBest: 'Выбор 82% женщин',
      paywallPlanYearlyTitle: 'Годовой баланс семьи',
      paywallPlanMonthlyTitle: 'Месячная подписка',
      paywallFeaturesTitle: 'Почему выбирают Lady Zi вместо обычных чатов:',
      paywallFeatures: [
        'Помнит семью, волну цикла и твой якорь отдыха',
        '60-сек разгрузка голосом и 30-сек дыхание сферы',
        'Тёплые вопросы и карточки мужу и детям без споров',
        'Живая карта недели с защитой от накладок'
      ],
      paywallActivateBtn: 'Включить 7 дней бесплатно (0 ₽ сегодня)',
      paywallManageActiveBtn: 'Пробный доступ 7 дней активен — тариф',
      paywallLegalNote: 'Оплата СБП и картами РФ (152-ФЗ). Напомним за 2 дня до конца пробного периода.',
      paywallActiveStatus: (p) => `Пробный доступ Lady Zi Plus активен (7 дней 0 ₽, далее ${p}).`,

      radarTitle: 'Радар связей и внимания к сферам жизни',
      radarSub: 'Коснись сигнала или роли — вся связанная цепочка подсветится на полотне.',
      sigConflictsTitle: 'Накладки в графике',
      sigConflictsActive: (n) => `${n} пересеч. по часам`,
      sigConflictsClear: 'Часы согласованы',
      sigConflictsHintActive: 'Показать столкнувшиеся слоты',
      sigConflictsHintClear: 'Пересечений нет',
      sigBlindspotsTitle: 'Сферы без внимания',
      sigBlindspotsStat: (r, y, g) => `${r} ждёт · ${y} гибко · ${g} в ритме`,
      sigBlindspotsHint: 'Показать забытые опоры недели',
      sigSynergyTitle: 'Точки синергии',
      sigSynergyStat: (n) => `${n} общих шагов силы`,
      sigSynergyHint: 'Где один шаг питает Семью и Я',
      sigBalanceTitle: 'Пульс трёх сфер и ИИ',
      sigBalanceStat: (s, f, w) => `Я ${s}% · Мы ${f}% · Дело ${w}%`,
      sigBalanceHint: (h) => `Сэкономлено с ИИ и близкими: +${h.toFixed(1)} ч/нед`,

      lensGroupGoals: 'Опоры «Мы»:',
      lensGroupActors: 'Кто ведёт:',
      lensResetBtn: 'Сбросить подсветку',
      activeLensBanner: (lbl, cnt) => `Подсвечено «${lbl}»: связанных карточек — ${cnt}`,
      lensLabels: {
        conflicts: 'Накладки по времени', blindspots: 'Забытые сферы', synergies: 'Синергии контуров',
        'goal:soul': 'Душа и традиции', 'goal:mind': 'Ум и образование', 'goal:body': 'Тело и забота', 'goal:path': 'Путь и доход',
        'actor:me': 'Я лично', 'actor:partner': 'Муж и совет семьи', 'actor:kids': 'Дети', 'actor:caregiver': 'Родители и помощница', 'actor:ai': 'ИИ-помощник'
      },

      statusTraffic: { red: 'Ждёт внимания', conflict: 'Накладка часов', yellow: 'Гибко без часа', overload: 'Много на тебе', green: 'В ритме' },
      fillBlindspotBtn: 'Забронировать час для себя',
      conflictBadge: 'Накладка',
      synergyBadgePrefix: 'Синергия:',
      resolveInlineBtn: 'Развести часы',

      captureHeading: 'Разбор переписок из школьных и рабочих чатов',
      captureSub: 'Вставь поток сообщений — разложу дела по сферам и проверю часы',
      chaosLabel: 'Сообщения из чатов или список дел:',
      chaosPlaceholder: 'Например: Олимпиада суббота 11:00 (муж); маме помощница четверг 15:00…',
      voiceBtnText: 'Голосом',
      voiceListening: 'Слушаю…',
      parseSubmitText: 'Разложить по неделе',
      aiKeyToggleBtn: 'Ключ Gemini (опц.)',
      aiKeyLabel: 'Ключ Gemini API (хранится локально; без ключа работает встроенный анализатор):',
      aiKeyPlaceholder: 'Пусто — автономный режим',
      aiKeySaved: 'Настройка сохранена.',

      searchLabel: 'Поиск по делам и ритуалам:',
      searchPlaceholder: 'Найти шаг, традицию или проект…',
      filterAll: 'Все',
      filterActive: 'В фокусе',
      filterDone: 'Готово',
      filterRituals: 'Ритуалы',

      pStratTitle: 'Стратегия семьи «Мы» на 1–3–5 лет',
      pStratSub: 'Семья — главная команда жизни. Коснись опоры, чтобы увидеть её живые шаги.',
      pStratPill: '4 опоры семьи',
      editGoalBtn: 'Изменить',
      highlightGoalBtn: 'Связи',
      linkedStepsCount: (d, tot) => `Шагов: ${d} из ${tot}`,

      timelineTitle: 'Твоя неделя на ладони (Пн — Вс)',
      timelineSub: 'Личный ресурс, тепло семьи и дело в едином ритме — пересечения видны сразу.',
      viewGridBtn: 'Неделя',
      viewListBtn: 'Список',
      simulateBtn: 'Пример накладки',
      rolloverWeekBtn: 'Новая неделя',
      icsExportBtn: 'В Календарь (.ics)',
      printPlanBtn: 'Печать А4',
      resolveBtn: 'Бережно развести накладки (защитить семью)',
      conflictAlertMsg: (d, iv, titles) => `${d}, ${iv}: ${titles.join(' · ')}`,
      resolvedBanner: (to) => `График разведён: рабочий слот перенесён на «${to}», сводку взял ИИ (+0.8 ч).`,
      rolloverBanner: (a, r) => `Новая неделя: в архиве побед — ${a}, ритуалов сохранено — ${r}.`,
      icsDownloadedBanner: 'Файл lady-zi-week.ics готов для календаря телефона.',
      protectedLabel: 'Защищено',
      ritualBadge: 'Ритуал',
      emptyDaySlot: 'Свободный воздух',
      contourShort: { self: 'Я', family: 'Мы', work: 'Дело' },

      days: { MON: 'Понедельник', TUE: 'Вторник', WED: 'Среда', THU: 'Четверг', FRI: 'Пятница', SAT: 'Суббота', SUN: 'Воскресенье', FLEX: 'Гибко на неделе' },
      daysShort: { MON: 'Пн', TUE: 'Вт', WED: 'Ср', THU: 'Чт', FRI: 'Пт', SAT: 'Сб', SUN: 'Вс', FLEX: 'Гибко' },
      goalShort: { soul: 'Душа и традиции', mind: 'Ум и образование', body: 'Тело и забота', path: 'Путь и достаток' },

      contoursCanvasTitle: 'Три сферы твоей жизни рядом',
      contoursCanvasSub: 'Личный ресурс, семья и реализация — без перекосов и чувства вины.',
      pSelfTitle: '1. Я · Личное',
      pSelfSub: 'Тело · Ум · Тишина · Авторский путь',
      pFamilyTitle: '2. Мы · Семья',
      pFamilySub: 'Муж · Традиции · Дети · Родители',
      familyQuickTemplatesTitle: 'Семейные ритуалы в одно касание:',
      familyQuickBtns: [
        fqb('+ Совет с мужем', 'family.council', ['work.income'], 'TUE', '19:00', '20:00', 'partner', 'Тёплый совет семьи за чаем: планы и бюджет'),
        fqb('+ Сказка с детьми', 'family.kids', ['self.path'], 'WED', '20:00', '20:45', 'me', 'Чтение и обсуждение мудрой притчи с детьми'),
        fqb('+ Забота о родителях', 'family.parents', [], 'THU', '10:00', '13:00', 'caregiver', 'Помощница у старших родителей и звонок')
      ],

      pWorkTitleBusiness: '3. Своё дело',
      pWorkTitleCareer: '3. Карьера и работа',
      pWorkSub: 'Доход семьи · Команда и ИИ · Ключевые проекты',
      modeLabelBusiness: 'Бизнес',
      modeLabelCareer: 'Карьера',

      radarSectionTitle: 'Международные окна, конкурсы стартапов и гранты (2026–2027)',
      radarSectionSub: 'Возможности для женских проектов — добавляй в неделю одним касанием.',
      radarToPlanBtn: 'В план недели',

      pIndexTitle: 'Советник баланса и Индекс женщины-лидера БРИКС+',
      pIndexSub: 'Бережный аудит недели и 60-секундный профиль гармонии по 5 осям.',
      advisorBoxTitle: 'На что обратить внимание на этой неделе',
      harmonyScoreLabel: 'Индекс гармонии',
      reclaimedHoursLabel: 'Освобождено часов',
      archivedWinsLabel: 'В архиве побед',
      diagBoxTitle: 'Индекс гармонии и ИИ-зрелости женщины (5 осей)',
      diagBoxSub: 'Ответь на 5 вопросов — построится диаграмма баланса и шаг роста.',
      diagShareBtn: 'Поделиться карточкой Индекса',
      diagApplyTipBtn: 'Добавить шаг роста',

      footerFormula: 'Lady Zi · Бережная ИИ-помощница женщины и семьи · Автор системы: Зинаида Юпитер, DBA',

      itemDialogAddTitle: 'Новый шаг или ритуал',
      itemDialogEditTitle: 'Изменить шаг',
      addTitleLabel: 'Что важно сделать или сберечь *',
      addNoteLabel: 'Детали или заметка (необязательно)',
      addNotePlaceholder: 'Мысли к разговору, адрес или детали…',
      addPillarLabel: 'Сфера жизни',
      addSynergyLegend: 'Питает сразу несколько сфер (синергия)',
      synergyOptions: opts([
        ['self.soul', 'Я · Душа и тишина'],
        ['self.path', 'Я · Авторский путь'],
        ['family.council', 'Мы · Совет и бюджет'],
        ['family.kids', 'Мы · Дети'],
        ['work.income', 'Дело · Доход'],
        ['work.projects', 'Дело · Проекты']
      ]),
      addDayLabel: 'День',
      addStartLabel: 'Начало',
      addEndLabel: 'Конец',
      addGoalLabel: 'Опора стратегии «Мы»',
      addRecurringLabel: 'Еженедельный ритуал (переходит на новую неделю)',
      addProtectedLabel: 'Неприкосновенное время семьи или тишины',
      addDelegateLegend: 'Кто ведёт',
      cancelBtn: 'Отмена',
      saveItemBtn: 'Сохранить',

      strategyDialogTitle: 'Опора стратегии семьи (1–3–5 лет)',
      editGoalTitleLabel: 'Название опоры *',
      editGoalMembersLabel: 'Кто в связке «Мы» *',
      editGoalHorizonLabel: 'Общий вектор на 1–3–5 лет *',
      saveStrategyBtn: 'Сохранить',

      profileDialogTitle: 'Твой профиль и команда семьи',
      profileSelectLegend: 'Выбери близкий сценарий или настрой свой:',
      profileOwnerLabel: 'Твоё имя',
      profilePartnerLabel: 'Муж / партнёр',
      profileKidsLabel: 'Дети',
      profileCareLabel: 'Помощники по дому и старшим',
      profileSaveBtn: 'Сохранить профиль',

      shareDialogTitle: 'Тёплая карточка близким и делегирование',
      shareScenarioLegend: 'Кому отправляем:',
      shareScenarios: {
        sos_husband: 'Мужу: просьба об опоре и тихом вечере',
        partner: 'Мужу: тёплая сверка планов семьи',
        kids: 'Ребёнку: слова любви без контроля',
        caregiver: 'Помощнице / сиделке',
        ai: 'ИИ-помощнику / команде',
        boundary: 'Вежливый перенос звонка при накладке',
        friend_gift: 'Подруге: подарить 7 дней Lady Zi'
      },
      shareMsgLabel: 'Текст сообщения (можно дополнить от себя):',
      storyCardBtn: 'Открытка сторис (.png)',
      storyReadyBanner: 'Журнальная открытка Lady Zi (1080×1350 PNG) готова.',
      storyCardFooter: 'Бережный баланс женщины и семьи · jupiter-wisdom-tales.com',
      nativeShareBtn: 'Отправить в 1 касание',
      copyBtn: 'Скопировать',
      copiedBtn: 'Скопировано',

      bricsDialogTitle: 'Lady Zi — Паспорт системы, QR и резервная копия',
      bricsQuote: '«Формирование навыков помогает человеку уверенно идти по пути, а стратегия отвечает на главный вопрос: куда именно идти».',
      matrixCaption: 'Матрица связей Стратегии семьи и 3 контуров Lady Zi',
      thContour: 'Контур',
      qrBoxTitle: 'Открыть на смартфоне по QR-коду',
      qrBoxSub: 'Наведи камеру телефона — откроется пространство Lady Zi.',
      dataToolsTitle: 'Календарь, печать А4 и резервная копия',
      exportJsonBtn: 'Скачать копию (.json)',
      importJsonBtn: 'Восстановить из копии (.json)',
      importSuccessBanner: 'Данные успешно восстановлены.',
      importErrorBanner: 'Не удалось прочитать файл JSON.',
      resetDemoBtn: 'Восстановить демонстрационный пример',
      bricsCloseBtn: 'Закрыть',

      quickAddCardBtn: '+ Шаг',
      editActionLabel: 'Изменить',
      shareActionLabel: 'Отправить карточку',
      deleteActionLabel: 'Убрать',
      delegatesDefault: { me: 'Я сама', partner: 'С мужем', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-помощник' },
      parsedBanner: (n, c, h) => `Добавлено: ${n} · ${c > 0 ? `накладок: ${c}` : 'часы свободны'} · +${h.toFixed(1)} ч освобождено.`,
      voiceUnsupported: 'Голосовой ввод недоступен в этом браузере — выбери готовую мысль или напиши ниже.',

      presets: [
        { label: 'Пример 1 · Чаты и накладка', text: 'В школьном чате 48 сообщений про субботнюю олимпиаду в 18:30 (отвезёт муж); маме подтвердить сиделку на четверг 10:00; проверить сводку ИИ-отдела продаж; в воскресенье 10:00 всей семьёй в храм и на выставку' },
        { label: 'Пример 2 · Семья и Грант', text: 'Среда 11:00 английский и книги; вторник 19:00 с мужем совет по бюджету; ИИ-агенту черновик гранта; вечером с детьми притча из Сказок Мудрости Юпитера' },
        { label: 'BRICS · Стартап', text: 'Заявка стартапа Lady Zi на конкурс БРИКС; забота о родителях на поездку; час тишины в пятницу; субботний семейный ужин в 18:00' }
      ],

      pillars: {
        'self.body': pl('1.1 · Тело', 'Сон, здоровье и энергия', 'Восстановление, чекапы, движение и сон.'),
        'self.mind': pl('1.2 · Ум', 'Книги и развитие', 'Чтение, языки и спокойное обучение.'),
        'self.soul': pl('1.3 · Тишина', 'Молитва и уединение', 'Внутренняя тишина наедине с собой.', true),
        'self.path': pl('1.4 · Призвание', 'Авторский голос', 'Книги, смыслы и личная миссия.'),
        'family.council': pl('2.1 · Совет семьи', 'Муж и общие решения', 'Тёплый диалог, бюджет и заботы.'),
        'family.traditions': pl('2.2 · Душа дома', 'Традиции и культура', 'Воскресный храм, выставки, ужины.', true),
        'family.kids': pl('2.3 · Дети', 'Маршрут детей', '«Сказки Мудрости Юпитера» и треки «ИнКадр».'),
        'family.parents': pl('2.4 · Родители', 'Старшие родители', 'Тёплое внимание и проверенные сиделки.'),
        'work.income': wp('3.1 · Достаток', 'Прибыль и капитал семьи', 'Денежный поток ради целей семьи.', 'Доход и резерв', 'Рост дохода в здоровых границах.'),
        'work.team': wp('3.2 · Команда и ИИ', 'Делегирование и ИИ', 'ИИ снимает до 40% рутины и сводок.', 'Помощь ИИ в работе', 'Краткие сводки и черновики за минуты.'),
        'work.projects': wp('3.3 · Проекты', 'Главные запуски', 'Ключевые продукты с защитой вечеров.', 'Ключевые задачи', 'Проекты в согласии с домом.'),
        'work.impact': wp('3.4 · Созидание', 'Вклад и мосты БРИКС', 'Международные проекты и устойчивость.', 'Экспертный голос', 'Выступления и наставничество.')
      },

      matrixRows: [
        ['Стратегия «Мы»', 'Душа и традиции', 'Маршруты поколений', 'Здоровье и забота', 'Капитал и вклад'],
        ['1. Я · Личное', 'Тело и сон', 'Ум и книги', 'Тишина', 'Призвание'],
        ['2. Мы · Семья', 'Совет с мужем', 'Традиции дома', 'Дети и вузы', 'Родители'],
        ['3. Дело', 'Доход семьи', 'Команда и ИИ', 'Проекты', 'Вклад и БРИКС']
      ],

      bricsBio: [
        'Автор системы — Зинаида Юпитер, DBA: основатель ООО «Юпитер Групп» и агентства «ИнКадр», автор концепции «Семья — главная команда жизни», Победитель «Лидеры России».',
        'Фундамент: собственная внедрённая ИИ-платформа управления и обучения (программа внедрения ИИ для управленческой команды с активами более триллиона рублей под управлением, −40% рутины); экс-советник Российского Красного Креста: с нуля выстроила систему приносящей доход деятельности в 51 регионе.',
        'Контакты: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: { badge: 'Накладка', text: 'Семья и работа пересеклись — разведи часы одним касанием.', actionLabel: 'Развести' },
        blindspot: { badge: 'Ждёт тепла', text: (p) => `Пусто в опоре «${p}». Подари себе 45 защищённых минут.`, actionLabel: 'Забронировать' },
        overloadedMeWork: { badge: 'Рутина на тебе', text: 'Передай черновик или сводку ИИ.', actionLabel: 'Передать ИИ' },
        synergyHighlight: { badge: 'Синергия', text: (n) => `${n} шагов питают сразу и семью, и тебя.`, actionLabel: 'Связи' },
        strongHarmony: { badge: 'В гармонии', text: 'Часы согласованы, ресурс и семья защищены.', actionLabel: 'В Календарь' }
      },

      diagnostic: {
        axes: ['Помощь ИИ', 'Картина «Мы»', 'Тишина и традиции', 'Дети и старшие', 'Достаток'],
        questions: [
          dq('q_ai', '1. Насколько ИИ разгружает рутину?', 'Делаю сама', 'Иногда черновики', 'Регулярные сводки', 'Снимает до 40% суеты'),
          dq('q_strategy', '2. Личное, семья и дело на одной картине?', 'Тушу пожары', 'Разные списки', 'Графики разделены', 'Единое полотно недели'),
          dq('q_soul', '3. Защищено ли время на тишину и традиции?', 'Нет сил на себя', 'Только без аврала', 'Раз в 2–3 недели', 'Ритуалы неприкосновенны'),
          dq('q_care', '4. Как распределены заботы о доме и близких?', 'Всё на мне одной', 'Помощь разовая', 'Делим тепло с мужем', 'Командная опора семьи'),
          dq('q_income', '5. Доход питает цели семьи без истощения?', 'Ценой моего сна', 'Без резерва', 'Вклад в планы семьи', 'Устойчиво растит семью')
        ],
        tiers: [
          tier(0, 54, 'Уровень 1 · Время бережно выдохнуть', 'Начни с 60-сек разгрузки голосом и тёплой карточки мужу.', 'work.team', 'Отдать ежедневный разбор рутины ИИ-помощнице'),
          tier(55, 79, 'Уровень 2 · Сборка тёплой системы', 'Забронируй защищённый час личной тишины на неделе.', 'family.council', 'Провести 15-минутное чаепитие с мужем по планам недели'),
          tier(80, 100, 'Уровень 3 · Архитектор женской гармонии', 'Стратегия семьи, личный ресурс и дело звучат в унисон.', 'work.impact', 'Поделиться опытом женского лидерства в БРИКС+')
        ]
      }
    },

    en: {
      appName: 'Lady Zi',
      headerBadge: 'Gentle Balance for Woman & Family',
      headerSubtitle: 'Me · Family · Work — in one calm living rhythm (Dr. Zinaida Jupiter, DBA)',
      menuBtnLabel: 'Menu',
      onbHeaderBtn: 'Personalize',
      paywallBtnFree: 'Plus · 7 Days $0',
      paywallBtnActive: 'Plus Active',
      profileBtnPrefix: 'Profile:',
      addBtnLabel: 'Step',
      advisorBtnLabel: 'BRICS Index',
      bricsBtnLabel: 'Passport & QR',
      brandbookBtnLabel: 'Brandbook',
      langSwitchTo: 'Русский',
      palettes: { rose: 'Palette: Peony', sage: 'Palette: Sage', lavender: 'Palette: Lavender' },
      themeSwitchDark: 'Night mode',
      themeSwitchLight: 'Day mode',

      jumpNavLabel: 'Sanctuary navigation',
      jumpRitual: 'Today',
      jumpWeek: 'Week',
      jumpContours: 'Three Spheres',
      jumpStrategy: '"We" Strategy',
      jumpRadar: 'Connections',
      jumpGrants: 'BRICS+ Windows',
      jumpIndex: 'Harmony Index',

      mobNavAria: 'Quick navigation',
      mobNavRitual: 'Today',
      mobNavWeek: 'Week',
      mobNavContours: 'Balance',
      mobNavPlusFree: 'Plus · $1.99',
      mobNavPlusActive: 'Plus',

      ritualKicker: 'Morning Focus · 60 Seconds of Calm & Clarity',
      ritualEveningKicker: 'Evening Exhale · Release Today Without Guilt',
      ritualModeMorning: 'Morning · focus',
      ritualModeEvening: 'Evening · exhale',
      gentleDaysLabel: (n) => `Gentle days: ${n}`,
      ritualGreeting: (fn) => `${fn}, how are you feeling today?`,
      ritualEveningGreeting: (fn) => `${fn}, exhale gently — today is done, you did enough`,
      ritualSub: 'Tap your rhythm and cycle wave, touch the breathing sphere — I will turn overload into three calm anchors.',
      ritualEveningSub: 'Leave tasks safely on your canvas until morning, breathe 30s with the sphere, and share a warm spark.',
      energyLegend: 'Your rhythm:',
      energyLow: 'Low energy · gentle care',
      energySteady: 'Steady rhythm',
      energyHigh: 'High spark · creating',

      cycleLegend: 'Cycle wave:',
      cyclePhases: { rise: 'Rising', peak: 'Radiant', sensitive: 'Sensitive', rest: 'Quiet rest' },
      cycleNotes: {
        rise: 'Rising wave: light clarity for fresh ideas and learning.',
        peak: 'Radiant peak: warm energy for talks and connection.',
        sensitive: 'Sensitive phase: protect your nervous system tonight.',
        rest: 'Quiet rest days: maximum gentleness for sleep and load.'
      },
      protectLoadBtn: 'Gently Clear Clash',

      breathIdleBtn: '30-sec Calm Exhale',
      breathStopBtn: 'Stop breathing',
      breathInhalePrompt: (sec, step) => `Inhale gently… ${sec}s (${step}/3)`,
      breathExhalePrompt: (sec, step) => `Slow long exhale… ${sec}s (${step}/3)`,
      breathDoneBanner: 'Heart rate softened. +1 gentle day added to your bank.',

      closeDayBtn: 'Release Today Until Morning (+1 gentle day)',
      closeDayDoneBtn: 'Today Gently Released Until Morning',
      dayClosedBanner: 'Day closed without guilt. +1 gentle day saved.',
      gentleDayAddedBanner: (n) => `Self-care bank updated: ${n} gentle days.`,

      restoreAnchors: {
        tea: '15 quiet phone-free minutes with warm tea',
        walk: '15 unhurried minutes walking in fresh air',
        bath: 'a warm bath and sleep 40 minutes earlier',
        book: '15 quiet minutes with a favorite book or prayer'
      },
      memoryLine: (team, rest) => `Remembered warmly: ${team} · 15-min reset — ${rest}.`,
      eveningEmpathy: 'today is complete — set down anything unfinished. Tasks wait safely on tomorrow’s canvas; tonight is for warmth and sleep.',

      ritualTriggersLabel: 'Or tap a thought in one touch:',
      ritualTriggers: [
        { label: 'Carrying it all solo', text: 'Exhausted holding dinner, kids schedules, and work chats solo — need a calm evening' },
        { label: 'Worried about kids', text: 'School chat buzzing about Saturday 18:30; want warm connection with kids' },
        { label: 'Work and home colliding', text: 'Thursday 15:30 work call hit family care; resolve clash and ask husband for dinner help' }
      ],
      writeToggleLabel: 'Type text instead of voice',
      ritualInputLabel: 'Speak or write in 60 seconds:',
      ritualPlaceholder: 'Write what weighs on you: fatigue, kids, dinner, chats…',
      ritualVoiceBtn: 'Speak freely · 60 sec',
      ritualVoiceListening: 'Listening warmly… speak',
      ritualVoiceHint: 'Touch the sphere and let it out',
      ritualSubmitBtn: 'Clear Overload & Shape Today',
      ritualCoachBadgeLow: 'Gentle Self-Protection',
      ritualCoachBadgeSteady: 'Calm Balanced Rhythm',
      ritualCoachBadgeHigh: 'Creative Flow Without Burnout',
      ritualFocusTitles: { self: 'For Myself · Me', family: 'Warmth at Home · We', work: 'At Work · with AI' },
      ritualSosBtn: 'Warm Note to Husband',
      ritualPersonalizeBtn: 'Tailor to My Family',

      coachDefaults: {
        low: {
          empathy: 'take a slow breath — you need not carry everything solo. Protect sleep: share dinner care and hand routine to AI.',
          self: '25 phone-free minutes with warm tea and early sleep.',
          family: 'Ask your husband warmly for dinner help and quiet closeness.',
          work: 'One essential decision today; delegate drafts to AI.'
        },
        steady: {
          empathy: 'you are in a grounded rhythm. Focus on three calm anchors — everything else rests on your canvas.',
          self: 'One solo restoration hour — walk, reading, or quiet.',
          family: 'One warm, logistics-free talk with loved ones tonight.',
          work: 'Advance your key step and clear family clashes in 1 tap.'
        },
        high: {
          empathy: 'bright creative energy. Channel this wave into your flagship project while protecting tonight’s family shore.',
          self: 'Capture a fresh creative idea while inspired.',
          family: 'Share today’s joy at dinner and plan a weekend ritual.',
          work: 'Make a bold project move while AI handles admin.'
        }
      },

      sparksTitle: 'Warm Question of the Evening · 1-Minute Closeness',
      nextSparkBtn: 'Another spark',
      sparkPartnerBadge: 'For Husband · Warmth',
      sparkKidsBadge: 'For Child · Heart-to-Heart',
      sparkSendPartnerBtn: 'Send to Husband',
      sparkSendKidsBtn: 'Send to Child',
      storyQuickBtn: 'Rhythm Story (.png)',
      connectionSparks: {
        partner: [
          'What moment this week made you quietly proud — and how can I bring you warmth tonight?',
          'If we had two phone-free hours just for us this weekend, what would feel best?',
          'Which shared family moment recently gave you the deepest peace and closeness?',
          'What quiet dream for this year is on your heart where I can be your warmest ally?'
        ],
        kids: [
          'What gave you your brightest smile or biggest surprise today?',
          'If you had a superpower today to help one person or folk-tale hero, who would you pick?',
          'Which step of yours this week felt brave to you? I am so proud of you.',
          'What fun dream or story should we talk about before sleep — zero homework talk?'
        ]
      },

      viralBarTitle: 'Warm Cards to Family & Best Friend in One Touch',
      viralCards: [
        vc('sos_husband', 'Husband · zero friction', '“Low battery today — need warmth & dinner help”', 'sos_husband', 'Help cover dinner tonight and share 20 quiet minutes together'),
        vc('weekend_sync', 'Husband · weekend', '“10-min tea check-in on our weekend joy”', 'partner', '10-min tea sync: pick a weekend ritual and split errands'),
        vc('kid_warmth', 'Child · encouragement', '“Warm proud note without homework nagging”', 'kids', 'I believe in you — let’s hug tonight and talk heart-to-heart'),
        vc('friend_gift', 'Friend · free gift', '“Gift 7 free days of Lady Zi gentle AI”', 'friend_gift', '60-sec mental load relief, family balance & warm cards in Lady Zi')
      ],

      drawerStrategySummary: 'Family Strategy "We" (1–3–5 Years) & Connection Radar',
      drawerStrategyHint: '4 family pillars, 12-sphere balance lights, and chat triage',
      drawerBricsSummary: 'BRICS+ Woman Leader Track: Harmony Index & Windows',
      drawerBricsHint: '5-axis AI maturity radar, weekly advisor, and startup windows',

      onbDialogTitle: 'Tailor Your Sanctuary in 60 Seconds',
      onbDialogSub: 'Quick setup — so I remember your family and protect your energy.',
      onbNameLabel: '1. What should I call you? *',
      onbNamePlaceholder: 'E.g., Anna',
      onbFamilyLegend: '2. Who is in your main team of life?',
      onbHasPartnerLbl: 'Husband / Partner',
      onbHasKidsLbl: 'Children',
      onbHasParentsLbl: 'Aging Parents',
      onbModeBusinessLbl: 'I run a business or startup',
      onbPainLegend: '3. What drains your energy most right now?',
      onbPains: opts([
        ['overload', 'Holding 100 details in my head — tired of solo load'],
        ['noself', 'Caring for everyone, zero quiet time or sleep for me'],
        ['clashes', 'Work and home collide, ending evenings with guilt'],
        ['couple', 'Wanting warm partner support without friction']
      ]),
      onbRestoreLegend: '4. What restores you best in 15 quiet minutes?',
      onbRestores: opts([
        ['tea', 'Quiet & warm tea, phone-free'],
        ['walk', 'Unhurried fresh-air walk'],
        ['bath', 'Warm bath & early sleep'],
        ['book', 'Favorite book or quiet prayer']
      ]),
      onbSubmitBtn: 'Create My Sanctuary',
      onbDoneBanner: (name) => `Your sanctuary is tailored for you, ${name}.`,

      paywallDialogTitle: 'Lady Zi Plus — Your Balance Guardian',
      paywallDialogSub: 'Less than half a coffee a month: relieves overload in 60s and reclaims up to 8 hrs/week.',
      paywallPlansLegend: 'Choose your plan (first 7 days $0, cancel in one tap):',
      paywallBadgeBest: 'Chosen by 82% of women',
      paywallPlanYearlyTitle: 'Annual Family Balance Pass',
      paywallPlanMonthlyTitle: 'Monthly Pass',
      paywallFeaturesTitle: 'Why women choose Lady Zi over generic chats:',
      paywallFeatures: [
        'Remembers family, cycle wave & 15-min reset anchor',
        '60-sec voice relief & 30-sec guided sphere exhale',
        'Warm evening sparks & partner cards without friction',
        'Living weekly map highlighting clashes & self-care'
      ],
      paywallActivateBtn: 'Start 7-Day Free Trial ($0 today)',
      paywallManageActiveBtn: '7-Day Free Trial Active — Plan',
      paywallLegalNote: 'Secure checkout across BRICS+. Reminder 2 days before trial ends.',
      paywallActiveStatus: (p) => `Lady Zi Plus Active (7 days free, then ${p}).`,

      radarTitle: 'Connection & Sphere Attention Radar',
      radarSub: 'Touch any signal or role to illuminate its connected chain.',
      sigConflictsTitle: 'Schedule Clashes',
      sigConflictsActive: (n) => `${n} time ${n === 1 ? 'clash' : 'clashes'}`,
      sigConflictsClear: 'Hours aligned',
      sigConflictsHintActive: 'Highlight colliding slots',
      sigConflictsHintClear: 'No overlaps',
      sigBlindspotsTitle: 'Unattended Spheres',
      sigBlindspotsStat: (r, y, g) => `${r} waiting · ${y} flex · ${g} steady`,
      sigBlindspotsHint: 'Highlight neglected pillars',
      sigSynergyTitle: 'Synergy Points',
      sigSynergyStat: (n) => `${n} shared power steps`,
      sigSynergyHint: 'One step nourishes Family & Self',
      sigBalanceTitle: 'Three-Sphere Pulse',
      sigBalanceStat: (s, f, w) => `Me ${s}% · We ${f}% · Work ${w}%`,
      sigBalanceHint: (h) => `Reclaimed with AI & family: +${h.toFixed(1)} hrs/wk`,

      lensGroupGoals: '"We" Pillars:',
      lensGroupActors: 'Led by:',
      lensResetBtn: 'Clear highlight',
      activeLensBanner: (lbl, cnt) => `Illuminated "${lbl}": ${cnt} connected card(s)`,
      lensLabels: {
        conflicts: 'Schedule clashes', blindspots: 'Unattended spheres', synergies: 'Cross-sphere synergies',
        'goal:soul': 'Soul & traditions', 'goal:mind': 'Mind & growth', 'goal:body': 'Body & care', 'goal:path': 'Path & income',
        'actor:me': 'Me personally', 'actor:partner': 'Husband & Council', 'actor:kids': 'Children', 'actor:caregiver': 'Parents & Helper', 'actor:ai': 'AI Co-Pilot'
      },

      statusTraffic: { red: 'Needs care', conflict: 'Time clash', yellow: 'Flex unbooked', overload: 'Heavy solo load', green: 'In rhythm' },
      fillBlindspotBtn: 'Book quiet hour',
      conflictBadge: 'Clash',
      synergyBadgePrefix: 'Synergy:',
      resolveInlineBtn: 'Align hours',

      captureHeading: 'School & Work Chat Stream Triage',
      captureSub: 'Paste chat messages — I will sort steps across spheres and check hours',
      chaosLabel: 'Chat messages or to-do stream:',
      chaosPlaceholder: 'E.g.: Olympiad Saturday 11:00 (husband); caregiver Thursday 15:00…',
      voiceBtnText: 'Voice',
      voiceListening: 'Listening…',
      parseSubmitText: 'Place on Week',
      aiKeyToggleBtn: 'Gemini Key (Opt.)',
      aiKeyLabel: 'Gemini API Key (stored locally; built-in analyzer works offline):',
      aiKeyPlaceholder: 'Blank for offline mode',
      aiKeySaved: 'Preference saved.',

      searchLabel: 'Search steps & rituals:',
      searchPlaceholder: 'Find a ritual, task, or project…',
      filterAll: 'All',
      filterActive: 'Focused',
      filterDone: 'Done',
      filterRituals: 'Rituals',

      pStratTitle: 'Family Strategy "We" (1–3–5 Years)',
      pStratSub: 'Family is the main team of life. Touch a pillar to see its weekly steps.',
      pStratPill: '4 family pillars',
      editGoalBtn: 'Edit',
      highlightGoalBtn: 'Links',
      linkedStepsCount: (d, tot) => `Steps: ${d} of ${tot}`,

      timelineTitle: 'Your Week at a Glance (Mon — Sun)',
      timelineSub: 'Personal restoration, family warmth, and work in one calm view.',
      viewGridBtn: 'Week',
      viewListBtn: 'List',
      simulateBtn: 'Sample clash',
      rolloverWeekBtn: 'Fresh week',
      icsExportBtn: 'Calendar (.ics)',
      printPlanBtn: 'Print A4',
      resolveBtn: 'Gently Resolve Clashes (Protect Family)',
      conflictAlertMsg: (d, iv, titles) => `${d}, ${iv}: ${titles.join(' · ')}`,
      resolvedBanner: (to) => `Schedule aligned: work call moved to "${to}", AI prepping brief (+0.8 hrs).`,
      rolloverBanner: (a, r) => `Fresh week: ${a} wins archived, ${r} rituals kept.`,
      icsDownloadedBanner: 'File lady-zi-week.ics ready for your calendar.',
      protectedLabel: 'Protected',
      ritualBadge: 'Ritual',
      emptyDaySlot: 'Breathing space',
      contourShort: { self: 'Me', family: 'We', work: 'Work' },

      days: { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday', FLEX: 'Flexible this week' },
      daysShort: { MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat', SUN: 'Sun', FLEX: 'Flex' },
      goalShort: { soul: 'Soul & traditions', mind: 'Mind & growth', body: 'Body & care', path: 'Path & prosperity' },

      contoursCanvasTitle: 'Three Spheres of Your Life Together',
      contoursCanvasSub: 'Personal restoration, family warmth, and purposeful work — without guilt.',
      pSelfTitle: '1. Me · Personal',
      pSelfSub: 'Body · Mind · Quiet · Personal Voice',
      pFamilyTitle: '2. We · Family',
      pFamilySub: 'Husband · Traditions · Kids · Parents',
      familyQuickTemplatesTitle: 'One-touch family rituals:',
      familyQuickBtns: [
        fqb('+ Tea with husband', 'family.council', ['work.income'], 'TUE', '19:00', '20:00', 'partner', 'Warm family tea sync: weekly plans and budget'),
        fqb('+ Story with kids', 'family.kids', ['self.path'], 'WED', '20:00', '20:45', 'me', 'Read & discuss a folk parable on wisdom with kids'),
        fqb('+ Parents care', 'family.parents', [], 'THU', '10:00', '13:00', 'caregiver', 'Vetted caregiver visit for parents & warm call')
      ],

      pWorkTitleBusiness: '3. My Venture',
      pWorkTitleCareer: '3. Career & Work',
      pWorkSub: 'Family Prosperity · Team & AI · Key Projects',
      modeLabelBusiness: 'Business',
      modeLabelCareer: 'Career',

      radarSectionTitle: 'International Windows, Startup Contests & Grants (2026–2027)',
      radarSectionSub: 'Opportunities for women-led initiatives — add to your week in one touch.',
      radarToPlanBtn: 'Add to week',

      pIndexTitle: 'Balance Advisor & BRICS+ Woman Leader Index',
      pIndexSub: 'Gentle weekly reflection and 60-second 5-axis harmony profile.',
      advisorBoxTitle: 'Gentle notes for your week',
      harmonyScoreLabel: 'Harmony score',
      reclaimedHoursLabel: 'Hours reclaimed',
      archivedWinsLabel: 'Archived wins',
      diagBoxTitle: 'Women’s Harmony & AI Fluency Index (5 Axes)',
      diagBoxSub: 'Answer 5 questions to draw your balance radar and growth step.',
      diagShareBtn: 'Share Index Card',
      diagApplyTipBtn: 'Add Growth Step',

      footerFormula: 'Lady Zi · Gentle AI Balance for Woman & Family · Created by Dr. Zinaida Jupiter, DBA',

      itemDialogAddTitle: 'New Step or Ritual',
      itemDialogEditTitle: 'Edit Step',
      addTitleLabel: 'What matters to do or protect *',
      addNoteLabel: 'Gentle notes (optional)',
      addNotePlaceholder: 'Talking points, venue, or helper notes…',
      addPillarLabel: 'Life Sphere',
      addSynergyLegend: 'Nourishes sister spheres too (synergy)',
      synergyOptions: opts([
        ['self.soul', 'Me · Quiet & Soul'],
        ['self.path', 'Me · Personal Voice'],
        ['family.council', 'We · Council & Budget'],
        ['family.kids', 'We · Kids'],
        ['work.income', 'Work · Prosperity'],
        ['work.projects', 'Work · Projects']
      ]),
      addDayLabel: 'Day',
      addStartLabel: 'Start',
      addEndLabel: 'End',
      addGoalLabel: 'Family "We" Pillar',
      addRecurringLabel: 'Weekly ritual (refreshes on Fresh Week)',
      addProtectedLabel: 'Protected family or solo quiet time',
      addDelegateLegend: 'Led by',
      cancelBtn: 'Cancel',
      saveItemBtn: 'Save',

      strategyDialogTitle: 'Family Strategy Pillar (1–3–5 Years)',
      editGoalTitleLabel: 'Pillar Title *',
      editGoalMembersLabel: 'Connected in "We" *',
      editGoalHorizonLabel: '1–3–5 Year Horizon *',
      saveStrategyBtn: 'Save',

      profileDialogTitle: 'Your Profile & Family Team',
      profileSelectLegend: 'Choose a preset or tailor your own:',
      profileOwnerLabel: 'Your Name',
      profilePartnerLabel: 'Husband / Partner',
      profileKidsLabel: 'Children',
      profileCareLabel: 'Home & Elder Helpers',
      profileSaveBtn: 'Save Profile',

      shareDialogTitle: 'Warm Family Card & Delegation',
      shareScenarioLegend: 'Send with warmth to:',
      shareScenarios: {
        sos_husband: 'Husband: low-battery & quiet evening request',
        partner: 'Husband: warm family week sync',
        kids: 'Child: proud loving note, zero nagging',
        caregiver: 'Vetted Caregiver',
        ai: 'AI Co-Pilot / Team',
        boundary: 'Polite work call reschedule on clash',
        friend_gift: 'Best Friend: gift 7 free days of Lady Zi'
      },
      shareMsgLabel: 'Message text (feel free to personalize):',
      storyCardBtn: 'Story Card (.png)',
      storyReadyBanner: 'Editorial Lady Zi Story Card (1080×1350 PNG) ready.',
      storyCardFooter: 'Gentle Balance for Woman & Family · jupiter-wisdom-tales.com',
      nativeShareBtn: 'Share in 1 Touch',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',

      bricsDialogTitle: 'Lady Zi — Passport, Mobile QR & Backup',
      bricsQuote: '“Building skills helps a person walk the path with confidence, while strategy answers the main question: where to go.”',
      matrixCaption: 'Matrix linking Family Strategy and 3 Contours in Lady Zi',
      thContour: 'Sphere',
      qrBoxTitle: 'Open on Phone via QR',
      qrBoxSub: 'Point your camera to open your Lady Zi sanctuary.',
      dataToolsTitle: 'Calendar, A4 Print & JSON Backup',
      exportJsonBtn: 'Download Backup (.json)',
      importJsonBtn: 'Restore Backup (.json)',
      importSuccessBanner: 'Backup restored.',
      importErrorBanner: 'Could not read JSON file.',
      resetDemoBtn: 'Restore Showcase Example',
      bricsCloseBtn: 'Close',

      quickAddCardBtn: '+ Step',
      editActionLabel: 'Edit',
      shareActionLabel: 'Send card',
      deleteActionLabel: 'Remove',
      delegatesDefault: { me: 'Me', partner: 'With husband', kids: 'Kids', caregiver: 'Helper', ai: 'AI co-pilot' },
      parsedBanner: (n, c, h) => `Placed: ${n} · ${c > 0 ? `clashes: ${c}` : 'hours clear'} · +${h.toFixed(1)} hrs reclaimed.`,
      voiceUnsupported: 'Speech input is unavailable in this browser — tap a quick thought or type below.',

      presets: [
        { label: 'Demo 1 · Chats & Clash', text: '48 messages in school chat about Saturday Math Olympiad at 18:30 (husband drives); confirm vetted caregiver for Mom Thursday 10:00; review 1-page AI sales brief; Sunday 10:00 spiritual service & exhibition with family' },
        { label: 'Demo 2 · Family & Grant', text: 'Wednesday 11:00 English & reading; Tuesday 19:00 budget council with husband; AI agent grant draft; read Tales of Jupiter Wisdom with kids tonight' },
        { label: 'BRICS · Startup', text: 'Lady Zi startup application for BRICS Contest; parents care for travel; quiet hour Friday; Saturday 18:00 family dinner' }
      ],

      pillars: {
        'self.body': pl('1.1 · Body', 'Sleep, Health & Energy', 'Recovery, checkups, movement, and sleep.'),
        'self.mind': pl('1.2 · Mind', 'Books & Growth', 'Reading, languages, and calm learning.'),
        'self.soul': pl('1.3 · Quiet', 'Prayer & Solitude', 'Inner quiet and spiritual grounding.', true),
        'self.path': pl('1.4 · Calling', 'Personal Voice', 'Books, meaning, and creative mission.'),
        'family.council': pl('2.1 · Family Council', 'Husband & Shared Plans', 'Warm dialogue, budget, and care.'),
        'family.traditions': pl('2.2 · Home Soul', 'Traditions & Culture', 'Sunday service, exhibitions, dinners.', true),
        'family.kids': pl('2.3 · Children', 'Children’s Route', 'Tales of Jupiter Wisdom & InKadr tracks.'),
        'family.parents': pl('2.4 · Parents', 'Aging Parents', 'Warm attention and vetted caregivers.'),
        'work.income': wp('3.1 · Prosperity', 'Profit & Family Capital', 'Cashflow serving family dreams.', 'Income & Reserve', 'Income growth with healthy boundaries.'),
        'work.team': wp('3.2 · Team & AI', 'Delegation & AI', 'AI absorbs 40% of routine briefs.', 'AI Support at Work', 'Concise briefs and drafts in minutes.'),
        'work.projects': wp('3.3 · Projects', 'Key Launches', 'Flagship products protecting evenings.', 'Key Initiatives', 'Projects aligned with home life.'),
        'work.impact': wp('3.4 · Impact', 'Impact & BRICS Bridges', 'International bridges and sustainability.', 'Public Voice', 'Speaking and mentoring.')
      },

      matrixRows: [
        ['"We" Strategy', 'Soul & Traditions', 'Generational Growth', 'Vitality & Care', 'Capital & Impact'],
        ['1. Me · Personal', 'Body & Sleep', 'Mind & Books', 'Quiet', 'Calling'],
        ['2. We · Family', 'Council', 'Traditions', 'Kids & Tracks', 'Parents'],
        ['3. Work', 'Family Income', 'Team & AI', 'Projects', 'Impact & BRICS']
      ],

      bricsBio: [
        'Created by Dr. Zinaida Jupiter, DBA — Founder of Jupiter Group LLC & InKadr Agency; author of "Family as the Main Team of Life"; Winner of "Leaders of Russia".',
        'Track Record: Proprietary AI Management & Training Platform for an executive team managing over 1 trillion RUB in assets (−40% routine); Former Advisor to the Russian Red Cross — built a self-sustaining revenue system from scratch across 51 regions.',
        'Contacts: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: { badge: 'Clash', text: 'Family and work collide — align hours in one touch.', actionLabel: 'Align' },
        blindspot: { badge: 'Needs care', text: (p) => `"${p}" has no time booked. Gift yourself 45 minutes.`, actionLabel: 'Book hour' },
        overloadedMeWork: { badge: 'Solo routine', text: 'Hand drafts or summaries to AI.', actionLabel: 'Hand to AI' },
        synergyHighlight: { badge: 'Synergy', text: (n) => `${n} steps nourish Family and Self together.`, actionLabel: 'Links' },
        strongHarmony: { badge: 'In harmony', text: 'Hours aligned, energy and family protected.', actionLabel: 'To Calendar' }
      },

      diagnostic: {
        axes: ['AI Relief', 'Unified "We"', 'Quiet & Roots', 'Family Care', 'Prosperity'],
        questions: [
          dq('q_ai', '1. How much routine does AI lift?', 'Do it myself', 'Occasional drafts', 'Regular summaries', 'Absorbs up to 40%'),
          dq('q_strategy', '2. Self, family, and work in one picture?', 'Firefighting', 'Scattered lists', 'Separate calendars', 'One calm weekly canvas'),
          dq('q_soul', '3. Is quiet and family ritual protected?', 'No energy left', 'Only when calm', 'Every 2–3 weeks', 'Non-negotiable weekly'),
          dq('q_care', '4. How is home and family care shared?', 'All on me alone', 'Ad-hoc help', 'Shared with spouse', 'True family teamwork'),
          dq('q_income', '5. Does work nourish family sustainably?', 'Costs my sleep', 'No calm reserve', 'Supports family plans', 'Grows family wellbeing')
        ],
        tiers: [
          tier(0, 54, 'Level 1 · Time to Exhale Gently', 'Begin with 60-sec voice relief and a warm note to your partner.', 'work.team', 'Delegate daily routine summaries to your AI co-pilot'),
          tier(55, 79, 'Level 2 · Building Warm Rhythm', 'Book one protected solo quiet hour this week.', 'family.council', 'Share a 15-min tea check-in with your partner'),
          tier(80, 100, 'Level 3 · Harmony Architect', 'Family strategy, personal energy, and work move in unison.', 'work.impact', 'Share your women’s leadership story across BRICS+')
        ]
      }
    }
  };

  function buildOpportunities() {
    const op = (id, deadline, pillar, goal, ruTitle, enTitle, ruDesc, enDesc) => ({ id, deadline, pillar, goal, ruTitle, enTitle, ruDesc, enDesc });
    return [
      op('opp-senezh', '25–28.02.2027', 'work.impact', 'path', 'Финал «Женщина-лидер. БРИКС» в «Сенеже» + Единое окно БРИКС+', 'Senezh Finale "Woman Leader. BRICS" & BRICS+ Window', 'Защита флагмана и показ стартапа Lady Zi.', 'Flagship defense & Lady Zi showcase.'),
      op('opp-brics-startup', '06–08.2027', 'work.projects', 'path', 'BRICS Women’s Startups Contest 2027 + Demo Day', 'BRICS Women’s Startups Contest 2027 & Demo Day', 'Масштабирование Lady Zi (149 ₽ / $1.99) в БРИКС+.', 'Scaling Lady Zi ($1.99/mo) across BRICS+.'),
      op('opp-alliance', '01–03.2027', 'work.impact', 'mind', 'Женский альянс ИИ и исследование «Женщина-лидер будущего»', 'Women’s AI Alliance & "Future Woman Leader" Study', 'Индекс баланса семьи и ИИ к V ЕЖФ.', 'Family & AI balance index for V EWF.'),
      op('opp-grants-rf', '02–04.2027', 'work.income', 'path', 'Гранты РФ (ФСИ «Старт-ИИ», ПФКИ, i.moscow)', 'Russian AI & Cultural Grants (Start-AI, PFCI)', 'Софинансирование R&D ИИ-помощницы.', 'Non-dilutive R&D funding for family AI.')
    ];
  }

  const g = (id, kRu, kEn, mRu, mEn, tRu, tEn, hRu, hEn) => ({
    id, soul: id === 'soul', kickerRu: kRu, kickerEn: kEn, membersRu: mRu, membersEn: mEn, titleRu: tRu, titleEn: tEn, horizonRu: hRu, horizonEn: hEn
  });
  const it = (id, pillar, day, start, end, goal, delegate, ru, en, syn = [], rec = true, prot = true, done = false) => ({
    id, pillar, synergyPillars: syn, day, start, end, goal, recurring: rec, protected: prot, ru, en, noteRu: '', noteEn: '', delegate, done
  });

  function buildProfilePresets() {
    const baseGoals = [
      g('soul', 'Опора I · Душа', 'Pillar I · Soul', 'Я и семья', 'Me & Family', 'Тёплые вечера и традиции', 'Warm Evenings & Roots', 'Семейный ритуал и час тишины каждую неделю.', 'Weekly family ritual and solo quiet hour.'),
      g('mind', 'Опора II · Ум', 'Pillar II · Mind', 'Я и дети', 'Me & Kids', 'Развитие без гонки', 'Calm Growth', 'ИИ-навыки для экономии времени и опора детям.', 'AI skills saving time and warm kids support.'),
      g('body', 'Опора III · Тело', 'Pillar III · Body', 'Я и близкие', 'Me & Loved Ones', 'Сон и дом без выгорания', 'Sleep & Shared Care', 'Высыпаться и делить заботы дома без вины.', 'Sleep well and share home care without guilt.'),
      g('path', 'Опора IV · Путь', 'Pillar IV · Path', 'Семья и дело', 'Family & Work', 'Доход в границах', 'Sustainable Prosperity', 'Растить доход с ИИ, беречь вечера семьи.', 'Grow income with AI while keeping evenings free.')
    ];
    return {
      brics_zinaida: {
        id: 'brics_zinaida',
        labelRu: 'Зинаида Юпитер · БРИКС',
        labelEn: 'Dr. Zinaida Jupiter · BRICS',
        ownerRu: 'Зинаида Юпитер, DBA',
        ownerEn: 'Dr. Zinaida Jupiter, DBA',
        workMode: 'business',
        energy: 'steady',
        cyclePhase: 'rise',
        restorePref: 'book',
        gentleDays: 14,
        pain: 'clashes',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети (МГУ · КНР)', caregiver: 'Помощница', ai: 'ИИ-штаб' },
          en: { me: 'Me', partner: 'With husband', kids: 'Kids (MSU · China)', caregiver: 'Caregiver', ai: 'AI Staff' }
        },
        strategyGoals: [
          g('soul', 'Опора I · Душа и традиции', 'Pillar I · Soul & Roots', 'Я · Муж · Дети · Родители', 'Me · Husband · Children · Parents', 'Духовный стержень и память рода', 'Spiritual Core & Heritage', 'Часы семьи без гаджетов: воскресный храм, выставки, ужины и родословная.', 'Device-free rituals: Sunday service, exhibitions, dinners, family tree.'),
          g('mind', 'Опора II · Ум и поколения', 'Pillar II · Mind & Generations', 'Я (DBA) · Сын (физфак МГУ) · Дочь (МГУ-ППИ, КНР)', 'Me (DBA) · Son (MSU Physics) · Daughter (MSU-BIT China)', 'Стратегия и ведущие вузы', 'Strategy & Top Universities', '«Сказки Мудрости Юпитера» и маршруты РФ — КНР — БРИКС («ИнКадр»).', 'Tales of Jupiter Wisdom and Russia — China — BRICS tracks (InKadr).'),
          g('body', 'Опора III · Тело и забота', 'Pillar III · Vitality & Care', 'Я · Муж · Родители · Помощники', 'Me · Husband · Parents · Caregivers', 'Здоровье поколений без выгорания', 'Family Health & Zero Burnout', 'Чекапы, защита сна и проверенные сиделки для старших (Care Economy).', 'Checkups, sleep protection, and vetted caregivers (Care Economy).'),
          g('path', 'Опора IV · Путь и созидание', 'Pillar IV · Path & Impact', 'Совет семьи · ООО «Юпитер Групп» · ИИ-штаб', 'Family Council · Jupiter Group LLC · AI Staff', 'Доход семьи и мосты БРИКС+', 'Family Cashflow & BRICS+', 'Прибыль ради целей семьи; ИИ снимает 40% рутины; проекты БРИКС+.', 'Cashflow serves family goals; AI absorbs 40% routine; BRICS+ bridges.')
        ],
        items: [
          it('z1', 'self.body', 'WED', '08:30', '09:30', 'body', 'me', 'Утренняя тренировка, чекап и защита сна 7,5 ч', 'Morning workout, checkup & 7.5h sleep'),
          it('z3', 'self.soul', 'FRI', '14:00', '15:00', 'soul', 'me', 'Час личной тишины, молитвы и дневника', 'Solo quiet hour of prayer & journaling'),
          it('z4', 'self.path', 'FLEX', '', '', 'path', 'me', 'Глава книги «Семья — главная команда жизни» (автор — Зинаида Юпитер, DBA)', 'Book chapter "Family — The Main Team of Life" (Dr. Zinaida Jupiter, DBA)', ['family.kids', 'work.projects'], false, false),
          it('z5', 'family.council', 'TUE', '19:00', '20:00', 'path', 'partner', 'Семейный совет с мужем: бюджет и планы недели', 'Family council with husband: budget & weekly plans', ['work.income'], true, true, true),
          it('z6', 'family.traditions', 'SUN', '10:00', '13:00', 'soul', 'partner', 'Воскресный выход всей семьёй в храм и на выставку', 'Sunday spiritual service & exhibition with family', ['self.soul']),
          it('z7', 'family.traditions', 'SAT', '18:00', '20:30', 'soul', 'partner', 'Субботний семейный ужин без гаджетов и родословная', 'Device-free Saturday family dinner & family tree', ['self.soul']),
          it('z8', 'family.kids', 'WED', '20:00', '21:00', 'mind', 'me', 'Созвон с сыном (физфак МГУ) и дочерью (МГУ-ППИ, КНР) + «Сказки Мудрости Юпитера»', 'Call with son (MSU Physics) & daughter (MSU-BIT China) + Tales of Jupiter Wisdom', ['work.projects', 'self.path']),
          it('z9', 'family.parents', 'THU', '15:00', '16:30', 'body', 'caregiver', 'Видеозвонок с родителями и график проверенной сиделки', 'Video call with parents & vetted caregiver check-in'),
          it('z10', 'work.income', 'MON', '11:00', '12:00', 'path', 'ai', 'Сверка прибыли и подписки Lady Zi (149 ₽ / $1.99)', 'Profit review & Lady Zi ($1.99/mo) unit economics', ['family.council'], true, false),
          it('z11', 'work.team', 'WED', '10:00', '10:30', 'path', 'ai', 'Утренняя 1-страничная сводка ИИ-штаба (−40% чатов)', 'Morning 1-page digest from AI staff (−40% chats)', [], true, false, true),
          it('z12', 'work.projects', 'THU', '15:30', '16:30', 'mind', 'me', 'Рабочий созвон с командой БРИКС+ и релиз Lady Zi', 'Working call with BRICS+ team & Lady Zi release', ['work.impact'], false, false),
          it('z13', 'work.impact', 'FRI', '11:00', '12:00', 'path', 'ai', 'Кейс экономики заботы (51 регион) для БРИКС', 'Care Economy (51 regions) case for BRICS', ['family.parents'], false, false, true)
        ]
      },
      social_ngo: {
        id: 'social_ngo',
        labelRu: 'Лидер соцпроекта',
        labelEn: 'Social Enterprise Leader',
        ownerRu: 'Елена',
        ownerEn: 'Elena',
        workMode: 'business',
        energy: 'steady',
        cyclePhase: 'sensitive',
        restorePref: 'walk',
        gentleDays: 9,
        pain: 'overload',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-помощник' },
          en: { me: 'Me', partner: 'With spouse', kids: 'Kids', caregiver: 'Helper', ai: 'AI co-pilot' }
        },
        strategyGoals: structuredClone(baseGoals),
        items: [
          it('n1', 'self.body', 'WED', '08:00', '09:00', 'body', 'me', 'Прогулка без телефона и сон', 'Phone-free walk & sleep', [], true, true, true),
          it('n2', 'family.traditions', 'SUN', '11:00', '14:00', 'soul', 'partner', 'Семейное воскресенье: храм и обед', 'Family Sunday: service & lunch', ['self.soul']),
          it('n3', 'family.parents', 'THU', '10:00', '12:30', 'body', 'caregiver', 'Помощница у мамы и продукты', 'Caregiver for Mom & groceries'),
          it('n4', 'work.income', 'MON', '10:00', '11:30', 'path', 'ai', 'Черновик гранта с ИИ', 'Grant draft with AI', ['family.council'], false, false)
        ]
      },
      personal_clean: {
        id: 'personal_clean',
        labelRu: 'Моя семья · Чистый лист',
        labelEn: 'My Family · Clean Slate',
        ownerRu: 'Анна',
        ownerEn: 'Anna',
        workMode: 'career',
        energy: 'steady',
        cyclePhase: 'rise',
        restorePref: 'tea',
        gentleDays: 1,
        pain: 'overload',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети', caregiver: 'Помощники', ai: 'ИИ Lady Zi' },
          en: { me: 'Me', partner: 'With husband', kids: 'Kids', caregiver: 'Helpers', ai: 'Lady Zi AI' }
        },
        strategyGoals: structuredClone(baseGoals),
        items: [
          it('c1', 'self.soul', 'FRI', '18:30', '19:30', 'soul', 'me', 'Мой час тишины без телефона', 'Protected solo quiet hour'),
          it('c2', 'family.traditions', 'SUN', '11:00', '14:00', 'soul', 'partner', 'Воскресный завтрак и прогулка семьёй', 'Sunday family brunch & walk', ['self.soul']),
          it('c3', 'family.council', 'TUE', '19:30', '20:00', 'path', 'partner', '20 минут с мужем за чаем: план недели', '20-min tea sync with husband', ['work.income']),
          it('c4', 'work.team', 'MON', '09:30', '10:00', 'path', 'ai', 'Голосовая разгрузка недели в Lady Zi', '60-sec Monday voice dump in Lady Zi', [], true, false)
        ]
      }
    };
  }

  function buildMessageTemplate(scenario, lang, taskText, slotLabel, ownerName) {
    const s = slotLabel && slotLabel !== 'Гибко' && slotLabel !== 'Flex' ? ` (${slotLabel})` : '';
    if (lang === 'en') {
      const enMap = {
        sos_husband: `My love, my battery is low today. Could you help tonight${s}:\n\n• ${taskText}\n\nA warm hug and quiet evening would mean so much.\n— via Lady Zi`,
        caregiver: `Hello! Care plan via Lady Zi${s}:\n• ${taskText}\nPlease share a quick note after. Thank you!`,
        kids: `Sweetheart, a warm note for you:\n• ${taskText}\nLove you and proud of you.`,
        ai: `AI Brief [${ownerName}]:\n• ${taskText} (${slotLabel || 'Week'})\n• 1-page brief & draft.`,
        boundary: `Thank you! That slot${s} is protected family time. Could we speak Monday at 11:00?`,
        friend_gift: `Try Lady Zi — 60-sec women’s AI sanctuary for calm & family warmth:\n• ${taskText}\n7 days free: https://jupiter-wisdom-tales.com`
      };
      return enMap[scenario] || `My love, warm check-in for our week${s}:\n• ${taskText}`;
    }
    const ruMap = {
      sos_husband: `Родной, сегодня совсем мало сил. Подхватишь вечером${s}?\n\n• ${taskText}\n\nОбними меня, побудем в тишине.\n— из Lady Zi`,
      caregiver: `Здравствуйте! План заботы через Lady Zi${s}:\n• ${taskText}\nНапишите короткую весточку. Спасибо!`,
      kids: `Родной мой, тёплое слово для тебя:\n• ${taskText}\nОчень люблю и горжусь тобой.`,
      ai: `ТЗ ИИ [${ownerName}]:\n• ${taskText} (${slotLabel || 'Неделя'})\n• Сводка 1 стр. и черновик.`,
      boundary: `Благодарю! В этом окне${s} защищённое время семьи. Созвонимся в понедельник в 11:00?`,
      friend_gift: `Дорогая, попробуй Lady Zi — бережная ИИ-помощница женского баланса:\n• ${taskText}\n7 дней 0 ₽: https://jupiter-wisdom-tales.com`
    };
    return ruMap[scenario] || `Родной, сверимся по семейной неделе${s}:\n• ${taskText}`;
  }

  const QR_CAP = [0, 17, 32, 53, 78];
  const QR_TOT = [0, 26, 44, 70, 100];
  const QR_EC = [0, 7, 10, 15, 20];
  const QR_ALN = [[], [], [6, 18], [6, 22], [6, 26]];

  function gfMul(x, y) {
    let r = 0;
    for (let i = 7; i >= 0; i -= 1) r = ((r << 1) ^ ((r >>> 7) * 0x11d)) ^ (((y >>> i) & 1) * x);
    return r & 0xff;
  }

  function rsRem(data, deg) {
    const div = new Uint8Array(deg);
    div[deg - 1] = 1;
    let root = 1;
    for (let i = 0; i < deg; i += 1) {
      for (let j = 0; j < deg; j += 1) {
        div[j] = gfMul(div[j], root);
        if (j + 1 < deg) div[j] ^= div[j + 1];
      }
      root = gfMul(root, 2);
    }
    const rem = new Uint8Array(deg);
    for (const b of data) {
      const f = b ^ rem[0];
      rem.copyWithin(0, 1);
      rem[deg - 1] = 0;
      for (let i = 0; i < deg; i += 1) rem[i] ^= gfMul(div[i], f);
    }
    return rem;
  }

  function generateQrMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver <= 4 && bytes.length > QR_CAP[ver]) ver += 1;
    if (ver > 4) return generateQrMatrix('https://jupiter-wisdom-tales.com');

    const dataCap = QR_TOT[ver] - QR_EC[ver];
    const bits = [];
    const push = (v, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((v >>> i) & 1); };
    push(4, 4);
    push(bytes.length, 8);
    for (const b of bytes) push(b, 8);
    push(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j += 1) v = (v << 1) | bits[i + j];
      dataBytes.push(v);
    }
    for (let p = 0; dataBytes.length < dataCap; p += 1) dataBytes.push(p % 2 === 0 ? 0xec : 0x11);

    const cw = [...dataBytes, ...rsRem(dataBytes, QR_EC[ver])];
    const size = ver * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const setF = (x, y, d) => { if (x >= 0 && x < size && y >= 0 && y < size) { mod[y][x] = d; fn[y][x] = true; } };
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx += 1) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setF(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    for (let i = 0; i < size; i += 1) {
      if (!fn[6][i]) setF(i, 6, i % 2 === 0);
      if (!fn[i][6]) setF(6, i, i % 2 === 0);
    }
    for (const ay of QR_ALN[ver]) for (const ax of QR_ALN[ver]) {
      if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
      for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    for (let i = 0; i <= 8; i += 1) if (i !== 6) {
      if (!fn[8][i]) setF(i, 8, false);
      if (!fn[i][8]) setF(8, i, false);
    }
    for (let i = 0; i < 8; i += 1) {
      setF(size - 1 - i, 8, false);
      if (i < 7) setF(8, size - 1 - i, false);
    }
    setF(8, size - 8, true);

    let bi = 0;
    const totBits = cw.length * 8;
    for (let r = size - 1; r >= 1; r -= 2) {
      if (r === 6) r = 5;
      for (let v = 0; v < size; v += 1) for (let j = 0; j < 2; j += 1) {
        const x = r - j;
        const y = ((r + 1) & 2) === 0 ? size - 1 - v : v;
        if (!fn[y][x] && bi < totBits) {
          const dark = ((cw[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0;
          mod[y][x] = dark !== ((x + y) % 2 === 0);
          bi += 1;
        }
      }
    }
    const fb = (i) => ((0x77c4 >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i += 1) setF(8, i, fb(i));
    setF(8, 7, fb(6)); setF(8, 8, fb(7)); setF(7, 8, fb(8));
    for (let i = 9; i < 15; i += 1) setF(14 - i, 8, fb(i));
    for (let i = 0; i < 8; i += 1) setF(size - 1 - i, 8, fb(i));
    for (let i = 8; i < 15; i += 1) setF(8, size - 15 + i, fb(i));
    setF(8, size - 8, true);
    return mod;
  }

  const LADY_ZI_DATA = {
    PILLAR_KEYS,
    DAYS,
    SUBSCRIPTION_PLANS,
    I18N,
    buildOpportunities,
    buildProfilePresets,
    buildMessageTemplate,
    generateQrMatrix
  };

  if (typeof window !== 'undefined') window.LADY_ZI_DATA = LADY_ZI_DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = LADY_ZI_DATA;
})();
