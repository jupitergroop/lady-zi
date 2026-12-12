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

  const I18N = {
    ru: {
      appName: 'Lady Zi',
      headerBadge: 'ИИ-помощница женского баланса · Единое полотно',
      headerSubtitle: 'Ритуал за 60 сек · Я · Семья · Дело — всё связано и подсвечено (автор: Зинаида Юпитер, DBA)',
      onbHeaderBtn: '✨ Под себя (60 сек)',
      paywallBtnFree: '7 дней бесплатно · 149 ₽',
      paywallBtnActive: 'Plus активен ✓',
      profileBtnPrefix: 'Профиль:',
      addBtnLabel: 'Добавить шаг',
      advisorBtnLabel: 'Индекс БРИКС',
      bricsBtnLabel: 'Паспорт / QR',
      brandbookBtnLabel: '🎨 Брендбук',
      langSwitchTo: 'EN',
      palettes: { rose: '🌸 Пион', sage: '🌿 Шалфей', lavender: '🪻 Лаванда' },
      themeSwitchDark: 'Тёмная тема',
      themeSwitchLight: 'Светлая тема',

      jumpNavLabel: 'Быстрый переход по полотну',
      jumpRitual: '🌸 Сегодня (60 сек)',
      jumpRadar: '🔆 Радар',
      jumpStrategy: '🧭 Стратегия',
      jumpWeek: '🗓 Неделя',
      jumpContours: '🏛 3 контура',
      jumpGrants: '🎯 Гранты',
      jumpIndex: '📊 Индекс',

      mobNavAria: 'Мобильная панель',
      mobNavRitual: 'Сегодня',
      mobNavWeek: 'Неделя',
      mobNavContours: 'Баланс',
      mobNavPlusFree: 'Plus · 149 ₽',
      mobNavPlusActive: 'Plus ✓',

      ritualKicker: '🌸 Бережный ИИ-ритуал женщины · 60 секунд без таблиц и чувства вины',
      ritualGreeting: (firstName) => `${firstName}, как твой ресурс сегодня?`,
      ritualSub: 'Отметь энергию в 1 тап и выговорись голосом — Lady Zi снимет тревогу, выделит 3 посильных шага и подготовит тёплую карточку близким без упрёков.',
      energyLegend: 'Энергия сегодня:',
      energyLow: '🕯 Мало сил · Бережём меня',
      energySteady: '🌿 Ровный ритм · В балансе',
      energyHigh: '✨ На подъёме · Творю',

      ritualTriggersLabel: 'Быстрый старт в 1 тап:',
      ritualTriggers: [
        { label: '💭 Всё в голове, устала', text: 'Устала держать всё в голове одна: ужин, школа детей и рабочие чаты — нужен спокойный вечер' },
        { label: '🎒 Тревожно за детей', text: 'В школьном чате суета про уроки и субботу 18:30; хочу поддержать детей тепло без пиления' },
        { label: '⚡ Работа и дом столкнулись', text: 'В четверг в 15:30 рабочий звонок поверх семейного дела; нужно развести график и попросить мужа помочь с ужином' }
      ],
      ritualInputLabel: 'Выговорись голосом или текстом за 60 секунд:',
      ritualPlaceholder: 'Нажми микрофон или напиши, что тревожит: усталость, дети, ужин, работа…',
      ritualVoiceBtn: 'Выговориться голосом (60 сек)',
      ritualVoiceListening: 'Слушаю бережно… говори',
      ritualSubmitBtn: '✨ Снять перегруз и разложить день',
      ritualCoachBadgeLow: '🕯 Режим бережной защиты ресурса',
      ritualCoachBadgeSteady: '🌿 Режим спокойного женского ритма',
      ritualCoachBadgeHigh: '✨ Режим созидания без выгорания',
      ritualFocusTitles: { self: '1. Для себя (Я)', family: '2. Тепло дома (Мы)', work: '3. В деле (с ИИ)' },
      ritualSosBtn: '❤️ Тёплая карточка мужу в 1 тап',
      ritualPersonalizeBtn: '✨ Настроить под мою семью',

      coachDefaults: {
        low: {
          empathy: 'выдохни бережно — ты не обязана тащить всё одна. Главная задача дня — сберечь сон и тепло: быт делим с близкими, рутину отдаём ИИ.',
          self: '25 минут тишины с чаем без телефона и сон на 45 минут раньше.',
          family: 'Отправить мужу тёплую карточку в 1 тап про помощь с ужином и тихий вечер вдвоём.',
          work: 'Оставить 1 главный вопрос дня, а черновики и сводки поручить ИИ.'
        },
        steady: {
          empathy: 'ты в устойчивом ритме. Держим фокус всего на трёх спокойных опорах дня — остальное бережно собрано на полотне.',
          self: 'Защитить личный час восстановления (прогулка, книга или тишина).',
          family: 'Тёплый вечерний контакт с мужем и детьми без бытовых споров.',
          work: 'Закрыть ключевой шаг недели и в 1 клик развести накладки с семьёй.'
        },
        high: {
          empathy: 'прекрасный подъём энергии! Направь волну в главный проект или творчество, сохранив вечерний берег для семьи.',
          self: 'Зафиксировать свежую идею или шаг личного роста на пике вдохновения.',
          family: 'Поделиться радостью дня за семейным ужином и запланировать общий выходной.',
          work: 'Сделать смелый шаг (запуск, партнёрство, грант), делегировав рутину ИИ.'
        }
      },

      viralBarTitle: '💌 Тёплые карточки близким и подруге в 1 тап (WhatsApp / Telegram):',
      viralCards: [
        { id: 'sos_husband', badge: '❤️ Мужу · Без ссор', title: '«Мне сегодня нужна опора и тёплый вечер»', scenario: 'sos_husband', task: 'Подхватить сегодня ужин и подарить 20 минут тихого тёплого вечера вдвоём' },
        { id: 'weekend_sync', badge: '🤝 Мужу · Выходные', title: '«Сверим планы семьи за 10 минут за чаем»', scenario: 'partner', task: '10 минут за чаем: выберем общую радость на выходные и распределим дела' },
        { id: 'kid_warmth', badge: '💛 Ребёнку · Опора', title: '«Тёплое слово любви без пиления за уроки»', scenario: 'kids', task: 'Я рядом и очень верю в тебя — вечером просто обнимемся и поговорим по душам' },
        { id: 'friend_gift', badge: '🌸 Подруге · Подарок', title: '«Дарю 7 дней ИИ-помощницы женского баланса»', scenario: 'friend_gift', task: '60-секундная разгрузка головы, баланс семьи и тёплые карточки мужу в Lady Zi' }
      ],

      onbDialogTitle: '✨ Настроим Lady Zi под тебя за 60 секунд',
      onbDialogSub: 'Ответь на 3 коротких вопроса — без скучных таблиц ИИ-помощница запомнит состав семьи и защитит твой ресурс.',
      onbNameLabel: '1. Как к тебе обращаться? *',
      onbNamePlaceholder: 'Например: Анна',
      onbFamilyLegend: '2. Кто в твоей главной команде жизни?',
      onbHasPartnerLbl: '🤝 Муж / партнёр',
      onbHasKidsLbl: '🎓 Дети',
      onbHasParentsLbl: '🤍 Старшие родители',
      onbModeBusinessLbl: '🚀 Веду свой бизнес / проект',
      onbPainLegend: '3. Что сейчас сильнее всего забирает силы?',
      onbPains: [
        { val: 'overload', label: '💭 Держу 100 дел в голове — устала тащить всё сама' },
        { val: 'noself', label: '🕯 На всех хватает, а на себя и сон — ноль времени' },
        { val: 'clashes', label: '⚡ Работа и дом сталкиваются, вечером чувство вины' },
        { val: 'couple', label: '❤️ Хочется больше помощи от мужа без бытовых ссор' }
      ],
      onbSubmitBtn: '✨ Собрать моё пространство',
      onbDoneBanner: (name) => `Готово, ${name}! Пространство настроено под твою семью.`,

      paywallDialogTitle: '💎 Lady Zi Plus — твоя личная ИИ-хранительница баланса',
      paywallDialogSub: 'Дешевле одной чашки кофе в месяц: снимает тревогу за 60 секунд и освобождает до 8 часов в неделю.',
      paywallPlansLegend: 'Выбери тариф (первые 7 дней — 0 ₽, отмена в 1 тап):',
      paywallBadgeBest: 'Выбор 82% женщин',
      paywallPlanYearlyTitle: 'Годовой баланс семьи',
      paywallPlanMonthlyTitle: 'Месячная подписка',
      paywallFeaturesTitle: 'Чем Lady Zi отличается от обычных ИИ-чатов:',
      paywallFeatures: [
        '🌸 Помнит твою семью, детей и состояние энергии без промптов',
        '🎙 60-секундная голосовая разгрузка головы и тревоги каждый день',
        '💌 Тёплые карточки мужу и детям в 1 тап — помощь дома без упрёков',
        '🔆 Живой радар недели: сразу подсвечивает накладки и забытые сферы «Я»'
      ],
      paywallActivateBtn: '✨ Включить 7 дней бесплатно (0 ₽ сегодня)',
      paywallManageActiveBtn: '✓ Пробный период 7 дней активен — обновить тариф',
      paywallLegalNote: 'Оплата СБП и картами РФ (152-ФЗ) / международными картами. Напоминание за 2 дня до списания.',
      paywallActiveStatus: (planPrice) => `💎 Lady Zi Plus активен (7 дней бесплатно, далее ${planPrice}).`,

      radarTitle: '🔆 Живой радар подсветки: накладки, связи со Стратегией и светофор сфер',
      radarSub: 'Нажмите на сигнал, опору или члена семьи — на едином полотне подсветится вся связанная цепочка',

      sigConflictsTitle: '⚡ Накладки по времени',
      sigConflictsActive: (n) => `${n} пересеч. в расписании`,
      sigConflictsClear: 'Накладок сейчас нет',
      sigConflictsHintActive: 'Нажмите — подсветятся столкнувшиеся слоты и кнопка развода',
      sigConflictsHintClear: 'Все часы согласованы · доступно демо накладки',

      sigBlindspotsTitle: '🚦 Светофор забытых сфер',
      sigBlindspotsStat: (red, yellow, green) => `🔴 ${red} забыто · 🟡 ${yellow} внимания · 🟢 ${green}`,
      sigBlindspotsHint: 'Нажмите — подсветятся сферы без внимания и перегруз',

      sigSynergyTitle: '✦ Синергии контуров',
      sigSynergyStat: (n) => `${n} общих точек силы`,
      sigSynergyHint: 'Где 1 шаг питает сразу Семью, Личное и Дело',

      sigBalanceTitle: '🟢 Пульс 3 контуров и ИИ',
      sigBalanceStat: (sPct, fPct, wPct) => `Я ${sPct}% · Семья ${fPct}% · Дело ${wPct}%`,
      sigBalanceHint: (hrs) => `Освобождено ИИ и делегированием: +${hrs.toFixed(1)} ч/нед`,

      lensGroupGoals: 'Опоры Стратегии:',
      lensGroupActors: 'Кто в контуре:',
      lensResetBtn: '✕ Сбросить подсветку',
      activeLensBanner: (label, count) => `Подсвечено «${label}»: блоков — ${count}`,

      lensLabels: {
        conflicts: '⚡ Накладки по времени',
        blindspots: '🚦 Забытые сферы и риски',
        synergies: '✦ Синергии контуров',
        'goal:soul': '🕊 Душа и традиции',
        'goal:mind': '🎓 Ум и образование',
        'goal:body': '🌿 Тело и забота',
        'goal:path': '🚀 Путь и доход',
        'actor:me': '👩 Я лично',
        'actor:partner': '🤝 Муж / Совет семьи',
        'actor:kids': '🎓 Дети',
        'actor:caregiver': '🤍 Родители и сиделка',
        'actor:ai': '🤖 ИИ-штаб'
      },

      statusTraffic: {
        red: '🔴 Забыто (0 шагов)',
        conflict: '⚡ Накладка часов',
        yellow: '🟡 Нужен точный час',
        overload: '🟡 Перегруз «Я сама»',
        green: '🟢 В ритме недели'
      },
      fillBlindspotBtn: '＋ Поставить слот в график',
      conflictBadge: '⚡ Накладка',
      synergyBadgePrefix: '✦ Связь:',
      resolveInlineBtn: '✨ Развести накладку',

      captureHeading: '✨ Пакетный ИИ-разбор переписок из чатов или списка дел на неделю',
      captureSub: 'Вставьте сообщения из школьных/рабочих чатов — Lady Zi разложит их по контурам и подсветит накладки',
      chaosLabel: 'Поток задач или сообщений:',
      chaosPlaceholder: 'Например: В школьном чате олимпиада в субботу 11:00 (отвезёт муж); маме подтвердить сиделку четверг 15:00…',
      voiceBtnText: 'Голос',
      voiceListening: 'Слушаю…',
      parseSubmitText: 'Разложить и подсветить на карте',
      aiKeyToggleBtn: '🔑 ИИ-ключ (опц.)',
      aiKeyLabel: 'Ключ Gemini API (хранится локально; без ключа работает встроенный офлайн-анализатор):',
      aiKeyPlaceholder: 'Оставьте пустым для офлайн-режима',
      aiKeySaved: 'Настройка ИИ сохранена.',

      searchLabel: 'Поиск по полотну:',
      searchPlaceholder: 'Найти дело, традицию, члена семьи или проект…',
      filterAll: 'Все шаги',
      filterActive: 'В работе',
      filterDone: 'Выполнено',
      filterRituals: '🔁 Ритуалы',

      pStratTitle: '🧭 Единая Стратегия Семьи «Мы» (1–3–5 лет) — вершина системы',
      pStratSub: 'Семья — главная команда жизни: кликните опору, чтобы подсветить все её шаги в Неделе и 3 контурах',
      pStratPill: 'Клик подсвечивает всю вертикаль',
      editGoalBtn: '✎ Изменить',
      highlightGoalBtn: '🔆 Подсветить связь',
      linkedStepsCount: (done, total) => `Шагов: ${done} из ${total}`,

      timelineTitle: '🗓 Единая неделя на ладони (Пн — Вс): контуры, накладки и синергии',
      timelineSub: '«1. Я» (изумрудный), «2. Семья» (золотой) и «3. Дело» (сапфировый) рядом: накладки горят красным, синергии — ✦',
      viewGridBtn: 'Сетка Пн–Вс',
      viewListBtn: 'Хронология',
      simulateBtn: '⚡ Демо накладки',
      rolloverWeekBtn: '🔄 Новая неделя',
      icsExportBtn: '📅 Календарь (.ics)',
      printPlanBtn: '🖨 Печать А4',
      resolveBtn: '✨ Умно развести все накладки (защитить Семью)',
      conflictAlertMsg: (dayName, interval, titles) => `Накладка (${dayName}, ${interval}): ${titles.join(' ⚡ ')}`,
      resolvedBanner: (movedTo) => `Накладки разведены: деловой слот перенесён на «${movedTo}», сводку взял ИИ (+0.8 ч семье).`,
      rolloverBanner: (archived, resetRituals) => `Новая неделя: в архиве побед — ${archived}, ритуалов обновлено — ${resetRituals}.`,
      icsDownloadedBanner: 'Файл lady-zi-week.ics готов для календаря.',
      protectedLabel: '🔒 Приоритет семьи',
      ritualBadge: '🔁 Ритуал',
      emptyDaySlot: 'Свободно',
      contourShort: { self: '1. Я', family: '2. Семья', work: '3. Дело' },

      days: { MON: 'Понедельник', TUE: 'Вторник', WED: 'Среда', THU: 'Четверг', FRI: 'Пятница', SAT: 'Суббота', SUN: 'Воскресенье', FLEX: 'Гибко (без часа)' },
      daysShort: { MON: 'Пн', TUE: 'Вт', WED: 'Ср', THU: 'Чт', FRI: 'Пт', SAT: 'Сб', SUN: 'Вс', FLEX: 'Гибко' },
      goalShort: { soul: '🕊 Душа и традиции', mind: '🎓 Ум и образование', body: '🌿 Тело и забота', path: '🚀 Путь и доход' },

      contoursCanvasTitle: '🏛 Три контура жизни рядом: 1. Я · 2. Мы (Семья) · 3. Работа или Бизнес',
      contoursCanvasSub: 'Наведите или нажмите на карточку — видна связь со Стратегией, днём недели и светофором сфер',

      pSelfTitle: '1. Я · Личное',
      pSelfSub: 'Тело · Ум · Тишина · Авторский путь',
      pFamilyTitle: '2. Мы · Семья',
      pFamilySub: 'Муж · Традиции · Дети · Родители',
      familyQuickTemplatesTitle: 'Добавить семейный ритуал:',
      familyQuickBtns: [
        { label: '＋ Совет с мужем', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Еженедельный совет семьи: календарь, бюджет и планы' },
        { label: '＋ Сказка с детьми', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Чтение и разбор притчи о мудрости с детьми' },
        { label: '＋ Забота о старших', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Визит проверенной помощницы к родителям и созвон' }
      ],

      pWorkTitleBusiness: '3. Предпринимательство',
      pWorkTitleCareer: '3. Работа и карьера',
      pWorkSub: 'Доход семьи · Команда и ИИ · Проекты · БРИКС',
      modeLabelBusiness: 'Бизнес',
      modeLabelCareer: 'Карьера',

      radarSectionTitle: '🎯 Радар целевых окон: Гранты РФ и Международный трек БРИКС (2026–2027)',
      radarSectionSub: 'Конкурсы женских стартапов, гранты и события — добавляйте в план недели одной кнопкой:',
      radarToPlanBtn: 'В план недели',

      pIndexTitle: '📊 ИИ-Советник Баланса и Экспресс-Индекс женщины-лидера БРИКС',
      pIndexSub: 'Аудит вашей недели + 60-секундный тест ИИ-зрелости и гармонии (для личной сверки и когорт БРИКС+)',
      advisorBoxTitle: '🧠 Что подсветил ИИ-Советник на неделе',
      harmonyScoreLabel: 'Индекс баланса',
      reclaimedHoursLabel: 'Освобождено ИИ и семьёй',
      archivedWinsLabel: 'В архиве побед',
      diagBoxTitle: '🌏 60-секундный тест: Индекс ИИ-зрелости и гармонии женщины БРИКС (5 осей)',
      diagBoxSub: 'Ответьте на 5 вопросов — Lady Zi построит 5-лучевую диаграмму и предложит шаг роста.',
      diagShareBtn: '📲 Поделиться Индексом',
      diagApplyTipBtn: '＋ Добавить шаг роста',

      footerFormula: 'Lady Zi · ИИ-помощница женского баланса и семьи (7 дней бесплатно · 149 ₽/мес)',

      itemDialogAddTitle: 'Добавить шаг или ритуал',
      itemDialogEditTitle: 'Редактировать шаг',
      addTitleLabel: 'Формулировка задачи или ритуала *',
      addNoteLabel: 'Заметка / детали (необязательно)',
      addNotePlaceholder: 'Адрес, вопросы или чеклист…',
      addPillarLabel: 'Основной контур и опора',
      addSynergyLegend: '✦ Синергия со смежными контурами (2–3 сферы)',
      synergyOptions: [
        { val: 'self.soul', label: '1. Я · Душа и тишина' },
        { val: 'self.path', label: '1. Я · Авторский путь' },
        { val: 'family.council', label: '2. Семья · Совет и бюджет' },
        { val: 'family.kids', label: '2. Семья · Дети' },
        { val: 'work.income', label: '3. Дело · Доход' },
        { val: 'work.projects', label: '3. Дело · Проекты' }
      ],
      addDayLabel: 'День недели',
      addStartLabel: 'Начало',
      addEndLabel: 'Окончание',
      addGoalLabel: 'Опора Стратегии семьи «Мы»',
      addRecurringLabel: '🔁 Еженедельный ритуал',
      addProtectedLabel: '🔒 Приоритет Семьи / Души (защищён при накладках)',
      addDelegateLegend: 'Кто ведёт / кому поручить',
      cancelBtn: 'Отмена',
      saveItemBtn: 'Сохранить на полотне',

      strategyDialogTitle: 'Настроить опору Стратегии семьи (1–3–5 лет)',
      editGoalTitleLabel: 'Название опоры *',
      editGoalMembersLabel: 'Кто в связке «Мы» *',
      editGoalHorizonLabel: 'Вектор на 1–3–5 лет *',
      saveStrategyBtn: 'Обновить стратегию',

      profileDialogTitle: 'Профиль женщины и команда «Мы»',
      profileSelectLegend: 'Выберите профиль или настройте свой:',
      profileOwnerLabel: 'Ваше имя',
      profilePartnerLabel: 'Партнёр / совет семьи',
      profileKidsLabel: 'Дети и их маршруты',
      profileCareLabel: 'Помощники по заботе и дому',
      profileSaveBtn: 'Применить профиль',

      shareDialogTitle: 'Тёплая карточка близким и делегирование',
      shareScenarioLegend: 'Кому и в каком тоне отправляем:',
      shareScenarios: {
        sos_husband: '❤️ Мужу: бережная просьба о помощи и тёплом вечере',
        partner: '🤝 Мужу / в семейный чат',
        kids: '💛 Ребёнку (тёплая опора без контроля)',
        caregiver: '🤍 Помощнице / сиделке',
        ai: '🤖 ИИ-агенту / команде',
        boundary: '🛡 Мягкий перенос звонка при накладке',
        friend_gift: '🌸 Подруге: подарить 7 дней Lady Zi'
      },
      shareMsgLabel: 'Готовый текст (можно изменить):',
      nativeShareBtn: '📲 Отправить в 1 тап',
      copyBtn: 'Скопировать',
      copiedBtn: 'Скопировано ✓',

      bricsDialogTitle: 'Lady Zi — Паспорт системы, QR и Данные',
      bricsQuote: '«Формирование навыков помогает человеку уверенно идти по пути, а стратегия отвечает на главный вопрос: куда именно идти».',
      matrixCaption: 'Матрица связей Стратегии семьи и 3 контуров Lady Zi',
      thContour: 'Уровень / Контур',
      qrBoxTitle: 'QR-код открытия на телефоне',
      qrBoxSub: 'Наведите камеру смартфона — откроется мобильная ИИ-помощница Lady Zi.',
      dataToolsTitle: 'Экспорт, печать и резервная копия',
      exportJsonBtn: '💾 Скачать бэкап (.json)',
      importJsonBtn: '📂 Загрузить бэкап (.json)',
      importSuccessBanner: 'Резервная копия загружена!',
      importErrorBanner: 'Ошибка формата JSON.',
      resetDemoBtn: '↺ Восстановить демо с подсветкой',
      bricsCloseBtn: 'Готово',

      quickAddCardBtn: '＋ Шаг',
      editActionLabel: 'Изменить',
      shareActionLabel: 'Переслать',
      deleteActionLabel: 'Удалить',

      delegatesDefault: { me: 'Я · Лично', partner: 'Мы / Муж', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-агент' },

      parsedBanner: (n, conflictsCount, hrs) =>
        `Добавлено: ${n} · ${conflictsCount > 0 ? `⚡ накладок: ${conflictsCount}` : 'слоты свободны'} · экономия +${hrs.toFixed(1)} ч.`,
      voiceUnsupported: 'Голосовой ввод недоступен в браузере — нажмите быстрый чип или введите текст.',

      presets: [
        {
          label: 'Пример 1 · Чаты и накладка',
          text: 'В школьном чате 48 сообщений про субботнюю олимпиаду в 18:30 (отвезёт муж); маме подтвердить сиделку на четверг 10:00; проверить одностраничную сводку ИИ-отдела продаж; в воскресенье 10:00 всей семьёй в храм и на выставку'
        },
        {
          label: 'Пример 2 · Семья и Грант',
          text: 'В среду 11:00 мой курс английского и книги; во вторник 19:00 с мужем совет семьи по бюджету; поручить ИИ-агенту черновик гранта; вечером разобрать с детьми притчу из Сказок Мудрости Юпитера'
        },
        {
          label: 'BRICS · Стартап',
          text: 'Подготовить заявку стартапа Lady Zi на конкурс БРИКС; согласовать заботу о родителях на дни поездки; выделить час тишины в пятницу; субботний семейный ужин в 18:00'
        }
      ],

      pillars: {
        'self.body': { kicker: '1.1 · Моё Тело', name: 'Сон, чекапы и энергия', desc: 'Восстановление, анализы, движение и сон.' },
        'self.mind': { kicker: '1.2 · Мой Ум', name: 'Обучение и книги', desc: 'Чтение, языки и новые ИИ-компетенции.' },
        'self.soul': { kicker: '1.3 · Моя Тишина ★', name: 'Молитва и уединение', desc: 'Внутренняя тишина и духовная опора.', soul: true },
        'self.path': { kicker: '1.4 · Моё Призвание', name: 'Авторский голос', desc: 'Книги, исследования и личная миссия.' },
        'family.council': { kicker: '2.1 · Совет семьи', name: 'Муж, совет и бюджет', desc: 'Общие решения, капитал и баланс быта.' },
        'family.traditions': { kicker: '2.2 · Душа семьи ★', name: 'Традиции и культура', desc: 'Храм семьёй, выставки, ужины и древо рода.', soul: true },
        'family.kids': { kicker: '2.3 · Дети', name: 'Маршрут поколений', desc: '«Сказки Мудрости Юпитера» и треки в вузы («ИнКадр»).' },
        'family.parents': { kicker: '2.4 · Родители', name: 'Старшие и Care', desc: 'Забота о родителях и проверенные сиделки.' },
        'work.income': {
          business: { kicker: '3.1 · Доход семьи', name: 'Прибыль и гранты', desc: 'Денежный поток дела для целей семьи.' },
          career: { kicker: '3.1 · Доход семьи', name: 'Доход и резерв', desc: 'Рост вознаграждения и финансовый резерв.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Команда и ИИ', name: 'Команда и ИИ-штаб', desc: 'ИИ-агенты снимают 40% рутины и сводок.' },
          career: { kicker: '3.2 · Команда и ИИ', name: 'Отдел и ИИ', desc: 'ИИ готовит сводки и черновики писем.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Проекты', name: 'Ключевые запуски', desc: 'Флагманские продукты без ущерба семье.' },
          career: { kicker: '3.3 · Проекты', name: 'Ключевые проекты', desc: 'Проекты в согласии с календарём семьи.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · Вклад и БРИКС', name: 'Вклад и БРИКС', desc: 'Социальная устойчивость и мосты БРИКС.' },
          career: { kicker: '3.4 · Вклад и БРИКС', name: 'Экспертный голос', desc: 'Выступления, БРИКС и наставничество.' }
        }
      },

      matrixRows: [
        ['🧭 Стратегия «Мы»', 'Душа и традиции', 'Маршруты поколений', 'Здоровье и забота', 'Капитал и вклад'],
        ['1. Я · Личное', 'Моё Тело', 'Мой Ум', 'Моя Тишина ★', 'Моё Призвание'],
        ['2. Мы · Семья', 'Совет и бюджет', 'Традиции и храм ★', 'Дети и вузы', 'Родители (Care)'],
        ['3. Работа / Бизнес', 'Доход и гранты', 'Команда и ИИ', 'Ключевые проекты', 'Вклад и БРИКС']
      ],

      bricsBio: [
        'Автор системы — Зинаида Юпитер, DBA: основатель ООО «Юпитер Групп» и агентства «ИнКадр», автор концепции «Семья — главная команда жизни», Победитель «Лидеры России».',
        'Фундамент: собственная внедрённая ИИ-платформа управления и обучения (программа внедрения ИИ для управленческой команды с активами более триллиона рублей под управлением, −40% рутины); экс-советник Российского Красного Креста: с нуля выстроила систему приносящей доход деятельности в 51 регионе.',
        'Контакты: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: { badge: '🔴 Накладка по времени', text: 'Семья и Дело пересеклись по часам — разведите в 1 клик с защитой семьи.', actionLabel: '✨ Развести накладку' },
        blindspot: { badge: '🟠 Забытая сфера (0 шагов)', text: (p) => `На неделе без внимания сфера «${p}». Забронируйте 45 минут для себя.`, actionLabel: '＋ Поставить слот' },
        overloadedMeWork: { badge: '🤖 Ручной перегруз в Деле', text: 'Передайте подготовку черновика и сводки ИИ-помощнице.', actionLabel: 'Поручить ИИ-агенту' },
        synergyHighlight: { badge: '✦ Точки синергии контуров', text: (n) => `Событий-синергий на неделе: ${n} (питают сразу Семью, Я и Дело).`, actionLabel: '🔆 Подсветить синергии' },
        strongHarmony: { badge: '🟢 Неделя сбалансирована', text: 'Накладки разведены, все 12 опор и семейные ритуалы защищены.', actionLabel: '📅 Выгрузить в Календарь' }
      },

      diagnostic: {
        axes: ['ИИ-делегирование', 'Картина «Мы»', 'Душа и традиции', 'Поколения и Care', 'Доход семьи'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. Как вы используете ИИ в работе и рутине?',
            options: [
              { val: 1, label: 'Редко: читаю чаты и пишу вручную' },
              { val: 2, label: 'Точечно для отдельных текстов' },
              { val: 3, label: 'Регулярно для черновиков и сводок' },
              { val: 4, label: 'ИИ снимает ≥ 40% рутины по сводкам' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. Связаны ли Стратегия семьи, Личное и Дело?',
            options: [
              { val: 1, label: 'Тушим пожары и внезапные накладки' },
              { val: 2, label: 'Разные списки без общей картины' },
              { val: 3, label: 'Есть цели, но календари разделены' },
              { val: 4, label: 'Единое полотно с живой подсветкой' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. Защищено ли время на тишину и традиции семьи?',
            options: [
              { val: 1, label: 'Почти не остаётся сил и времени' },
              { val: 2, label: 'Редко, когда спадает аврал' },
              { val: 3, label: 'Семейные вечера раз в 2–3 недели' },
              { val: 4, label: 'Еженедельные ритуалы неприкосновенны' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. Как устроены треки детей, помощь старшим и быт?',
            options: [
              { val: 1, label: 'Вся «вторая смена» на мне одной' },
              { val: 2, label: 'Помогают разово, весь контроль на мне' },
              { val: 3, label: 'Делим с мужем, есть маршрут детей' },
              { val: 4, label: 'Треки детей и помощники без выгорания' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. Как доход дела питает цели семьи?',
            options: [
              { val: 1, label: 'Нестабильно или ценой выгорания' },
              { val: 2, label: 'Стабильно, но без резерва и грантов' },
              { val: 3, label: 'Плановый вклад в бюджет семьи' },
              { val: 4, label: 'Системно растит капитал семьи' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Уровень 1 · Нужна бережная разгрузка', summary: 'Слишком много держится в голове. Начните с 60-сек ритуала и передайте рутину ИИ.', recPillar: 'work.team', recText: 'Настроить ежедневную ИИ-сводку вместо чтения чатов' },
          { min: 55, max: 79, title: 'Уровень 2 · Сборка единой картины', summary: 'Крепкая база, но личные сферы проседают. Включите светофор сфер и карточки семье.', recPillar: 'family.council', recText: 'Провести 20-минутный тёплый Совет семьи за чаем' },
          { min: 80, max: 100, title: 'Уровень 3 · Архитектор гармонии БРИКС', summary: 'Эталонная ясность: стратегия семьи, 3 контура и ИИ работают синхронно.', recPillar: 'work.impact', recText: 'Упаковать кейс для международного трека БРИКС' }
        ]
      }
    },

    en: {
      appName: 'Lady Zi',
      headerBadge: 'Women’s AI Balance Co-Pilot · Unified Canvas',
      headerSubtitle: '60-Sec Daily Relief · Me · Family · Work — Connected & Lit Up (Dr. Zinaida Jupiter, DBA)',
      onbHeaderBtn: '✨ Personalize (60s)',
      paywallBtnFree: '7 Days Free · $1.99',
      paywallBtnActive: 'Plus Active ✓',
      profileBtnPrefix: 'Profile:',
      addBtnLabel: 'Add Step',
      advisorBtnLabel: 'BRICS Index',
      bricsBtnLabel: 'Passport / QR',
      brandbookBtnLabel: '🎨 Brandbook',
      langSwitchTo: 'RU',
      palettes: { rose: '🌸 Peony', sage: '🌿 Sage', lavender: '🪻 Lavender' },
      themeSwitchDark: 'Dark theme',
      themeSwitchLight: 'Light theme',

      jumpNavLabel: 'Quick jump across canvas',
      jumpRitual: '🌸 Today (60s)',
      jumpRadar: '🔆 Radar',
      jumpStrategy: '🧭 Strategy',
      jumpWeek: '🗓 Week',
      jumpContours: '🏛 3 Contours',
      jumpGrants: '🎯 Grants',
      jumpIndex: '📊 Index',

      mobNavAria: 'Mobile navigation',
      mobNavRitual: 'Today',
      mobNavWeek: 'Week',
      mobNavContours: 'Balance',
      mobNavPlusFree: 'Plus · $1.99',
      mobNavPlusActive: 'Plus ✓',

      ritualKicker: '🌸 Gentle Daily AI Ritual for Women · 60 Seconds Without Spreadsheets or Guilt',
      ritualGreeting: (firstName) => `${firstName}, how is your energy today?`,
      ritualSub: 'Tap your energy level and speak for 60 seconds — Lady Zi calms overload, picks 3 doable steps, and writes a warm note to your family without nagging.',
      energyLegend: 'Energy today:',
      energyLow: '🕯 Low Energy · Gentle Mode',
      energySteady: '🌿 Steady Rhythm · Balanced',
      energyHigh: '✨ High Spark · Creating',

      ritualTriggersLabel: '1-Tap Quick Check-In:',
      ritualTriggers: [
        { label: '💭 Carrying it all in my head', text: 'Exhausted holding dinner, kids schedules, and work chats in my head alone — need a calm evening' },
        { label: '🎒 Worried about kids', text: 'School chat buzzing about homework and Saturday 18:30; want warm connection with kids without nagging' },
        { label: '⚡ Work & home colliding', text: 'Thursday 15:30 work call landed on family care; need to resolve clash and ask husband for dinner help' }
      ],
      ritualInputLabel: 'Speak or type what weighs on you in 60 seconds:',
      ritualPlaceholder: 'Tap mic or type what is on your mind: fatigue, kids, dinner, work…',
      ritualVoiceBtn: 'Voice Brain-Dump (60 sec)',
      ritualVoiceListening: 'Listening warmly… speak',
      ritualSubmitBtn: '✨ Relieve Overload & Shape Day',
      ritualCoachBadgeLow: '🕯 Gentle Self-Protection Mode',
      ritualCoachBadgeSteady: '🌿 Calm Balanced Rhythm',
      ritualCoachBadgeHigh: '✨ High-Spark Creation Mode',
      ritualFocusTitles: { self: '1. For Myself (Me)', family: '2. Warmth at Home (We)', work: '3. At Work (with AI)' },
      ritualSosBtn: '❤️ 1-Tap Warm Note to Husband',
      ritualPersonalizeBtn: '✨ Tailor to My Family',

      coachDefaults: {
        low: {
          empathy: 'take a slow breath — you do not have to carry everything solo today. Protect your sleep and nervous system: share dinner care and hand routine to AI.',
          self: '25 phone-free minutes with warm tea and sleep 45 minutes earlier.',
          family: 'Send your husband a 1-tap warm note asking for dinner help and a quiet hug tonight.',
          work: 'Keep just 1 essential decision today and delegate drafts to AI.'
        },
        steady: {
          empathy: 'you are in a grounded rhythm. Focus on just three calm anchors today — everything else is safely held on your canvas.',
          self: 'Protect one solo restoration hour (walk, reading, or quiet reflection).',
          family: 'One warm, logistics-free moment with your partner and kids tonight.',
          work: 'Advance your key weekly step and clear family clashes in 1 tap.'
        },
        high: {
          empathy: 'wonderful creative spark! Channel this wave into your flagship project while keeping tonight’s family boundary warm.',
          self: 'Capture a fresh creative idea or learning milestone while inspired.',
          family: 'Share today’s joy at dinner and plan a weekend outing together.',
          work: 'Make a bold move (launch, partnership, grant) while AI handles admin.'
        }
      },

      viralBarTitle: '💌 1-Tap Warm Cards to Family & Best Friend (WhatsApp / Telegram):',
      viralCards: [
        { id: 'sos_husband', badge: '❤️ Husband · Zero Friction', title: '“Low battery today — need warmth & dinner help”', scenario: 'sos_husband', task: 'Help cover dinner tonight and share 20 quiet minutes together' },
        { id: 'weekend_sync', badge: '🤝 Husband · Weekend', title: '“10-min tea check-in on weekend joy”', scenario: 'partner', task: '10-min tea sync: pick one joyful weekend ritual and split errands' },
        { id: 'kid_warmth', badge: '💛 Child · Support', title: '“Warm proud note without homework nagging”', scenario: 'kids', task: 'I believe in you so much — let’s just hug tonight and talk heart-to-heart' },
        { id: 'friend_gift', badge: '🌸 Friend · Free Gift', title: '“Gift 7 free days of Lady Zi women’s AI”', scenario: 'friend_gift', task: '60-sec mental load relief, family harmony & warm partner cards in Lady Zi' }
      ],

      onbDialogTitle: '✨ Tailor Lady Zi to You in 60 Seconds',
      onbDialogSub: 'Answer 3 quick questions — zero spreadsheets, so your AI co-pilot remembers your family and protects your energy.',
      onbNameLabel: '1. What should Lady Zi call you? *',
      onbNamePlaceholder: 'E.g., Anna',
      onbFamilyLegend: '2. Who is in your main team of life?',
      onbHasPartnerLbl: '🤝 Husband / Partner',
      onbHasKidsLbl: '🎓 Children',
      onbHasParentsLbl: '🤍 Aging Parents',
      onbModeBusinessLbl: '🚀 I run a business / startup',
      onbPainLegend: '3. What drains your energy most right now?',
      onbPains: [
        { val: 'overload', label: '💭 Holding 100 details in my head — tired of doing it solo' },
        { val: 'noself', label: '🕯 Caring for everyone while leaving zero time for my sleep' },
        { val: 'clashes', label: '⚡ Work and home collide, ending evenings with guilt' },
        { val: 'couple', label: '❤️ Wanting warm partner support without household friction' }
      ],
      onbSubmitBtn: '✨ Build My Space',
      onbDoneBanner: (name) => `Ready, ${name}! Your space is tailored to your family.`,

      paywallDialogTitle: '💎 Lady Zi Plus — Your Personal AI Balance Guardian',
      paywallDialogSub: 'Less than half a cup of coffee a month: relieves mental load in 60s and saves up to 8 hrs/week.',
      paywallPlansLegend: 'Choose your plan (7 days $0, cancel in 1 tap):',
      paywallBadgeBest: 'Chosen by 82% of women',
      paywallPlanYearlyTitle: 'Annual Family Balance Pass',
      paywallPlanMonthlyTitle: 'Monthly Pass',
      paywallFeaturesTitle: 'Why women choose Lady Zi over generic AI chats:',
      paywallFeatures: [
        '🌸 Remembers your family, kids & daily energy with zero prompts',
        '🎙 60-second daily voice relief lifting anxiety and mental load',
        '💌 1-tap warm cards to husband & kids — home help without conflict',
        '🔆 Live weekly radar: highlights time clashes & neglected self-care'
      ],
      paywallActivateBtn: '✨ Start 7-Day Free Trial ($0 today)',
      paywallManageActiveBtn: '✓ 7-Day Free Trial Active — Update Plan',
      paywallLegalNote: 'Secure checkout globally across BRICS+. Reminder 2 days before trial ends.',
      paywallActiveStatus: (planPrice) => `💎 Lady Zi Plus Active (7 days free, then ${planPrice}).`,

      radarTitle: '🔆 Live Highlighting Radar: Clashes, Strategy Links & Neglected Spheres',
      radarSub: 'Click any signal, pillar, or family role to light up its connected chain across the canvas',

      sigConflictsTitle: '⚡ Time Clashes',
      sigConflictsActive: (n) => `${n} schedule ${n === 1 ? 'clash' : 'clashes'}`,
      sigConflictsClear: 'No schedule clashes',
      sigConflictsHintActive: 'Click to highlight colliding slots & resolve',
      sigConflictsHintClear: 'Hours aligned · demo clash available',

      sigBlindspotsTitle: '🚦 Attention Traffic Light',
      sigBlindspotsStat: (red, yellow, green) => `🔴 ${red} neglected · 🟡 ${yellow} attention · 🟢 ${green}`,
      sigBlindspotsHint: 'Click to highlight neglected spheres & overload',

      sigSynergyTitle: '✦ Cross-Contour Synergies',
      sigSynergyStat: (n) => `${n} shared power points`,
      sigSynergyHint: 'Where 1 step nourishes Family, Self & Work',

      sigBalanceTitle: '🟢 3-Contour Pulse & AI',
      sigBalanceStat: (sPct, fPct, wPct) => `Me ${sPct}% · Family ${fPct}% · Work ${wPct}%`,
      sigBalanceHint: (hrs) => `Reclaimed via AI & delegation: +${hrs.toFixed(1)} hrs/wk`,

      lensGroupGoals: 'Strategy Pillars:',
      lensGroupActors: 'People & AI:',
      lensResetBtn: '✕ Clear Highlight',
      activeLensBanner: (label, count) => `Highlighting "${label}": ${count} block(s)`,

      lensLabels: {
        conflicts: '⚡ Time Clashes',
        blindspots: '🚦 Neglected Spheres & Risks',
        synergies: '✦ Cross-Contour Synergies',
        'goal:soul': '🕊 Soul & Traditions',
        'goal:mind': '🎓 Mind & Education',
        'goal:body': '🌿 Body & Elder Care',
        'goal:path': '🚀 Path & Capital',
        'actor:me': '👩 Me Solo',
        'actor:partner': '🤝 Husband / Council',
        'actor:kids': '🎓 Children',
        'actor:caregiver': '🤍 Elders & Caregiver',
        'actor:ai': '🤖 AI Staff'
      },

      statusTraffic: {
        red: '🔴 Neglected (0 active)',
        conflict: '⚡ Time Clash',
        yellow: '🟡 Needs Exact Hour',
        overload: '🟡 Solo Overload',
        green: '🟢 On Track'
      },
      fillBlindspotBtn: '＋ Book Protected Hour',
      conflictBadge: '⚡ Clash',
      synergyBadgePrefix: '✦ Links:',
      resolveInlineBtn: '✨ Resolve Clash',

      captureHeading: '✨ Batch AI Triage for School/Work Chats & Weekly Lists',
      captureSub: 'Paste chat messages — Lady Zi maps items across contours and highlights time clashes',
      chaosLabel: 'Chat messages or tasks:',
      chaosPlaceholder: 'E.g.: School chat Olympiad Saturday 11:00 (husband drives); caregiver for Mom Thursday 15:00…',
      voiceBtnText: 'Voice',
      voiceListening: 'Listening…',
      parseSubmitText: 'Map & Highlight on Canvas',
      aiKeyToggleBtn: '🔑 AI Key (Opt.)',
      aiKeyLabel: 'Gemini API Key (stored locally; offline analyzer runs automatically without key):',
      aiKeyPlaceholder: 'Leave blank for offline mode',
      aiKeySaved: 'AI preference saved.',

      searchLabel: 'Search canvas:',
      searchPlaceholder: 'Search task, tradition, family member, or venture…',
      filterAll: 'All steps',
      filterActive: 'Active',
      filterDone: 'Completed',
      filterRituals: '🔁 Rituals',

      pStratTitle: '🧭 Unified Family Strategy "We" (1–3–5 Years) — Crown of System',
      pStratSub: 'Family is the main team of life: click any pillar to light up its steps across Week & 3 Contours',
      pStratPill: 'Click to highlight vertical chain',
      editGoalBtn: '✎ Edit',
      highlightGoalBtn: '🔆 Highlight Links',
      linkedStepsCount: (done, total) => `Steps: ${done} of ${total}`,

      timelineTitle: '🗓 Unified Week at a Glance (Mon — Sun): Contours, Clashes & Synergies',
      timelineSub: '"1. Me" (emerald), "2. Family" (gold), and "3. Work" (sapphire): clashes glow red, synergies carry ✦',
      viewGridBtn: 'Mon–Sun Grid',
      viewListBtn: 'Timeline List',
      simulateBtn: '⚡ Demo Clash',
      rolloverWeekBtn: '🔄 New Week',
      icsExportBtn: '📅 Calendar (.ics)',
      printPlanBtn: '🖨 Print A4',
      resolveBtn: '✨ Smart-Resolve All Clashes (Protect Family)',
      conflictAlertMsg: (dayName, interval, titles) => `Clash (${dayName}, ${interval}): ${titles.join(' ⚡ ')}`,
      resolvedBanner: (movedTo) => `Clashes resolved: work call moved to "${movedTo}", AI prepping brief (+0.8 hrs saved).`,
      rolloverBanner: (archived, resetRituals) => `New week: ${archived} archived, ${resetRituals} rituals refreshed.`,
      icsDownloadedBanner: 'File lady-zi-week.ics ready for calendar import.',
      protectedLabel: '🔒 Family Priority',
      ritualBadge: '🔁 Ritual',
      emptyDaySlot: 'Open',
      contourShort: { self: '1. Me', family: '2. Family', work: '3. Work' },

      days: { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday', FLEX: 'Flexible (no hour)' },
      daysShort: { MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat', SUN: 'Sun', FLEX: 'Flex' },
      goalShort: { soul: '🕊 Soul & Traditions', mind: '🎓 Mind & Education', body: '🌿 Body & Care', path: '🚀 Path & Capital' },

      contoursCanvasTitle: '🏛 Three Contours Side by Side: 1. Me · 2. We (Family) · 3. Work or Business',
      contoursCanvasSub: 'Hover or tap any card to trace its link to Strategy, weekly hours, and sphere traffic lights',

      pSelfTitle: '1. Me · Personal',
      pSelfSub: 'Body · Mind · Quiet · Creative Voice',
      pFamilyTitle: '2. We · Family',
      pFamilySub: 'Husband · Traditions · Kids · Elders',
      familyQuickTemplatesTitle: 'Add Family Ritual:',
      familyQuickBtns: [
        { label: '＋ Family Council', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Weekly Family Council: calendar, budget, and plans' },
        { label: '＋ Wisdom Tale Night', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Read & discuss a folk parable on wisdom with kids' },
        { label: '＋ Elder Care Sync', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Vetted caregiver visit for parents & warm call' }
      ],

      pWorkTitleBusiness: '3. Business & Ventures',
      pWorkTitleCareer: '3. Work & Career',
      pWorkSub: 'Family Capital · Team & AI · Projects · BRICS',
      modeLabelBusiness: 'Business',
      modeLabelCareer: 'Career',

      radarSectionTitle: '🎯 Opportunity Radar: Grants & BRICS Women Startup Windows (2026–2027)',
      radarSectionSub: 'Startup contests, grants, and diplomatic milestones — add to your week in 1 tap:',
      radarToPlanBtn: 'Add to Week',

      pIndexTitle: '📊 AI Harmony Advisor & 60-Sec BRICS Women’s AI Maturity Index',
      pIndexSub: 'Weekly audit + 5-axis BRICS Women’s AI & Harmony Assessment',
      advisorBoxTitle: '🧠 What Your AI Radar Highlighted',
      harmonyScoreLabel: 'Balance Score',
      reclaimedHoursLabel: 'Saved via AI & Family',
      archivedWinsLabel: 'Archived Wins',
      diagBoxTitle: '🌏 60-Second Assessment: BRICS Women’s AI & Harmony Index (5 Axes)',
      diagBoxSub: 'Answer 5 questions — Lady Zi draws your 5-axis radar and suggests a growth step.',
      diagShareBtn: '📲 Share Index',
      diagApplyTipBtn: '＋ Add Growth Step',

      footerFormula: 'Lady Zi · Women’s AI Balance & Family Co-Pilot (7 Days Free · $1.99/mo)',

      itemDialogAddTitle: 'Add Step or Ritual',
      itemDialogEditTitle: 'Edit Step',
      addTitleLabel: 'Task or ritual description *',
      addNoteLabel: 'Notes / details (optional)',
      addNotePlaceholder: 'Venue, points, or instructions…',
      addPillarLabel: 'Primary Contour & Pillar',
      addSynergyLegend: '✦ Synergy With Sister Contours (2–3 spheres)',
      synergyOptions: [
        { val: 'self.soul', label: '1. Me · Quiet & Soul' },
        { val: 'self.path', label: '1. Me · Creative Voice' },
        { val: 'family.council', label: '2. Family · Council & Budget' },
        { val: 'family.kids', label: '2. Family · Kids' },
        { val: 'work.income', label: '3. Work · Income' },
        { val: 'work.projects', label: '3. Work · Projects' }
      ],
      addDayLabel: 'Day of Week',
      addStartLabel: 'Start',
      addEndLabel: 'End',
      addGoalLabel: 'Family Strategy Pillar "We"',
      addRecurringLabel: '🔁 Weekly Ritual',
      addProtectedLabel: '🔒 Priority Family / Soul Slot',
      addDelegateLegend: 'Owner / Delegation',
      cancelBtn: 'Cancel',
      saveItemBtn: 'Save on Canvas',

      strategyDialogTitle: 'Customize Family Strategy Pillar (1–3–5 Years)',
      editGoalTitleLabel: 'Pillar Title *',
      editGoalMembersLabel: 'Members in "We" *',
      editGoalHorizonLabel: '1–3–5 Year Vector *',
      saveStrategyBtn: 'Update Strategy',

      profileDialogTitle: 'Woman Profile & "We" Team',
      profileSelectLegend: 'Choose preset or customize:',
      profileOwnerLabel: 'Your Name',
      profilePartnerLabel: 'Partner / Family Council',
      profileKidsLabel: 'Children & Tracks',
      profileCareLabel: 'Care / Home Helpers',
      profileSaveBtn: 'Apply Profile',

      shareDialogTitle: 'Warm Family Card & Delegation',
      shareScenarioLegend: 'Recipient & tone:',
      shareScenarios: {
        sos_husband: '❤️ Husband: gentle low-battery & dinner note',
        partner: '🤝 Husband / Family Chat',
        kids: '💛 Child (warm support, no nagging)',
        caregiver: '🤍 Vetted Caregiver',
        ai: '🤖 AI Agent / Team',
        boundary: '🛡 Polite Call Reschedule on Clash',
        friend_gift: '🌸 Friend: gift 7 free days of Lady Zi'
      },
      shareMsgLabel: 'Ready-to-send card (editable):',
      nativeShareBtn: '📲 Share in 1 Tap',
      copyBtn: 'Copy Text',
      copiedBtn: 'Copied ✓',

      bricsDialogTitle: 'Lady Zi — System Passport, QR & Data',
      bricsQuote: '“Building skills helps a person walk the path with confidence, while strategy answers the main question: where to go.”',
      matrixCaption: 'Matrix linking Family Strategy and 3 Contours in Lady Zi',
      thContour: 'Layer / Contour',
      qrBoxTitle: 'Instant Mobile QR',
      qrBoxSub: 'Scan with smartphone camera to open Lady Zi mobile AI co-pilot.',
      dataToolsTitle: 'Export, Print & Backup',
      exportJsonBtn: '💾 Download Backup (.json)',
      importJsonBtn: '📂 Restore Backup (.json)',
      importSuccessBanner: 'Backup restored!',
      importErrorBanner: 'Invalid JSON format.',
      resetDemoBtn: '↺ Restore Demo With Highlights',
      bricsCloseBtn: 'Done',

      quickAddCardBtn: '＋ Step',
      editActionLabel: 'Edit',
      shareActionLabel: 'Share',
      deleteActionLabel: 'Remove',

      delegatesDefault: { me: 'Me · Solo', partner: 'We / Husband', kids: 'Kids', caregiver: 'Caregiver', ai: 'AI Agent' },

      parsedBanner: (n, conflictsCount, hrs) =>
        `Added: ${n} · ${conflictsCount > 0 ? `⚡ clashes: ${conflictsCount}` : 'slots clear'} · +${hrs.toFixed(1)} hrs saved.`,
      voiceUnsupported: 'Speech input unavailable in this browser — tap a quick chip or type.',

      presets: [
        {
          label: 'Demo 1 · Chats & Clash',
          text: '48 messages in school chat about Saturday Math Olympiad at 18:30 (husband drives); confirm vetted caregiver for Mom Thursday 10:00; review 1-page AI sales brief; Sunday 10:00 spiritual service & art exhibition with the whole family'
        },
        {
          label: 'Demo 2 · Family & Grant',
          text: 'Wednesday 11:00 personal English & reading; Tuesday 19:00 family council on budget with husband; assign AI agent to draft grant; read a tale from Tales of Jupiter Wisdom with kids tonight'
        },
        {
          label: 'BRICS · Startup',
          text: 'Prepare Lady Zi startup application for BRICS Contest; confirm parents care for travel days; block quiet hour Friday; host Saturday 18:00 family dinner'
        }
      ],

      pillars: {
        'self.body': { kicker: '1.1 · My Body', name: 'Sleep, Checkups & Vitality', desc: 'Recovery, checkups, movement, and sleep.' },
        'self.mind': { kicker: '1.2 · My Mind', name: 'Learning & Books', desc: 'Reading, languages, and AI fluency.' },
        'self.soul': { kicker: '1.3 · My Quiet ★', name: 'Prayer & Solitude', desc: 'Inner quiet and spiritual grounding.', soul: true },
        'self.path': { kicker: '1.4 · My Calling', name: 'Personal Voice', desc: 'Books, research, and personal mission.' },
        'family.council': { kicker: '2.1 · Family Council', name: 'Husband & Budget', desc: 'Shared decisions, capital, and home balance.' },
        'family.traditions': { kicker: '2.2 · Shared Soul ★', name: 'Traditions & Culture', desc: 'Sunday service, exhibitions, dinners, roots.', soul: true },
        'family.kids': { kicker: '2.3 · Kids Track', name: 'Generational Route', desc: 'Tales of Jupiter Wisdom & university tracks (InKadr).' },
        'family.parents': { kicker: '2.4 · Elder Care', name: 'Parents & Care', desc: 'Elder attention and vetted caregivers.' },
        'work.income': {
          business: { kicker: '3.1 · Family Capital', name: 'Profit & Grants', desc: 'Business cashflow serving family goals.' },
          career: { kicker: '3.1 · Family Capital', name: 'Income & Reserve', desc: 'Income growth and family reserve.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Team & AI', name: 'Team & AI Staff', desc: 'AI agents absorb 40% of routine & briefs.' },
          career: { kicker: '3.2 · Team & AI', name: 'Team & AI', desc: 'AI prepares 1-page briefs and drafts.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Projects', name: 'Key Launches', desc: 'Flagship products protecting family hours.' },
          career: { kicker: '3.3 · Projects', name: 'Key Projects', desc: 'Projects aligned with family calendar.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · BRICS & Impact', name: 'Impact & BRICS', desc: 'Social sustainability and BRICS bridges.' },
          career: { kicker: '3.4 · BRICS & Impact', name: 'Public Voice', desc: 'Speaking, BRICS groups, and mentoring.' }
        }
      },

      matrixRows: [
        ['🧭 Unified "We"', 'Soul & Traditions', 'Generational Growth', 'Vitality & Care', 'Capital & Impact'],
        ['1. Me · Personal', 'My Body', 'My Mind', 'My Quiet ★', 'My Calling'],
        ['2. We · Family', 'Council & Budget', 'Traditions & Faith ★', 'Kids & Universities', 'Parents (Care)'],
        ['3. Work / Business', 'Income & Grants', 'Team & AI Staff', 'Key Projects', 'Impact & BRICS']
      ],

      bricsBio: [
        'Created by Dr. Zinaida Jupiter, DBA — Founder of Jupiter Group LLC & InKadr Agency; author of "Family as the Main Team of Life"; Winner of "Leaders of Russia".',
        'Track Record: Proprietary AI Management & Training Platform for an executive team managing over 1 trillion RUB in assets (−40% routine); Former Advisor to the Russian Red Cross — built a self-sustaining revenue system from scratch across 51 regions.',
        'Contacts: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: { badge: '🔴 Time Clash', text: 'Family and Work collide — resolve in 1 click protecting family priority.', actionLabel: '✨ Resolve Clash' },
        blindspot: { badge: '🟠 Neglected Sphere (0 active)', text: (p) => `Unattended sphere: "${p}". Book 45 protected minutes.`, actionLabel: '＋ Book Slot' },
        overloadedMeWork: { badge: '🤖 Manual Work Overload', text: 'Delegate first drafts and summaries to your AI co-pilot.', actionLabel: 'Delegate to AI' },
        synergyHighlight: { badge: '✦ Multi-Contour Synergies', text: (n) => `${n} synergy events strengthen Family, Self, and Work together.`, actionLabel: '🔆 Highlight Synergies' },
        strongHarmony: { badge: '🟢 Week in Harmony', text: 'Clashes resolved, all 12 pillars and family rituals protected.', actionLabel: '📅 Export Calendar' }
      },

      diagnostic: {
        axes: ['Applied AI', 'Unified "We"', 'Soul & Culture', 'Generations & Care', 'Family Capital'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. How do you use AI in work and routine?',
            options: [
              { val: 1, label: 'Rarely: manual chats and reports' },
              { val: 2, label: 'Occasionally for isolated texts' },
              { val: 3, label: 'Regularly for drafts and briefs' },
              { val: 4, label: 'AI absorbs ≥ 40% routine via digests' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. Are Family Strategy, Self, and Work connected?',
            options: [
              { val: 1, label: 'Firefighting and sudden clashes' },
              { val: 2, label: 'Separate lists, no full picture' },
              { val: 3, label: 'Shared goals, separate calendars' },
              { val: 4, label: 'One living canvas with live highlights' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. Is weekly time for quiet and family traditions protected?',
            options: [
              { val: 1, label: 'Almost no energy or time left' },
              { val: 2, label: 'Rarely when work slows down' },
              { val: 3, label: 'Family evenings every 2–3 weeks' },
              { val: 4, label: 'Weekly rituals are non-negotiable' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. How are kids tracks, elder care, and home shared?',
            options: [
              { val: 1, label: 'Full "second shift" on me alone' },
              { val: 2, label: 'Ad-hoc help, all mental load on me' },
              { val: 3, label: 'Shared with spouse + kids track' },
              { val: 4, label: 'Kids tracks & vetted helpers, zero burnout' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. How does work income nourish family goals?',
            options: [
              { val: 1, label: 'Unstable or at cost of burnout' },
              { val: 2, label: 'Stable, lacking reserves or grants' },
              { val: 3, label: 'Planned contribution to family budget' },
              { val: 4, label: 'Systematically grows family capital' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Level 1 · Needs Gentle Relief', summary: 'Too much sits in your head. Start with the 60s daily ritual and delegate routine to AI.', recPillar: 'work.team', recText: 'Set up a daily AI brief instead of manual chat scanning' },
          { min: 55, max: 79, title: 'Level 2 · Connecting the Canvas', summary: 'Solid base, though self-care slips. Use sphere traffic lights and warm family cards.', recPillar: 'family.council', recText: 'Hold a 20-min warm Family Council over tea' },
          { min: 80, max: 100, title: 'Level 3 · BRICS Harmony Architect', summary: 'Exemplary clarity: family strategy, 3 contours, and AI run in harmony.', recPillar: 'work.impact', recText: 'Package your case for BRICS international partnerships' }
        ]
      }
    }
  };

  function buildOpportunities() {
    return [
      { id: 'opp-senezh', deadline: '25–28.02.2027', pillar: 'work.impact', goal: 'path', ruTitle: 'Финал «Женщина-лидер. БРИКС» в «Сенеже» + Единое окно БРИКС+', enTitle: 'Senezh Finale "Woman Leader. BRICS" & BRICS+ Single Window', ruDesc: 'Защита международного флагмана и показ стартапа Lady Zi.', enDesc: 'BRICS+ flagship defense and live Lady Zi startup showcase.' },
      { id: 'opp-brics-startup', deadline: '06–08.2027', pillar: 'work.projects', goal: 'path', ruTitle: 'BRICS Women’s Startups Contest 2027 + Августовский Demo Day', enTitle: 'BRICS Women’s Startups Contest 2027 & August Demo Day', ruDesc: 'Масштабирование подписки Lady Zi (149 ₽ / $1.99) на страны БРИКС+.', enDesc: 'Scaling Lady Zi ($1.99/mo B2C SaaS) across BRICS+ cohorts.' },
      { id: 'opp-alliance', deadline: '01–03.2027', pillar: 'work.impact', goal: 'mind', ruTitle: 'Женский альянс в сфере ИИ и исследование «Женщина-лидер будущего»', enTitle: 'Women’s AI Alliance & Research "Future Woman Leader"', ruDesc: 'Методология и индекс баланса семьи и ИИ к V ЕЖФ.', enDesc: 'Family-centric human capital & AI index ahead of V EWF.' },
      { id: 'opp-grants-rf', deadline: '02–04.2027', pillar: 'work.income', goal: 'path', ruTitle: 'Гранты РФ (ФСИ «Старт-ИИ», ПФКИ, i.moscow)', enTitle: 'Russian AI & Cultural Grants (Start-AI, PFCI, i.moscow)', ruDesc: 'Софинансирование R&D ИИ-помощницы и семейного контура.', enDesc: 'Non-dilutive R&D funding for people-centric AI & family tools.' }
    ];
  }

  function buildProfilePresets() {
    return {
      brics_zinaida: {
        id: 'brics_zinaida',
        labelRu: 'Зинаида Юпитер · БРИКС Демо',
        labelEn: 'Dr. Zinaida Jupiter · BRICS Demo',
        ownerRu: 'Зинаида Юпитер, DBA',
        ownerEn: 'Dr. Zinaida Jupiter, DBA',
        workMode: 'business',
        energy: 'steady',
        pain: 'clashes',
        team: {
          ru: { me: 'Я · Лично', partner: 'Мы / Муж и Совет семьи', kids: 'Дети (МГУ · КНР)', caregiver: 'Помощница / Сиделка', ai: 'ИИ-штаб (агенты)' },
          en: { me: 'Me · Solo', partner: 'We / Husband & Council', kids: 'Kids (MSU · China)', caregiver: 'Vetted Caregiver', ai: 'Digital AI Staff' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа, вера и традиции рода ★', kickerEn: 'Pillar I · Soul, Faith & Family Roots ★', membersRu: 'Я · Муж · Дети · Старшие родители', membersEn: 'Me · Husband · Children · Parents', titleRu: 'Духовный стержень и память поколений', titleEn: 'Spiritual Core & Family Heritage', horizonRu: 'Защищённые часы семьи без гаджетов: воскресный храм и выставки, субботние ужины и альбом родословной.', horizonEn: 'Device-free family rituals: Sunday service & exhibitions, Saturday dinners, and family tree.' },
          { id: 'mind', soul: false, kickerRu: 'Опора II · Ум и маршруты поколений', kickerEn: 'Pillar II · Mind & Generational Routes', membersRu: 'Я (DBA) · Сын (физфак МГУ) · Дочь (МГУ-ППИ, КНР)', membersEn: 'Me (DBA) · Son (MSU Physics) · Daughter (MSU-BIT China)', titleRu: 'Стратегическое мышление и ведущие вузы', titleEn: 'Strategic Thinking & Top Universities', horizonRu: 'Мудрость через «Сказки Мудрости Юпитера» и образовательные маршруты РФ — КНР — БРИКС («ИнКадр»).', horizonEn: 'Wisdom via Tales of Jupiter Wisdom and Russia — China — BRICS tracks (InKadr).' },
          { id: 'body', soul: false, kickerRu: 'Опора III · Тело, ресурс и забота', kickerEn: 'Pillar III · Vitality & Elder Care', membersRu: 'Я · Муж · Родители · Помощники', membersEn: 'Me · Husband · Parents · Caregivers', titleRu: 'Здоровье поколений и дом без выгорания', titleEn: 'Family Health & Zero Home Burnout', horizonRu: 'Чекапы и защита сна, бережная опора старшим через проверенных сиделок (Care Economy).', horizonEn: 'Checkups, sleep protection, and elder support via vetted caregivers (Care Economy).' },
          { id: 'path', soul: false, kickerRu: 'Опора IV · Путь, капитал и созидание', kickerEn: 'Pillar IV · Path, Capital & BRICS Impact', membersRu: 'Совет семьи · ООО «Юпитер Групп» · ИИ-штаб', membersEn: 'Family Council · Jupiter Group LLC · AI Staff', titleRu: 'Устойчивый доход и польза в БРИКС+', titleEn: 'Sustainable Cashflow & BRICS+ Impact', horizonRu: 'Прибыль и гранты питают цели семьи; ИИ снимает 40% рутины; мосты БРИКС растут в гармонии с домом.', horizonEn: 'Cashflow nourishes family goals; AI absorbs 40% routine; BRICS bridges grow with family.' }
        ],
        items: [
          { id: 'z1', pillar: 'self.body', synergyPillars: [], day: 'WED', start: '08:30', end: '09:30', goal: 'body', recurring: true, protected: true, ru: 'Личная утренняя тренировка, чекап и защита сна 7,5 ч', en: 'Solo morning workout, checkup & 7.5h sleep protection', noteRu: 'Уведомления отключены', noteEn: 'Notifications muted', delegate: 'me', done: false },
          { id: 'z3', pillar: 'self.soul', synergyPillars: [], day: 'FRI', start: '14:00', end: '15:00', goal: 'soul', recurring: true, protected: true, ru: 'Час личной тишины, молитвы и дневника наедине с собой', en: 'Solo quiet hour of prayer & journaling', delegate: 'me', done: false },
          { id: 'z4', pillar: 'self.path', synergyPillars: ['family.kids', 'work.projects'], day: 'FLEX', start: '', end: '', goal: 'path', recurring: false, protected: false, ru: 'Глава книги «Семья — главная команда жизни» (автор — Зинаида Юпитер, DBA)', en: 'Book chapter "Family — The Main Team of Life" (Dr. Zinaida Jupiter, DBA)', delegate: 'me', done: false },
          { id: 'z5', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', goal: 'path', recurring: true, protected: true, ru: 'Семейный совет с мужем: бюджет, поездки и планы недели', en: 'Family council with husband: budget, travel & weekly plans', delegate: 'partner', done: true },
          { id: 'z6', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '10:00', end: '13:00', goal: 'soul', recurring: true, protected: true, ru: 'Воскресный выход всей семьёй в храм и на выставку', en: 'Sunday spiritual service & exhibition with the whole family', delegate: 'partner', done: false },
          { id: 'z7', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SAT', start: '18:00', end: '20:30', goal: 'soul', recurring: true, protected: true, ru: 'Субботний семейный ужин без гаджетов и родословная семьи', en: 'Device-free Saturday family dinner & family tree stories', delegate: 'partner', done: false },
          { id: 'z8', pillar: 'family.kids', synergyPillars: ['work.projects', 'self.path'], day: 'WED', start: '20:00', end: '21:00', goal: 'mind', recurring: true, protected: true, ru: 'Созвон с сыном (физфак МГУ) и дочерью (МГУ-ППИ, КНР) + «Сказки Мудрости Юпитера»', en: 'Call with son (MSU Physics) & daughter (MSU-BIT China) + Tales of Jupiter Wisdom', delegate: 'me', done: false },
          { id: 'z9', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '15:00', end: '16:30', goal: 'body', recurring: true, protected: true, ru: 'Видеозвонок с родителями и сверка графика проверенной сиделки', en: 'Video call with parents & vetted caregiver check-in', delegate: 'caregiver', done: false },
          { id: 'z10', pillar: 'work.income', synergyPillars: ['family.council'], day: 'MON', start: '11:00', end: '12:00', goal: 'path', recurring: true, protected: false, ru: 'Сверка прибыли и юнит-экономики подписки Lady Zi (149 ₽ / $1.99)', en: 'Profit review & Lady Zi ($1.99/mo) unit economics', delegate: 'ai', done: false },
          { id: 'z11', pillar: 'work.team', synergyPillars: [], day: 'WED', start: '10:00', end: '10:30', goal: 'path', recurring: true, protected: false, ru: 'Утренняя 1-страничная сводка от ИИ-сотрудников (−40% чтения чатов)', en: 'Morning 1-page digest from AI staff (−40% chat review)', delegate: 'ai', done: true },
          { id: 'z12', pillar: 'work.projects', synergyPillars: ['work.impact'], day: 'THU', start: '15:30', end: '16:30', goal: 'mind', recurring: false, protected: false, ru: 'Рабочий созвон с командой БРИКС+ и релиз стартапа Lady Zi', en: 'Working call with BRICS+ team & Lady Zi startup release', delegate: 'me', done: false },
          { id: 'z13', pillar: 'work.impact', synergyPillars: ['family.parents'], day: 'FRI', start: '11:00', end: '12:00', goal: 'path', recurring: false, protected: false, ru: 'Кейс экономики заботы (51 регион) для репозитория БРИКС', en: 'Care Economy (51 regions) case for BRICS Repository', delegate: 'ai', done: true }
        ]
      },

      social_ngo: {
        id: 'social_ngo',
        labelRu: 'Лидер соцпроекта / НКО',
        labelEn: 'Social Enterprise Leader',
        ownerRu: 'Лидер соцпроекта',
        ownerEn: 'Social Leader',
        workMode: 'business',
        energy: 'steady',
        pain: 'overload',
        team: {
          ru: { me: 'Я · Лично', partner: 'Муж и семья', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-ассистент' },
          en: { me: 'Me · Solo', partner: 'Spouse & Family', kids: 'Kids', caregiver: 'Helper', ai: 'AI Assistant' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа ★', kickerEn: 'Pillar I · Soul ★', membersRu: 'Я и семья', membersEn: 'Me & Family', titleRu: 'Служение без выгорания дома', titleEn: 'Impact Without Home Burnout', horizonRu: 'Защищённое воскресенье для семьи и традиций.', horizonEn: 'Protected Sundays for family traditions.' },
          { id: 'mind', soul: false, kickerRu: 'Опора II · Ум', kickerEn: 'Pillar II · Mind', membersRu: 'Я и дети', membersEn: 'Me & Kids', titleRu: 'ИИ-навыки и учёба детей', titleEn: 'AI Fluency & Kids Growth', horizonRu: 'ИИ для отчётов и совместное чтение с детьми.', horizonEn: 'AI for reports and reading with kids.' },
          { id: 'body', soul: false, kickerRu: 'Опора III · Тело', kickerEn: 'Pillar III · Body', membersRu: 'Я и родители', membersEn: 'Me & Parents', titleRu: 'Сон и помощь близким', titleEn: 'Sleep & Shared Care', horizonRu: 'Режим сна и помощники для родителей.', horizonEn: 'Restful sleep and helpers for parents.' },
          { id: 'path', soul: false, kickerRu: 'Опора IV · Доход', kickerEn: 'Pillar IV · Income', membersRu: 'Команда и ИИ', membersEn: 'Team & AI', titleRu: 'Самоокупаемость и гранты', titleEn: 'Earned Income & Grants', horizonRu: 'Гранты, отчётность с ИИ и платные услуги.', horizonEn: 'Grants, AI reporting, and paid services.' }
        ],
        items: [
          { id: 'n1', pillar: 'self.body', synergyPillars: [], day: 'WED', start: '08:00', end: '09:00', goal: 'body', recurring: true, protected: true, ru: 'Прогулка без телефона и режим сна', en: 'Phone-free walk & sleep check', delegate: 'me', done: true },
          { id: 'n2', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '11:00', end: '14:00', goal: 'soul', recurring: true, protected: true, ru: 'Семейное воскресенье: храм и обед', en: 'Family Sunday: service & lunch', delegate: 'partner', done: false },
          { id: 'n3', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '12:30', goal: 'body', recurring: true, protected: true, ru: 'Помощница у мамы и продукты', en: 'Caregiver for Mom & groceries', delegate: 'caregiver', done: false },
          { id: 'n4', pillar: 'work.income', synergyPillars: ['family.council'], day: 'MON', start: '10:00', end: '11:30', goal: 'path', recurring: false, protected: false, ru: 'Черновик гранта с ИИ', en: 'Grant draft with AI', delegate: 'ai', done: false }
        ]
      },

      personal_clean: {
        id: 'personal_clean',
        labelRu: 'Моя семья · Личный старт',
        labelEn: 'My Family · Personal Start',
        ownerRu: 'Анна',
        ownerEn: 'Anna',
        workMode: 'career',
        energy: 'steady',
        pain: 'overload',
        team: {
          ru: { me: 'Я · Лично', partner: 'Муж и семья', kids: 'Дети', caregiver: 'Помощники', ai: 'ИИ Lady Zi' },
          en: { me: 'Me · Solo', partner: 'Husband & Family', kids: 'Kids', caregiver: 'Helpers', ai: 'Lady Zi AI' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа и тепло ★', kickerEn: 'Pillar I · Soul & Warmth ★', membersRu: 'Я и семья', membersEn: 'Me & Family', titleRu: 'Тёплые вечера и покой', titleEn: 'Warm Evenings & Peace', horizonRu: 'Общий семейный ритуал и час личной тишины каждую неделю.', horizonEn: 'One shared family ritual and one solo quiet hour weekly.' },
          { id: 'mind', soul: false, kickerRu: 'Опора II · Развитие', kickerEn: 'Pillar II · Growth', membersRu: 'Я и дети', membersEn: 'Me & Kids', titleRu: 'Развитие без гонки', titleEn: 'Calm Growth', horizonRu: 'ИИ-навыки для экономии времени и поддержка детей.', horizonEn: 'AI skills saving time and warm kids support.' },
          { id: 'body', soul: false, kickerRu: 'Опора III · Бережность', kickerEn: 'Pillar III · Care', membersRu: 'Я и близкие', membersEn: 'Me & Loved Ones', titleRu: 'Сон и дом без «второй смены»', titleEn: 'Sleep & Shared Home', horizonRu: 'Высыпаться и делить быт с близкими без вины.', horizonEn: 'Sleep well and share home care without guilt.' },
          { id: 'path', soul: false, kickerRu: 'Опора IV · Достаток', kickerEn: 'Pillar IV · Prosperity', membersRu: 'Бюджет и дело', membersEn: 'Budget & Work', titleRu: 'Доход в здоровых границах', titleEn: 'Income With Healthy Boundaries', horizonRu: 'Растить доход с ИИ, оставляя вечера для любви.', horizonEn: 'Grow income with AI while keeping evenings free.' }
        ],
        items: [
          { id: 'c1', pillar: 'self.soul', synergyPillars: [], day: 'FRI', start: '18:30', end: '19:30', goal: 'soul', recurring: true, protected: true, ru: 'Мой час тишины и отдыха без телефона', en: 'My protected solo quiet hour (phone-free)', delegate: 'me', done: false },
          { id: 'c2', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '11:00', end: '14:00', goal: 'soul', recurring: true, protected: true, ru: 'Воскресный завтрак и прогулка всей семьёй', en: 'Sunday family brunch & walk together', delegate: 'partner', done: false },
          { id: 'c3', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:30', end: '20:00', goal: 'path', recurring: true, protected: true, ru: '20 минут с мужем за чаем: план недели', en: '20-min tea sync with husband', delegate: 'partner', done: false },
          { id: 'c4', pillar: 'work.team', synergyPillars: [], day: 'MON', start: '09:30', end: '10:00', goal: 'path', recurring: true, protected: false, ru: 'Голосовая разгрузка недели в Lady Zi (60 сек)', en: '60-sec Monday voice dump in Lady Zi', delegate: 'ai', done: false }
        ]
      }
    };
  }

  function buildMessageTemplate(scenario, lang, taskText, slotLabel, ownerName) {
    const cleanSlot = slotLabel && slotLabel !== 'Гибко' && slotLabel !== 'Flex' ? ` (${slotLabel})` : '';
    if (lang === 'en') {
      switch (scenario) {
        case 'sos_husband':
          return `My love ❤️ My battery is really low today. Could you help me tonight${cleanSlot}:\n\n• ${taskText}\n\nA warm hug and quiet evening together would mean so much 🙏\n— via Lady Zi 🌸`;
        case 'caregiver':
          return `Hello! Confirming our care plan via Lady Zi${cleanSlot}:\n\n• ${taskText}\n\nPlease check wellness and send a quick note afterward. Thank you! 🙏`;
        case 'kids':
          return `Sweetheart, just a warm note ❤️\n\n• ${taskText}\n\nLove you and can’t wait to hug you tonight! 💛`;
        case 'ai':
          return `AI Brief [${ownerName}]:\n• Goal: ${taskText}\n• Window: ${slotLabel || 'This week'}\n• Output: 1-page summary with 3 decisions & drafts.`;
        case 'boundary':
          return `Thank you! That slot${cleanSlot} overlaps with a protected family commitment. Could we speak Monday at 11:00 AM instead? My assistant will send a 1-page brief.`;
        case 'friend_gift':
          return `Hey! 🌸 Try Lady Zi — a 60-sec women’s AI balance co-pilot that clears mental overload and writes warm notes to our husbands:\n\n• ${taskText}\n\n7 days free: https://jupiter-wisdom-tales.com`;
        default:
          return `Hey love! Quick warm sync for our family week${cleanSlot}:\n\n• ${taskText}\n\nDoes this work smoothly for you? ❤️`;
      }
    }

    switch (scenario) {
      case 'sos_husband':
        return `Родной, пишу бережно и с теплом ❤️ У меня сегодня совсем на нуле батарейка. Подхватишь вечером${cleanSlot}?\n\n• ${taskText}\n\nПросто обними меня вечером и побудем в тишине вдвоём 🙏\n— карточка из моей Lady Zi 🌸`;
      case 'caregiver':
        return `Здравствуйте! Подтверждаем план заботы через Lady Zi${cleanSlot}:\n\n• ${taskText}\n\nПроверьте самочувствие и напишите весточку. Спасибо! 🙏`;
      case 'kids':
        return `Родной мой человек, тёплое слово для тебя ❤️\n\n• ${taskText}\n\nОчень люблю и горжусь тобой! 💛`;
      case 'ai':
        return `ТЗ ИИ-помощнику [${ownerName}]:\n• Задача: ${taskText}\n• Окно: ${slotLabel || 'На неделе'}\n• Итог: сводка на 1 стр. (3 вывода и черновик).`;
      case 'boundary':
        return `Благодарю! В этом окне${cleanSlot} у меня защищённое семейное время. Предлагаю созвониться в понедельник в 11:00 — ИИ подготовит краткую сводку.`;
      case 'friend_gift':
        return `Привет, дорогая! 🌸 Попробуй Lady Zi — бережная ИИ-помощница для женщин: за 60 сек снимает перегруз в голове и пишет тёплые карточки мужу без ссор:\n\n• ${taskText}\n\n7 дней бесплатно: https://jupiter-wisdom-tales.com`;
      default:
        return `Родной, давай сверимся по нашей семейной неделе${cleanSlot}:\n\n• ${taskText}\n\nУдобно ли тебе это окно? ❤️`;
    }
  }

  const QR_CAPACITIES_L = [0, 17, 32, 53, 78];
  const QR_TOTAL_CODEWORDS = [0, 26, 44, 70, 100];
  const QR_EC_CODEWORDS_L = [0, 7, 10, 15, 20];
  const QR_ALIGNMENT = [[], [], [6, 18], [6, 22], [6, 26]];

  function gfMul(x, y) {
    let r = 0;
    for (let i = 7; i >= 0; i -= 1) r = ((r << 1) ^ ((r >>> 7) * 0x11d)) ^ (((y >>> i) & 1) * x);
    return r & 0xff;
  }

  function rsRemainder(data, degree) {
    const div = new Uint8Array(degree);
    div[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i += 1) {
      for (let j = 0; j < degree; j += 1) {
        div[j] = gfMul(div[j], root);
        if (j + 1 < degree) div[j] ^= div[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    const rem = new Uint8Array(degree);
    for (const b of data) {
      const factor = b ^ rem[0];
      rem.copyWithin(0, 1);
      rem[degree - 1] = 0;
      for (let i = 0; i < degree; i += 1) rem[i] ^= gfMul(div[i], factor);
    }
    return rem;
  }

  function generateQrMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver <= 4 && bytes.length > QR_CAPACITIES_L[ver]) ver += 1;
    if (ver > 4) return generateQrMatrix('https://jupiter-wisdom-tales.com');

    const dataCap = QR_TOTAL_CODEWORDS[ver] - QR_EC_CODEWORDS_L[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j += 1) val = (val << 1) | bits[i + j];
      dataBytes.push(val);
    }
    let padToggle = 0;
    while (dataBytes.length < dataCap) {
      dataBytes.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle += 1;
    }

    const allCodewords = [...dataBytes, ...rsRemainder(dataBytes, QR_EC_CODEWORDS_L[ver])];
    const size = ver * 4 + 17;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    const setFunc = (x, y, dark) => {
      if (x >= 0 && x < size && y >= 0 && y < size) {
        modules[y][x] = dark;
        isFunc[y][x] = true;
      }
    };

    const drawFinder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunc(cx + dx, cy + dy, dist !== 2 && dist !== 4);
        }
      }
    };

    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);

    for (let i = 0; i < size; i += 1) {
      if (!isFunc[6][i]) setFunc(i, 6, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(6, i, i % 2 === 0);
    }

    for (const ay of QR_ALIGNMENT[ver]) {
      for (const ax of QR_ALIGNMENT[ver]) {
        if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) setFunc(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }

    for (let i = 0; i <= 8; i += 1) {
      if (i !== 6) {
        if (!isFunc[8][i]) setFunc(i, 8, false);
        if (!isFunc[i][8]) setFunc(8, i, false);
      }
    }
    for (let i = 0; i < 8; i += 1) {
      setFunc(size - 1 - i, 8, false);
      if (i < 7) setFunc(8, size - 1 - i, false);
    }
    setFunc(8, size - 8, true);

    let bitIdx = 0;
    const totalBits = allCodewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
          if (!isFunc[y][x] && bitIdx < totalBits) {
            const dark = ((allCodewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
            modules[y][x] = dark !== ((x + y) % 2 === 0);
            bitIdx += 1;
          }
        }
      }
    }

    const getFmtBit = (i) => ((0x77c4 >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i += 1) setFunc(8, i, getFmtBit(i));
    setFunc(8, 7, getFmtBit(6));
    setFunc(8, 8, getFmtBit(7));
    setFunc(7, 8, getFmtBit(8));
    for (let i = 9; i < 15; i += 1) setFunc(14 - i, 8, getFmtBit(i));
    for (let i = 0; i < 8; i += 1) setFunc(size - 1 - i, 8, getFmtBit(i));
    for (let i = 8; i < 15; i += 1) setFunc(8, size - 15 + i, getFmtBit(i));
    setFunc(8, size - 8, true);

    return modules;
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
