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

      ritualKicker: 'Ежедневный ритуал · 60 секунд тишины и ясности',
      ritualGreeting: (firstName) => `${firstName}, как ты чувствуешь себя сегодня?`,
      ritualSub: 'Отметь свой ритм и коснись живой сферы голоса — я сниму лишнее напряжение и соберу три спокойные опоры дня.',
      energyLegend: 'Твоё состояние:',
      energyLow: 'Мало сил · бережём меня',
      energySteady: 'Ровный ритм',
      energyHigh: 'На подъёме · творю',

      ritualTriggersLabel: 'Или выбери готовую мысль в одно касание:',
      ritualTriggers: [
        { label: 'Всё держу в голове, устала', text: 'Устала держать всё в голове одна: ужин, школа детей и рабочие чаты — нужен спокойный вечер' },
        { label: 'Тревожно за детей и уроки', text: 'В школьном чате суета про уроки и субботу 18:30; хочу поддержать детей тепло без пиления' },
        { label: 'Работа и дом столкнулись', text: 'В четверг в 15:30 рабочий звонок поверх семейного дела; нужно развести график и попросить мужа помочь с ужином' }
      ],
      writeToggleLabel: 'Написать текстом вместо голоса',
      ritualInputLabel: 'Выговорись голосом или напиши за 60 секунд:',
      ritualPlaceholder: 'Напиши всё, что крутится в голове: усталость, дети, ужин, сообщения по работе…',
      ritualVoiceBtn: 'Выговориться · 60 сек',
      ritualVoiceListening: 'Слушаю бережно… говори',
      ritualVoiceHint: 'Коснись сферы и расскажи, что тревожит',
      ritualSubmitBtn: 'Разгрузить голову и собрать день',
      ritualCoachBadgeLow: 'Бережная защита твоего ресурса',
      ritualCoachBadgeSteady: 'Спокойный устойчивый ритм',
      ritualCoachBadgeHigh: 'Созидание без выгорания',
      ritualFocusTitles: { self: 'Для себя · Я', family: 'Тепло дома · Мы', work: 'В деле · с ИИ' },
      ritualSosBtn: 'Тёплая весточка мужу',
      ritualPersonalizeBtn: 'Настроить под мою семью',

      coachDefaults: {
        low: {
          empathy: 'выдохни бережно — сегодня ты не обязана тащить всё одна. Главная задача дня — сберечь твой сон и тепло: быт делим с близкими, а рутину отдаём ИИ.',
          self: '25 минут тишины с тёплым чаем без телефона и сон на 45 минут раньше.',
          family: 'Отправить мужу тёплую просьбу подхватить ужин и побыть вечером в тишине вдвоём.',
          work: 'Оставить одно главное решение дня, а черновики и сводки поручить ИИ.'
        },
        steady: {
          empathy: 'ты в хорошем, устойчивом ритме. Держим фокус всего на трёх спокойных опорах дня — всё остальное бережно сохранено на полотне.',
          self: 'Защитить личный час восстановления — прогулка, книга или тишина.',
          family: 'Один тёплый вечерний разговор с близкими без обсуждения бытовых мелочей.',
          work: 'Закрыть ключевой шаг недели и в одно касание развести накладки с семьёй.'
        },
        high: {
          empathy: 'прекрасная светлая энергия. Направь эту волну в главный проект или творчество, сохранив уютный вечерний берег для семьи.',
          self: 'Записать свежую идею или шаг личного развития на волне вдохновения.',
          family: 'Поделиться радостью дня за семейным ужином и наметить общий выходной.',
          work: 'Сделать смелый шаг в проекте или партнёрстве, делегировав подготовку ИИ.'
        }
      },

      viralBarTitle: 'Тёплые карточки близким и подруге в одно касание',
      viralCards: [
        { id: 'sos_husband', badge: 'Мужу · без упрёков', title: '«Мне сегодня нужна опора и тихий вечер»', scenario: 'sos_husband', task: 'Подхватить сегодня ужин и подарить 20 минут тихого тёплого вечера вдвоём' },
        { id: 'weekend_sync', badge: 'Мужу · выходные', title: '«Сверим планы семьи за 10 минут за чаем»', scenario: 'partner', task: '10 минут за чаем: выберем общую радость на выходные и спокойно разделим дела' },
        { id: 'kid_warmth', badge: 'Ребёнку · любовь', title: '«Тёплое слово опоры без разговоров про уроки»', scenario: 'kids', task: 'Я рядом и очень верю в тебя — вечером просто обнимемся и поговорим по душам' },
        { id: 'friend_gift', badge: 'Подруге · подарок', title: '«Дарю 7 дней бережной ИИ-помощницы Lady Zi»', scenario: 'friend_gift', task: '60-секундная разгрузка головы, баланс семьи и тёплые карточки мужу в Lady Zi' }
      ],

      drawerStrategySummary: 'Стратегия семьи «Мы» (1–3–5 лет) и радар подсветки связей',
      drawerStrategyHint: 'Раскрыть 4 опоры семьи, светофор 12 сфер и разбор переписок из чатов',
      drawerBricsSummary: 'Трек женщины-лидера БРИКС+: Индекс гармонии и окна возможностей',
      drawerBricsHint: 'Пятилучевая диагностика ИИ-зрелости, аудит недели и международные конкурсы',

      onbDialogTitle: 'Настроим пространство бережно под тебя',
      onbDialogSub: 'Три коротких вопроса без таблиц — чтобы я помнила твою семью и берегла твои силы.',
      onbNameLabel: '1. Как к тебе обращаться по-тёплому? *',
      onbNamePlaceholder: 'Например: Анна',
      onbFamilyLegend: '2. Кто в твоей главной команде жизни?',
      onbHasPartnerLbl: 'Муж / партнёр',
      onbHasKidsLbl: 'Дети',
      onbHasParentsLbl: 'Старшие родители',
      onbModeBusinessLbl: 'Веду свой бизнес или проект',
      onbPainLegend: '3. Что сейчас сильнее всего забирает силы?',
      onbPains: [
        { val: 'overload', label: 'Держу сто дел в голове — устала контролировать всё сама' },
        { val: 'noself', label: 'На всех хватает, а на себя, сон и тишину — ноль времени' },
        { val: 'clashes', label: 'Работа и дом сталкиваются, вечером накрывает чувство вины' },
        { val: 'couple', label: 'Хочется больше тёплой помощи от мужа без бытовых споров' }
      ],
      onbSubmitBtn: 'Собрать моё пространство',
      onbDoneBanner: (name) => `Пространство бережно настроено под тебя, ${name}.`,

      paywallDialogTitle: 'Lady Zi Plus — твоя личная хранительница баланса',
      paywallDialogSub: 'Меньше чашки кофе в месяц: снимает тревогу за 60 секунд и освобождает до 8 часов в неделю.',
      paywallPlansLegend: 'Выбери тариф (первые 7 дней — 0 ₽, отмена в одно касание):',
      paywallBadgeBest: 'Выбор 82% женщин',
      paywallPlanYearlyTitle: 'Годовой баланс семьи',
      paywallPlanMonthlyTitle: 'Месячная подписка',
      paywallFeaturesTitle: 'Почему женщины выбирают Lady Zi вместо обычных ИИ-чатов:',
      paywallFeatures: [
        'Помнит твою семью, детей и уровень энергии без длинных запросов',
        '60-секундная голосовая разгрузка головы и тревоги каждый день',
        'Тёплые карточки мужу и детям в одно касание — помощь дома без ссор',
        'Живая карта недели: сразу подсвечивает накладки и забытое время на себя'
      ],
      paywallActivateBtn: 'Включить 7 дней бесплатно (0 ₽ сегодня)',
      paywallManageActiveBtn: 'Пробный доступ 7 дней активен — обновить тариф',
      paywallLegalNote: 'Безопасная оплата СБП и картами РФ (152-ФЗ) / международными картами. Напомним за 2 дня до окончания пробного периода.',
      paywallActiveStatus: (planPrice) => `Пробный доступ Lady Zi Plus активен (7 дней бесплатно, далее ${planPrice}).`,

      radarTitle: 'Радар связей и внимания к сферам жизни',
      radarSub: 'Коснись любого сигнала или роли — вся связанная цепочка подсветится на полотне.',

      sigConflictsTitle: 'Накладки в графике',
      sigConflictsActive: (n) => `${n} пересеч. по часам`,
      sigConflictsClear: 'Часы согласованы',
      sigConflictsHintActive: 'Показать столкнувшиеся слоты',
      sigConflictsHintClear: 'Пересечений нет',

      sigBlindspotsTitle: 'Сферы без внимания',
      sigBlindspotsStat: (red, yellow, green) => `${red} ждёт · ${yellow} гибко · ${green} в ритме`,
      sigBlindspotsHint: 'Показать забытые опоры недели',

      sigSynergyTitle: 'Точки синергии',
      sigSynergyStat: (n) => `${n} общих шагов силы`,
      sigSynergyHint: 'Где один шаг питает сразу Семью и Я',

      sigBalanceTitle: 'Пульс трёх сфер и ИИ',
      sigBalanceStat: (sPct, fPct, wPct) => `Я ${sPct}% · Мы ${fPct}% · Дело ${wPct}%`,
      sigBalanceHint: (hrs) => `Сэкономлено с ИИ и близкими: +${hrs.toFixed(1)} ч/нед`,

      lensGroupGoals: 'Опоры «Мы»:',
      lensGroupActors: 'Кто ведёт:',
      lensResetBtn: 'Сбросить подсветку',
      activeLensBanner: (label, count) => `Подсвечено «${label}»: связанных карточек — ${count}`,

      lensLabels: {
        conflicts: 'Накладки по времени',
        blindspots: 'Забытые сферы',
        synergies: 'Синергии контуров',
        'goal:soul': 'Душа и традиции',
        'goal:mind': 'Ум и образование',
        'goal:body': 'Тело и забота',
        'goal:path': 'Путь и доход',
        'actor:me': 'Я лично',
        'actor:partner': 'Муж и совет семьи',
        'actor:kids': 'Дети',
        'actor:caregiver': 'Родители и помощница',
        'actor:ai': 'ИИ-помощник'
      },

      statusTraffic: {
        red: 'Ждёт внимания',
        conflict: 'Накладка часов',
        yellow: 'Гибко без часа',
        overload: 'Много на тебе одной',
        green: 'В ритме'
      },
      fillBlindspotBtn: 'Забронировать час для себя',
      conflictBadge: 'Накладка',
      synergyBadgePrefix: 'Синергия:',
      resolveInlineBtn: 'Развести часы',

      captureHeading: 'Разбор переписок из школьных и рабочих чатов',
      captureSub: 'Вставь поток сообщений — я разложу дела по сферам и проверю часы',
      chaosLabel: 'Сообщения из чатов или список дел:',
      chaosPlaceholder: 'Например: В школьном чате олимпиада в субботу 11:00 (отвезёт муж); маме подтвердить помощницу четверг 15:00…',
      voiceBtnText: 'Голосом',
      voiceListening: 'Слушаю…',
      parseSubmitText: 'Разложить по неделе',
      aiKeyToggleBtn: 'Ключ Gemini (опц.)',
      aiKeyLabel: 'Ключ Gemini API (хранится только в твоём браузере; без ключа работает встроенный анализатор):',
      aiKeyPlaceholder: 'Оставь пустым для автономного режима',
      aiKeySaved: 'Настройка сохранена.',

      searchLabel: 'Поиск по делам и ритуалам:',
      searchPlaceholder: 'Найти шаг, традицию или проект…',
      filterAll: 'Все',
      filterActive: 'В фокусе',
      filterDone: 'Готово',
      filterRituals: 'Ритуалы',

      pStratTitle: 'Стратегия семьи «Мы» на 1–3–5 лет',
      pStratSub: 'Семья — главная команда жизни. Коснись опоры, чтобы увидеть её живые шаги на неделе.',
      pStratPill: '4 опоры семьи',
      editGoalBtn: 'Изменить',
      highlightGoalBtn: 'Связи',
      linkedStepsCount: (done, total) => `Шагов: ${done} из ${total}`,

      timelineTitle: 'Твоя неделя на ладони (Пн — Вс)',
      timelineSub: 'Личный ресурс, тепло семьи и дело в едином ритме — пересечения по времени видны сразу.',
      viewGridBtn: 'Неделя',
      viewListBtn: 'Список',
      simulateBtn: 'Пример накладки',
      rolloverWeekBtn: 'Новая неделя',
      icsExportBtn: 'В Календарь (.ics)',
      printPlanBtn: 'Печать А4',
      resolveBtn: 'Бережно развести накладки (защитить семью)',
      conflictAlertMsg: (dayName, interval, titles) => `${dayName}, ${interval}: ${titles.join(' · ')}`,
      resolvedBanner: (movedTo) => `График бережно разведён: рабочий слот перенесён на «${movedTo}», подготовку сводки взял ИИ (+0.8 ч для семьи).`,
      rolloverBanner: (archived, resetRituals) => `Открыта новая неделя: в архиве побед — ${archived}, ритуалов сохранено — ${resetRituals}.`,
      icsDownloadedBanner: 'Файл lady-zi-week.ics готов для добавления в календарь телефона.',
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
        { label: '+ Совет с мужем', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Тёплый совет семьи за чаем: планы и бюджет недели' },
        { label: '+ Сказка с детьми', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Чтение и обсуждение мудрой притчи с детьми' },
        { label: '+ Забота о родителях', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Помощница у старших родителей и тёплый звонок' }
      ],

      pWorkTitleBusiness: '3. Своё дело',
      pWorkTitleCareer: '3. Карьера и работа',
      pWorkSub: 'Доход семьи · Команда и ИИ · Ключевые проекты',
      modeLabelBusiness: 'Бизнес',
      modeLabelCareer: 'Карьера',

      radarSectionTitle: 'Международные окна, конкурсы стартапов и гранты (2026–2027)',
      radarSectionSub: 'Возможности для женских проектов — добавляй в свою неделю одним касанием.',
      radarToPlanBtn: 'В план недели',

      pIndexTitle: 'Советник баланса и Индекс женщины-лидера БРИКС+',
      pIndexSub: 'Бережный аудит твоей недели и 60-секундный профиль гармонии по 5 осям.',
      advisorBoxTitle: 'На что обратить внимание на этой неделе',
      harmonyScoreLabel: 'Индекс гармонии',
      reclaimedHoursLabel: 'Освобождено часов',
      archivedWinsLabel: 'В архиве побед',
      diagBoxTitle: 'Индекс гармонии и ИИ-зрелости женщины (5 осей)',
      diagBoxSub: 'Ответь на 5 вопросов — построится твоя диаграмма баланса и ближайший шаг роста.',
      diagShareBtn: 'Поделиться карточкой Индекса',
      diagApplyTipBtn: 'Добавить шаг роста',

      footerFormula: 'Lady Zi · Бережная ИИ-помощница женщины и семьи · Автор системы: Зинаида Юпитер, DBA',

      itemDialogAddTitle: 'Новый шаг или ритуал',
      itemDialogEditTitle: 'Изменить шаг',
      addTitleLabel: 'Что важно сделать или сберечь *',
      addNoteLabel: 'Детали или заметка (необязательно)',
      addNotePlaceholder: 'Мысли к разговору, адрес или детали для помощницы…',
      addPillarLabel: 'Сфера жизни',
      addSynergyLegend: 'Питает сразу несколько сфер (синергия)',
      synergyOptions: [
        { val: 'self.soul', label: 'Я · Душа и тишина' },
        { val: 'self.path', label: 'Я · Авторский путь' },
        { val: 'family.council', label: 'Мы · Совет и бюджет' },
        { val: 'family.kids', label: 'Мы · Дети' },
        { val: 'work.income', label: 'Дело · Доход' },
        { val: 'work.projects', label: 'Дело · Проекты' }
      ],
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
        sos_husband: 'Мужу: бережная просьба об опоре и тихом вечере',
        partner: 'Мужу: тёплая сверка планов семьи',
        kids: 'Ребёнку: слова любви без контроля',
        caregiver: 'Помощнице / сиделке',
        ai: 'ИИ-помощнику / команде',
        boundary: 'Вежливый перенос рабочего звонка при накладке',
        friend_gift: 'Подруге: подарить 7 дней Lady Zi'
      },
      shareMsgLabel: 'Текст сообщения (можно дополнить от себя):',
      nativeShareBtn: 'Отправить в 1 касание',
      copyBtn: 'Скопировать',
      copiedBtn: 'Скопировано',

      bricsDialogTitle: 'Lady Zi — Паспорт системы, QR и резервная копия',
      bricsQuote: '«Формирование навыков помогает человеку уверенно идти по пути, а стратегия отвечает на главный вопрос: куда именно идти».',
      matrixCaption: 'Матрица связей Стратегии семьи и 3 контуров Lady Zi',
      thContour: 'Контур',
      qrBoxTitle: 'Открыть на смартфоне по QR-коду',
      qrBoxSub: 'Наведи камеру телефона — откроется мобильное пространство Lady Zi.',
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

      delegatesDefault: { me: 'Я сама', partner: 'Вместе с мужем', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-помощник' },

      parsedBanner: (n, conflictsCount, hrs) =>
        `Бережно добавлено: ${n} · ${conflictsCount > 0 ? `накладок по времени: ${conflictsCount}` : 'часы свободны'} · +${hrs.toFixed(1)} ч освобождено.`,
      voiceUnsupported: 'Голосовой ввод недоступен в этом браузере — выбери готовую мысль или открой поле текста ниже.',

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
        'self.body': { kicker: '1.1 · Тело', name: 'Сон, здоровье и энергия', desc: 'Восстановление, чекапы, движение и бережный сон.' },
        'self.mind': { kicker: '1.2 · Ум', name: 'Книги и развитие', desc: 'Чтение, языки и спокойное освоение нового.' },
        'self.soul': { kicker: '1.3 · Тишина', name: 'Молитва и уединение', desc: 'Внутренняя тишина и опора наедине с собой.', soul: true },
        'self.path': { kicker: '1.4 · Призвание', name: 'Авторский голос', desc: 'Книги, смыслы и личная миссия.' },
        'family.council': { kicker: '2.1 · Совет семьи', name: 'Муж и общие решения', desc: 'Тёплый диалог, бюджет и распределение забот.' },
        'family.traditions': { kicker: '2.2 · Душа дома', name: 'Традиции и культура', desc: 'Воскресный храм, выставки, ужины без телефонов.', soul: true },
        'family.kids': { kicker: '2.3 · Дети', name: 'Маршрут детей', desc: 'Мудрость («Сказки Мудрости Юпитера») и образовательные треки («ИнКадр»).' },
        'family.parents': { kicker: '2.4 · Родители', name: 'Старшие родители', desc: 'Тёплое внимание и проверенные помощники.' },
        'work.income': {
          business: { kicker: '3.1 · Достаток', name: 'Прибыль и капитал семьи', desc: 'Устойчивый денежный поток дела ради целей семьи.' },
          career: { kicker: '3.1 · Достаток', name: 'Доход и финансовый резерв', desc: 'Рост дохода в здоровых границах дня.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Команда и ИИ', name: 'Делегирование и ИИ', desc: 'ИИ снимает до 40% рутины, сводок и черновиков.' },
          career: { kicker: '3.2 · Команда и ИИ', name: 'Помощь ИИ в работе', desc: 'Краткие сводки и черновики писем за минуты.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Проекты', name: 'Главные запуски', desc: 'Ключевые продукты с защитой семейных вечеров.' },
          career: { kicker: '3.3 · Проекты', name: 'Ключевые задачи', desc: 'Важные проекты в согласии с календарём дома.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · Созидание', name: 'Вклад и мосты БРИКС', desc: 'Социальная устойчивость и международные проекты.' },
          career: { kicker: '3.4 · Созидание', name: 'Экспертный голос', desc: 'Выступления, сообщества и наставничество.' }
        }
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
        conflict: { badge: 'Накладка по времени', text: 'Семья и работа пересеклись — разведи часы одним касанием, сохранив вечер для близких.', actionLabel: 'Развести бережно' },
        blindspot: { badge: 'Сфера ждёт тепла', text: (p) => `На этой неделе пока пусто в опоре «${p}». Подари себе хотя бы 45 защищённых минут.`, actionLabel: 'Забронировать час' },
        overloadedMeWork: { badge: 'Много рутины на тебе', text: 'Передай подготовку черновика или сводки ИИ-помощнице.', actionLabel: 'Передать ИИ' },
        synergyHighlight: { badge: 'Точки двойной силы', text: (n) => `На неделе ${n} шагов одновременно питают и семью, и тебя.`, actionLabel: 'Показать связи' },
        strongHarmony: { badge: 'Неделя в гармонии', text: 'Часы согласованы, личный ресурс и семейные традиции защищены.', actionLabel: 'Сохранить в Календарь' }
      },

      diagnostic: {
        axes: ['Помощь ИИ', 'Картина «Мы»', 'Тишина и традиции', 'Дети и старшие', 'Достаток'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. Насколько ИИ разгружает твою рутину?',
            options: [
              { val: 1, label: 'Пока делаю и читаю всё сама' },
              { val: 2, label: 'Иногда прошу помочь с текстом' },
              { val: 3, label: 'Регулярно отдаю черновики и сводки' },
              { val: 4, label: 'ИИ снимает до 40% операционной суеты' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. Видишь ли ты личное, семью и работу на одной картине?',
            options: [
              { val: 1, label: 'Живу в режиме тушения пожаров' },
              { val: 2, label: 'Разные списки в голове и заметках' },
              { val: 3, label: 'Цели есть, но графики разделены' },
              { val: 4, label: 'Единое спокойное полотно недели' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. Защищено ли время на тишину и семейные традиции?',
            options: [
              { val: 1, label: 'Почти не остаётся сил на себя' },
              { val: 2, label: 'Редко, когда спадает аврал' },
              { val: 3, label: 'Семейные вечера раз в 2–3 недели' },
              { val: 4, label: 'Еженедельные ритуалы неприкосновенны' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. Как распределены заботы о доме, детях и родителях?',
            options: [
              { val: 1, label: 'Вся «вторая смена» на мне одной' },
              { val: 2, label: 'Помогают разово, контроль в моей голове' },
              { val: 3, label: 'Делим тепло с мужем, есть маршрут детей' },
              { val: 4, label: 'Командная опора в семье без выгорания' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. Как доход питает цели семьи без истощения?',
            options: [
              { val: 1, label: 'Нестабильно или ценой моего сна' },
              { val: 2, label: 'Стабильно, но без спокойного резерва' },
              { val: 3, label: 'Понятный вклад в планы семьи' },
              { val: 4, label: 'Устойчиво растит благополучие семьи' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Уровень 1 · Время бережно выдохнуть', summary: 'Слишком много держится в твоей голове. Начни с 60-секундной голосовой разгрузки и тёплой карточки мужу.', recPillar: 'work.team', recText: 'Отдать ежедневный разбор рутины ИИ-помощнице' },
          { min: 55, max: 79, title: 'Уровень 2 · Сборка тёплой системы', summary: 'Хорошая опора, но время на себя иногда ускользает. Забронируй личный час тишины на неделе.', recPillar: 'family.council', recText: 'Провести 15-минутное чаепитие с мужем по планам недели' },
          { min: 80, max: 100, title: 'Уровень 3 · Архитектор женской гармонии', summary: 'Твоя стратегия семьи, личный ресурс и дело звучат в унисон.', recPillar: 'work.impact', recText: 'Поделиться своим опытом женского лидерства в сообществе БРИКС+' }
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

      ritualKicker: 'Daily Sanctuary · 60 Seconds of Calm & Clarity',
      ritualGreeting: (firstName) => `${firstName}, how are you feeling today?`,
      ritualSub: 'Tap your rhythm and touch the breathing voice sphere — I will lift mental overload into three gentle anchors.',
      energyLegend: 'Your rhythm:',
      energyLow: 'Low energy · gentle care',
      energySteady: 'Steady rhythm',
      energyHigh: 'High spark · creating',

      ritualTriggersLabel: 'Or tap a thought in one touch:',
      ritualTriggers: [
        { label: 'Carrying everything in my head', text: 'Exhausted holding dinner, kids schedules, and work chats in my head alone — need a calm evening' },
        { label: 'Worried about kids & school', text: 'School chat buzzing about homework and Saturday 18:30; want warm connection with kids without nagging' },
        { label: 'Work and home colliding', text: 'Thursday 15:30 work call landed on family care; need to resolve clash and ask husband for dinner help' }
      ],
      writeToggleLabel: 'Type text instead of voice',
      ritualInputLabel: 'Speak or write freely in 60 seconds:',
      ritualPlaceholder: 'Write whatever weighs on your mind: fatigue, kids, dinner, work messages…',
      ritualVoiceBtn: 'Speak freely · 60 sec',
      ritualVoiceListening: 'Listening warmly… speak',
      ritualVoiceHint: 'Touch the sphere and let it out',
      ritualSubmitBtn: 'Clear Overload & Shape Today',
      ritualCoachBadgeLow: 'Gentle Self-Protection Mode',
      ritualCoachBadgeSteady: 'Calm Balanced Rhythm',
      ritualCoachBadgeHigh: 'Creative Flow Without Burnout',
      ritualFocusTitles: { self: 'For Myself · Me', family: 'Warmth at Home · We', work: 'At Work · with AI' },
      ritualSosBtn: 'Warm Note to Husband',
      ritualPersonalizeBtn: 'Tailor to My Family',

      coachDefaults: {
        low: {
          empathy: 'take a slow breath — you do not have to carry everything solo today. Protect your sleep and nervous system: share dinner care and hand routine to AI.',
          self: '25 phone-free minutes with warm tea and sleep 45 minutes earlier.',
          family: 'Send your husband a warm note asking for dinner help and a quiet hug tonight.',
          work: 'Keep just one essential decision today and delegate drafts to AI.'
        },
        steady: {
          empathy: 'you are moving in a grounded rhythm. Focus on just three calm anchors today — everything else rests safely on your canvas.',
          self: 'Protect one solo restoration hour — walk, reading, or quiet reflection.',
          family: 'One warm, logistics-free moment with your partner and kids tonight.',
          work: 'Advance your key weekly step and clear family clashes in one tap.'
        },
        high: {
          empathy: 'beautiful creative energy. Channel this wave into your flagship project while keeping tonight’s family shore protected.',
          self: 'Capture a fresh creative idea or learning milestone while inspired.',
          family: 'Share today’s joy at dinner and plan a weekend outing together.',
          work: 'Make a bold move in your project while AI handles admin.'
        }
      },

      viralBarTitle: 'Warm Cards to Family & Best Friend in One Touch',
      viralCards: [
        { id: 'sos_husband', badge: 'Husband · zero friction', title: '“Low battery today — need warmth & dinner help”', scenario: 'sos_husband', task: 'Help cover dinner tonight and share 20 quiet minutes together' },
        { id: 'weekend_sync', badge: 'Husband · weekend', title: '“10-min tea check-in on our weekend joy”', scenario: 'partner', task: '10-min tea sync: pick one joyful weekend ritual and split errands calmly' },
        { id: 'kid_warmth', badge: 'Child · encouragement', title: '“Warm proud note without homework nagging”', scenario: 'kids', task: 'I believe in you so much — let’s just hug tonight and talk heart-to-heart' },
        { id: 'friend_gift', badge: 'Friend · free gift', title: '“Gift 7 free days of Lady Zi gentle AI”', scenario: 'friend_gift', task: '60-sec mental load relief, family harmony & warm partner cards in Lady Zi' }
      ],

      drawerStrategySummary: 'Family Strategy "We" (1–3–5 Years) & Connection Radar',
      drawerStrategyHint: 'Explore 4 family pillars, 12-sphere balance lights, and batch chat triage',
      drawerBricsSummary: 'BRICS+ Woman Leader Track: Harmony Index & Opportunity Windows',
      drawerBricsHint: '5-axis AI maturity radar, weekly advisor, and international startup windows',

      onbDialogTitle: 'Tailor Your Sanctuary in 60 Seconds',
      onbDialogSub: 'Three quick questions with zero spreadsheets — so I remember your family and protect your energy.',
      onbNameLabel: '1. What should I call you? *',
      onbNamePlaceholder: 'E.g., Anna',
      onbFamilyLegend: '2. Who is in your main team of life?',
      onbHasPartnerLbl: 'Husband / Partner',
      onbHasKidsLbl: 'Children',
      onbHasParentsLbl: 'Aging Parents',
      onbModeBusinessLbl: 'I run a business or startup',
      onbPainLegend: '3. What drains your energy most right now?',
      onbPains: [
        { val: 'overload', label: 'Holding 100 details in my head — tired of carrying it solo' },
        { val: 'noself', label: 'Caring for everyone while leaving zero time for my own sleep' },
        { val: 'clashes', label: 'Work and home collide, ending evenings with guilt' },
        { val: 'couple', label: 'Wanting warm partner support without household friction' }
      ],
      onbSubmitBtn: 'Create My Sanctuary',
      onbDoneBanner: (name) => `Your sanctuary is tailored for you, ${name}.`,

      paywallDialogTitle: 'Lady Zi Plus — Your Personal Balance Guardian',
      paywallDialogSub: 'Less than half a cup of coffee a month: relieves mental load in 60s and reclaims up to 8 hrs/week.',
      paywallPlansLegend: 'Choose your plan (first 7 days $0, cancel in one tap):',
      paywallBadgeBest: 'Chosen by 82% of women',
      paywallPlanYearlyTitle: 'Annual Family Balance Pass',
      paywallPlanMonthlyTitle: 'Monthly Pass',
      paywallFeaturesTitle: 'Why women choose Lady Zi over generic AI chats:',
      paywallFeatures: [
        'Remembers your family, kids & daily energy with zero prompts',
        '60-second daily voice relief lifting anxiety and mental load',
        '1-tap warm cards to husband & kids — home help without conflict',
        'Living weekly map: highlights time clashes & neglected self-care'
      ],
      paywallActivateBtn: 'Start 7-Day Free Trial ($0 today)',
      paywallManageActiveBtn: '7-Day Free Trial Active — Update Plan',
      paywallLegalNote: 'Secure checkout globally across BRICS+. Gentle reminder 2 days before trial ends.',
      paywallActiveStatus: (planPrice) => `Lady Zi Plus Active (7 days free, then ${planPrice}).`,

      radarTitle: 'Connection & Sphere Attention Radar',
      radarSub: 'Touch any signal or family role to illuminate its connected chain.',

      sigConflictsTitle: 'Schedule Clashes',
      sigConflictsActive: (n) => `${n} time ${n === 1 ? 'clash' : 'clashes'}`,
      sigConflictsClear: 'Hours aligned',
      sigConflictsHintActive: 'Highlight colliding slots',
      sigConflictsHintClear: 'No overlaps',

      sigBlindspotsTitle: 'Unattended Spheres',
      sigBlindspotsStat: (red, yellow, green) => `${red} waiting · ${yellow} flex · ${green} steady`,
      sigBlindspotsHint: 'Highlight neglected pillars',

      sigSynergyTitle: 'Synergy Points',
      sigSynergyStat: (n) => `${n} shared power steps`,
      sigSynergyHint: 'Where one step nourishes Family & Self',

      sigBalanceTitle: 'Three-Sphere Pulse',
      sigBalanceStat: (sPct, fPct, wPct) => `Me ${sPct}% · We ${fPct}% · Work ${wPct}%`,
      sigBalanceHint: (hrs) => `Reclaimed with AI & family: +${hrs.toFixed(1)} hrs/wk`,

      lensGroupGoals: '"We" Pillars:',
      lensGroupActors: 'Led by:',
      lensResetBtn: 'Clear highlight',
      activeLensBanner: (label, count) => `Illuminated "${label}": ${count} connected card(s)`,

      lensLabels: {
        conflicts: 'Schedule clashes',
        blindspots: 'Unattended spheres',
        synergies: 'Cross-sphere synergies',
        'goal:soul': 'Soul & traditions',
        'goal:mind': 'Mind & growth',
        'goal:body': 'Body & care',
        'goal:path': 'Path & prosperity',
        'actor:me': 'Me solo',
        'actor:partner': 'Husband & family',
        'actor:kids': 'Children',
        'actor:caregiver': 'Parents & helper',
        'actor:ai': 'AI co-pilot'
      },

      statusTraffic: {
        red: 'Needs care',
        conflict: 'Time clash',
        yellow: 'Flexible',
        overload: 'Heavy solo load',
        green: 'In rhythm'
      },
      fillBlindspotBtn: 'Book a protected hour',
      conflictBadge: 'Clash',
      synergyBadgePrefix: 'Synergy:',
      resolveInlineBtn: 'Resolve hours',

      captureHeading: 'Triage School & Work Chat Messages',
      captureSub: 'Paste chat messages — I will sort steps across spheres and check times',
      chaosLabel: 'Messages or weekly tasks:',
      chaosPlaceholder: 'E.g.: School chat Olympiad Saturday 11:00 (husband drives); caregiver for Mom Thursday 15:00…',
      voiceBtnText: 'Voice',
      voiceListening: 'Listening…',
      parseSubmitText: 'Place on My Week',
      aiKeyToggleBtn: 'Gemini Key (Opt.)',
      aiKeyLabel: 'Gemini API Key (stored locally in your browser; built-in analyzer works offline without key):',
      aiKeyPlaceholder: 'Leave blank for offline mode',
      aiKeySaved: 'Preference saved.',

      searchLabel: 'Search steps & rituals:',
      searchPlaceholder: 'Find a ritual, task, or project…',
      filterAll: 'All',
      filterActive: 'Focused',
      filterDone: 'Done',
      filterRituals: 'Rituals',

      pStratTitle: 'Family Strategy "We" (1–3–5 Years)',
      pStratSub: 'Family is the main team of life. Touch any pillar to see its weekly steps.',
      pStratPill: '4 family pillars',
      editGoalBtn: 'Edit',
      highlightGoalBtn: 'Links',
      linkedStepsCount: (done, total) => `Steps: ${done} of ${total}`,

      timelineTitle: 'Your Week at a Glance (Mon — Sun)',
      timelineSub: 'Personal restoration, family warmth, and work in one calm view.',
      viewGridBtn: 'Week',
      viewListBtn: 'List',
      simulateBtn: 'Sample clash',
      rolloverWeekBtn: 'Fresh week',
      icsExportBtn: 'Calendar (.ics)',
      printPlanBtn: 'Print A4',
      resolveBtn: 'Gently Resolve Clashes (Protect Family)',
      conflictAlertMsg: (dayName, interval, titles) => `${dayName}, ${interval}: ${titles.join(' · ')}`,
      resolvedBanner: (movedTo) => `Schedule gently aligned: work call moved to "${movedTo}", AI prepping brief (+0.8 hrs saved).`,
      rolloverBanner: (archived, resetRituals) => `Fresh week opened: ${archived} wins archived, ${resetRituals} rituals kept.`,
      icsDownloadedBanner: 'File lady-zi-week.ics ready for your phone calendar.',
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
        { label: '+ Tea with husband', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Warm family tea sync: weekly plans and budget' },
        { label: '+ Story with kids', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Read & discuss a folk parable on wisdom with kids' },
        { label: '+ Parents care', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Vetted caregiver visit for parents & warm call' }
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
      diagBoxSub: 'Answer 5 questions to draw your balance radar and next gentle growth step.',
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
      synergyOptions: [
        { val: 'self.soul', label: 'Me · Quiet & Soul' },
        { val: 'self.path', label: 'Me · Personal Voice' },
        { val: 'family.council', label: 'We · Council & Budget' },
        { val: 'family.kids', label: 'We · Kids' },
        { val: 'work.income', label: 'Work · Prosperity' },
        { val: 'work.projects', label: 'Work · Projects' }
      ],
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
        sos_husband: 'Husband: gentle low-battery & quiet evening request',
        partner: 'Husband: warm family week sync',
        kids: 'Child: proud loving note, zero nagging',
        caregiver: 'Vetted Caregiver',
        ai: 'AI Co-Pilot / Team',
        boundary: 'Polite work call reschedule on clash',
        friend_gift: 'Best Friend: gift 7 free days of Lady Zi'
      },
      shareMsgLabel: 'Message text (feel free to personalize):',
      nativeShareBtn: 'Share in 1 Touch',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',

      bricsDialogTitle: 'Lady Zi — Passport, Mobile QR & Backup',
      bricsQuote: '“Building skills helps a person walk the path with confidence, while strategy answers the main question: where to go.”',
      matrixCaption: 'Matrix linking Family Strategy and 3 Contours in Lady Zi',
      thContour: 'Sphere',
      qrBoxTitle: 'Open on Phone via QR',
      qrBoxSub: 'Point your phone camera to open your Lady Zi sanctuary.',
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

      parsedBanner: (n, conflictsCount, hrs) =>
        `Gently placed: ${n} · ${conflictsCount > 0 ? `clashes: ${conflictsCount}` : 'hours clear'} · +${hrs.toFixed(1)} hrs reclaimed.`,
      voiceUnsupported: 'Speech input is unavailable in this browser — tap a quick thought or type below.',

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
        'self.body': { kicker: '1.1 · Body', name: 'Sleep, Health & Energy', desc: 'Recovery, checkups, movement, and restful sleep.' },
        'self.mind': { kicker: '1.2 · Mind', name: 'Books & Growth', desc: 'Reading, languages, and calm learning.' },
        'self.soul': { kicker: '1.3 · Quiet', name: 'Prayer & Solitude', desc: 'Inner quiet and spiritual grounding.', soul: true },
        'self.path': { kicker: '1.4 · Calling', name: 'Personal Voice', desc: 'Books, meaning, and creative mission.' },
        'family.council': { kicker: '2.1 · Family Council', name: 'Husband & Shared Plans', desc: 'Warm dialogue, budget, and shared care.' },
        'family.traditions': { kicker: '2.2 · Home Soul', name: 'Traditions & Culture', desc: 'Sunday service, exhibitions, phone-free dinners.', soul: true },
        'family.kids': { kicker: '2.3 · Children', name: 'Children’s Route', desc: 'Wisdom (Tales of Jupiter Wisdom) & academic tracks (InKadr).' },
        'family.parents': { kicker: '2.4 · Parents', name: 'Aging Parents', desc: 'Warm attention and vetted caregivers.' },
        'work.income': {
          business: { kicker: '3.1 · Prosperity', name: 'Profit & Family Capital', desc: 'Sustainable cashflow serving family dreams.' },
          career: { kicker: '3.1 · Prosperity', name: 'Income & Reserve', desc: 'Income growth within healthy boundaries.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Team & AI', name: 'Delegation & AI', desc: 'AI absorbs 40% of routine briefs and drafts.' },
          career: { kicker: '3.2 · Team & AI', name: 'AI Support at Work', desc: 'Concise briefs and email drafts in minutes.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Projects', name: 'Key Launches', desc: 'Flagship products protecting family evenings.' },
          career: { kicker: '3.3 · Projects', name: 'Key Initiatives', desc: 'Important projects aligned with home life.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · Impact', name: 'Impact & BRICS Bridges', desc: 'Social sustainability and international bridges.' },
          career: { kicker: '3.4 · Impact', name: 'Public Voice', desc: 'Speaking, communities, and mentoring.' }
        }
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
        conflict: { badge: 'Schedule overlap', text: 'Family and work collide — align hours in one touch while protecting evening warmth.', actionLabel: 'Align gently' },
        blindspot: { badge: 'Sphere awaiting care', text: (p) => `"${p}" has no time booked yet. Gift yourself 45 protected minutes.`, actionLabel: 'Book quiet hour' },
        overloadedMeWork: { badge: 'Solo routine load', text: 'Hand first drafts or summaries to your AI co-pilot.', actionLabel: 'Hand to AI' },
        synergyHighlight: { badge: 'Shared strength', text: (n) => `${n} steps this week nourish Family and Self together.`, actionLabel: 'Show links' },
        strongHarmony: { badge: 'Week in harmony', text: 'Hours aligned, personal energy and family rituals protected.', actionLabel: 'Save to Calendar' }
      },

      diagnostic: {
        axes: ['AI Relief', 'Unified "We"', 'Quiet & Roots', 'Family Care', 'Prosperity'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. How much routine does AI lift from your shoulders?',
            options: [
              { val: 1, label: 'I still read and write everything myself' },
              { val: 2, label: 'Occasional text drafts' },
              { val: 3, label: 'Regular summaries and drafts' },
              { val: 4, label: 'AI absorbs up to 40% of routine' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. Can you see self, family, and work in one calm picture?',
            options: [
              { val: 1, label: 'Constant firefighting' },
              { val: 2, label: 'Scattered lists in my head' },
              { val: 3, label: 'Goals exist, calendars separate' },
              { val: 4, label: 'One calm living weekly canvas' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. Is weekly time for quiet and family traditions protected?',
            options: [
              { val: 1, label: 'Almost no energy left for myself' },
              { val: 2, label: 'Rarely when work slows down' },
              { val: 3, label: 'Family evenings every 2–3 weeks' },
              { val: 4, label: 'Weekly rituals are non-negotiable' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. How is home, children, and elder care shared?',
            options: [
              { val: 1, label: 'Full second shift on me alone' },
              { val: 2, label: 'Ad-hoc help, mental load on me' },
              { val: 3, label: 'Shared warmly with spouse' },
              { val: 4, label: 'True family teamwork, zero burnout' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. How sustainably does work nourish family life?',
            options: [
              { val: 1, label: 'Unstable or costs my sleep' },
              { val: 2, label: 'Stable, lacking calm reserve' },
              { val: 3, label: 'Steady contribution to family plans' },
              { val: 4, label: 'Grows family wellbeing sustainably' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Level 1 · Time to Exhale Gently', summary: 'Too much rests in your head. Begin with the 60-second voice relief and a warm note to your partner.', recPillar: 'work.team', recText: 'Delegate daily routine summaries to your AI co-pilot' },
          { min: 55, max: 79, title: 'Level 2 · Building Warm Rhythm', summary: 'Strong base, though solo rest slips away. Book one protected quiet hour this week.', recPillar: 'family.council', recText: 'Share a 15-min tea check-in with your partner' },
          { min: 80, max: 100, title: 'Level 3 · Harmony Architect', summary: 'Your family strategy, personal energy, and work move in calm unison.', recPillar: 'work.impact', recText: 'Share your women’s leadership story across BRICS+' }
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
        labelRu: 'Зинаида Юпитер · БРИКС',
        labelEn: 'Dr. Zinaida Jupiter · BRICS',
        ownerRu: 'Зинаида Юпитер, DBA',
        ownerEn: 'Dr. Zinaida Jupiter, DBA',
        workMode: 'business',
        energy: 'steady',
        pain: 'clashes',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети (МГУ · КНР)', caregiver: 'Помощница', ai: 'ИИ-штаб' },
          en: { me: 'Me', partner: 'With husband', kids: 'Kids (MSU · China)', caregiver: 'Caregiver', ai: 'AI Staff' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа и традиции', kickerEn: 'Pillar I · Soul & Roots', membersRu: 'Я · Муж · Дети · Родители', membersEn: 'Me · Husband · Children · Parents', titleRu: 'Духовный стержень и память рода', titleEn: 'Spiritual Core & Family Heritage', horizonRu: 'Защищённые часы семьи без гаджетов: воскресный храм и выставки, субботние ужины и родословная.', horizonEn: 'Device-free family rituals: Sunday service & exhibitions, Saturday dinners, and family tree.' },
          { id: 'mind', soul: false, kickerRu: 'Опора II · Ум и поколения', kickerEn: 'Pillar II · Mind & Generations', membersRu: 'Я (DBA) · Сын (физфак МГУ) · Дочь (МГУ-ППИ, КНР)', membersEn: 'Me (DBA) · Son (MSU Physics) · Daughter (MSU-BIT China)', titleRu: 'Стратегическое мышление и сильные вузы', titleEn: 'Strategic Thinking & Top Universities', horizonRu: 'Мудрость через «Сказки Мудрости Юпитера» и образовательные маршруты РФ — КНР — БРИКС («ИнКадр»).', horizonEn: 'Wisdom via Tales of Jupiter Wisdom and Russia — China — BRICS tracks (InKadr).' },
          { id: 'body', soul: false, kickerRu: 'Опора III · Тело и забота', kickerEn: 'Pillar III · Vitality & Care', membersRu: 'Я · Муж · Родители · Помощники', membersEn: 'Me · Husband · Parents · Caregivers', titleRu: 'Здоровье поколений и дом без выгорания', titleEn: 'Family Health & Zero Burnout', horizonRu: 'Чекапы и защита сна, бережная опора старшим через проверенных сиделок (Care Economy).', horizonEn: 'Checkups, sleep protection, and elder support via vetted caregivers (Care Economy).' },
          { id: 'path', soul: false, kickerRu: 'Опора IV · Путь и созидание', kickerEn: 'Pillar IV · Path & Impact', membersRu: 'Совет семьи · ООО «Юпитер Групп» · ИИ-штаб', membersEn: 'Family Council · Jupiter Group LLC · AI Staff', titleRu: 'Устойчивый доход и польза в БРИКС+', titleEn: 'Sustainable Cashflow & BRICS+ Impact', horizonRu: 'Прибыль питает цели семьи; ИИ снимает 40% рутины; международные мосты растут в согласии с домом.', horizonEn: 'Cashflow nourishes family goals; AI absorbs 40% routine; BRICS bridges grow with family.' }
        ],
        items: [
          { id: 'z1', pillar: 'self.body', synergyPillars: [], day: 'WED', start: '08:30', end: '09:30', goal: 'body', recurring: true, protected: true, ru: 'Утренняя тренировка, чекап и защита сна 7,5 ч', en: 'Morning workout, checkup & 7.5h sleep protection', noteRu: 'Уведомления отключены', noteEn: 'Notifications muted', delegate: 'me', done: false },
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
        labelRu: 'Лидер соцпроекта',
        labelEn: 'Social Enterprise Leader',
        ownerRu: 'Елена',
        ownerEn: 'Elena',
        workMode: 'business',
        energy: 'steady',
        pain: 'overload',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети', caregiver: 'Помощница', ai: 'ИИ-помощник' },
          en: { me: 'Me', partner: 'With spouse', kids: 'Kids', caregiver: 'Helper', ai: 'AI co-pilot' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа', kickerEn: 'Pillar I · Soul', membersRu: 'Я и семья', membersEn: 'Me & Family', titleRu: 'Служение без выгорания дома', titleEn: 'Impact Without Home Burnout', horizonRu: 'Защищённое воскресенье для семьи и традиций.', horizonEn: 'Protected Sundays for family traditions.' },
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
        labelRu: 'Моя семья · Чистый лист',
        labelEn: 'My Family · Clean Slate',
        ownerRu: 'Анна',
        ownerEn: 'Anna',
        workMode: 'career',
        energy: 'steady',
        pain: 'overload',
        team: {
          ru: { me: 'Я сама', partner: 'С мужем', kids: 'Дети', caregiver: 'Помощники', ai: 'ИИ Lady Zi' },
          en: { me: 'Me', partner: 'With husband', kids: 'Kids', caregiver: 'Helpers', ai: 'Lady Zi AI' }
        },
        strategyGoals: [
          { id: 'soul', soul: true, kickerRu: 'Опора I · Душа и тепло', kickerEn: 'Pillar I · Soul & Warmth', membersRu: 'Я и семья', membersEn: 'Me & Family', titleRu: 'Тёплые вечера и покой', titleEn: 'Warm Evenings & Peace', horizonRu: 'Общий семейный ритуал и час личной тишины каждую неделю.', horizonEn: 'One shared family ritual and one solo quiet hour weekly.' },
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
          return `My love, my battery is running really low today. Could you help me tonight${cleanSlot}:\n\n• ${taskText}\n\nA warm hug and a quiet evening together would mean the world to me.\n— sent with love via Lady Zi`;
        case 'caregiver':
          return `Hello! Confirming our care plan via Lady Zi${cleanSlot}:\n\n• ${taskText}\n\nPlease check wellness and send a quick note afterward. Thank you warmly!`;
        case 'kids':
          return `Sweetheart, just a warm note for you:\n\n• ${taskText}\n\nI love you and can’t wait to hug you tonight.`;
        case 'ai':
          return `AI Brief [${ownerName}]:\n• Goal: ${taskText}\n• Window: ${slotLabel || 'This week'}\n• Output: 1-page summary with 3 decisions & drafts.`;
        case 'boundary':
          return `Thank you for reaching out! That slot${cleanSlot} overlaps with protected family time. Could we speak Monday at 11:00 AM instead? My assistant will prepare a concise 1-page brief.`;
        case 'friend_gift':
          return `Thinking of you! Try Lady Zi — a 60-second women’s AI sanctuary that clears mental overload and writes warm, zero-conflict notes to our partners:\n\n• ${taskText}\n\n7 days free: https://jupiter-wisdom-tales.com`;
        default:
          return `My love, quick warm check-in for our family week${cleanSlot}:\n\n• ${taskText}\n\nDoes this work smoothly for you?`;
      }
    }

    switch (scenario) {
      case 'sos_husband':
        return `Родной, пишу тебе бережно и с теплом. У меня сегодня совсем на нуле силы. Подхватишь вечером${cleanSlot}?\n\n• ${taskText}\n\nПросто обними меня вечером, и побудем в тишине вдвоём.\n— тёплая весточка из Lady Zi`;
      case 'caregiver':
        return `Здравствуйте! Подтверждаем план заботы через Lady Zi${cleanSlot}:\n\n• ${taskText}\n\nПожалуйста, проверьте самочувствие и напишите короткую весточку. Большое спасибо!`;
      case 'kids':
        return `Родной мой человек, просто тёплое слово для тебя:\n\n• ${taskText}\n\nОчень люблю тебя и горжусь тобой.`;
      case 'ai':
        return `ТЗ ИИ-помощнику [${ownerName}]:\n• Задача: ${taskText}\n• Окно: ${slotLabel || 'На неделе'}\n• Итог: сводка на 1 страницу (3 вывода и черновик).`;
      case 'boundary':
        return `Благодарю за приглашение! В этом окне${cleanSlot} у меня защищённое семейное время. Предлагаю спокойно созвониться в понедельник в 11:00 — ИИ подготовит краткую сводку.`;
      case 'friend_gift':
        return `Дорогая, вспомнила о тебе! Попробуй Lady Zi — бережная ИИ-помощница для женщин: за 60 секунд голосом снимает перегруз в голове и пишет тёплые карточки мужу без ссор:\n\n• ${taskText}\n\n7 дней бесплатно: https://jupiter-wisdom-tales.com`;
      default:
        return `Родной, давай бережно сверимся по нашей семейной неделе${cleanSlot}:\n\n• ${taskText}\n\nУдобно ли тебе это окно?`;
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
