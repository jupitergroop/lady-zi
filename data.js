(() => {
  'use strict';

  const PILLAR_KEYS = [
    'self.body', 'self.mind', 'self.soul', 'self.path',
    'family.council', 'family.traditions', 'family.kids', 'family.parents',
    'work.income', 'work.team', 'work.projects', 'work.impact'
  ];

  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'FLEX'];

  const I18N = {
    ru: {
      appName: 'Lady Zi',
      headerBadge: 'Единое полотно · Живая подсветка связей',
      headerSubtitle: 'Стратегия семьи «Мы» · Я · Семья · Работа или Бизнес — всё как на ладони (автор: Зинаида Юпитер, DBA)',
      profileBtnPrefix: 'Профиль:',
      addBtnLabel: 'Добавить шаг',
      advisorBtnLabel: 'Индекс БРИКС',
      bricsBtnLabel: 'Паспорт / Экспорт',
      langSwitchTo: 'EN',
      themeSwitchDark: 'Тёмная тема',
      themeSwitchLight: 'Светлая тема',

      jumpNavLabel: 'Быстрый переход по единому полотну',
      jumpRadar: '🔆 Радар',
      jumpStrategy: '🧭 Стратегия',
      jumpWeek: '🗓 Неделя',
      jumpContours: '🏛 3 контура',
      jumpGrants: '🎯 Гранты',
      jumpIndex: '📊 Индекс',

      radarTitle: '🔆 Живой радар подсветки: накладки, связи со Стратегией и светофор сфер',
      radarSub: 'Нажмите на любую карточку-сигнал, опору или члена семьи — на едином полотне сразу подсветится вся связанная цепочка в Стратегии, Неделе и 3 контурах',

      sigConflictsTitle: '⚡ Накладки по времени',
      sigConflictsActive: (n) => {
        const m10 = n % 10;
        const m100 = n % 100;
        const word =
          m10 === 1 && m100 !== 11
            ? 'накладка'
            : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
              ? 'накладки'
              : 'накладок';
        return `${n} ${word} в расписании`;
      },
      sigConflictsClear: 'Накладок сейчас нет',
      sigConflictsHintActive: 'Нажмите — подсветятся все столкнувшиеся слоты и кнопка развода',
      sigConflictsHintClear: 'Все часы согласованы · можно включить демо-накладку для проверки',

      sigBlindspotsTitle: '🚦 Светофор забытых сфер',
      sigBlindspotsStat: (red, yellow, green) => `🔴 ${red} забыто · 🟡 ${yellow} внимания · 🟢 ${green}`,
      sigBlindspotsHint: 'Нажмите — подсветятся опоры без внимания на неделе и перегруз «Я сама»',

      sigSynergyTitle: '✦ Синергии контуров',
      sigSynergyStat: (n) => {
        const m10 = n % 10;
        const m100 = n % 100;
        const phrase =
          m10 === 1 && m100 !== 11
            ? 'общая точка силы'
            : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
              ? 'общие точки силы'
              : 'общих точек силы';
        return `${n} ${phrase}`;
      },
      sigSynergyHint: 'Нажмите — подсветится, где 1 шаг питает сразу и Семью, и Личное, и Дело',

      sigBalanceTitle: '🟢 Пульс 3 контуров и ИИ',
      sigBalanceStat: (sPct, fPct, wPct) => `Я ${sPct}% · Семья ${fPct}% · Дело ${wPct}%`,
      sigBalanceHint: (hrs) => `Освобождено ИИ и делегированием: +${hrs.toFixed(1)} ч/нед (показать всё)`,

      lensGroupGoals: 'Опоры Стратегии:',
      lensGroupActors: 'Кто в контуре:',
      lensResetBtn: '✕ Сбросить подсветку',
      activeLensBanner: (label, count) => `Подсвечено «${label}»: найдено связанных блоков на полотне — ${count}`,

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

      captureHeading: '✨ ИИ-разбор потока дел из чатов или голосом (с подсветкой связей и накладок)',
      captureSub: 'Вставьте сообщения из чатов или надиктуйте — Lady Zi разложит дела по «Я», «Семье» и «Делу» и сразу подсветит пересечения по времени и общие синергии',
      chaosLabel: 'Поток задач, сообщений или мыслей голосом:',
      chaosPlaceholder: 'Например: В школьном чате 48 сообщений про субботнюю олимпиаду в 11:00 (отвезёт муж); маме подтвердить сиделку на четверг 15:00; проверить сводку продаж от ИИ; в воскресенье 10:00 всей семьёй в храм и на выставку...',
      voiceBtnText: 'Голос',
      voiceListening: 'Слушаю…',
      parseSubmitText: 'Разложить и подсветить на карте',
      aiKeyToggleBtn: '🔑 ИИ-ключ (опц.)',
      aiKeyLabel: 'Ключ Gemini API (хранится только локально в браузере; без ключа работает встроенный офлайн-анализатор):',
      aiKeyPlaceholder: 'Оставьте пустым для 100% офлайн-режима',
      aiKeySaved: 'Настройка ИИ-режима сохранена локально.',

      searchLabel: 'Быстрый поиск по всему полотну:',
      searchPlaceholder: 'Найти дело, традицию, члена семьи или проект…',
      filterAll: 'Все шаги',
      filterActive: 'В работе',
      filterDone: 'Выполнено',
      filterRituals: '🔁 Ритуалы',

      pStratTitle: '🧭 Единая Стратегия Семьи «Мы» (1–3–5 лет) — вершина всей системы',
      pStratSub: 'Женщина держит целостный курс команды жизни («Семья — главная команда жизни»): нажмите на любую из 4 опор, чтобы подсветить все её шаги в Неделе, «Я», «Семье» и «Деле»',
      pStratPill: 'Клик по опоре подсвечивает всю вертикаль',
      editGoalBtn: '✎ Изменить',
      highlightGoalBtn: '🔆 Подсветить связь',
      linkedStepsCount: (done, total) => `Шагов на неделе: ${done} из ${total}`,

      timelineTitle: '🗓 Единая неделя на ладони (Пн — Вс): все контуры, накладки и синергии рядом',
      timelineSub: 'Слоты «1. Я» (изумрудный), «2. Семья» (золотой) и «3. Дело» (сапфировый) сведены в общую сетку: накладки по времени ярко горят красным, а общие семейно-деловые точки отмечены знаком ✦',
      viewGridBtn: 'Сетка Пн–Вс',
      viewListBtn: 'Хронология',
      simulateBtn: '⚡ Демо накладки',
      rolloverWeekBtn: '🔄 Новая неделя (сохранить ритуалы)',
      icsExportBtn: '📅 В Календарь (.ics)',
      printPlanBtn: '🖨 Печать А4',
      resolveBtn: '✨ Умно развести все накладки (защитить Семью)',
      conflictAlertMsg: (dayName, interval, titles) =>
        `Подсвечена накладка (${dayName}, ${interval}): ${titles.join(' ⚡ ')}`,
      resolvedBanner: (movedTo) =>
        `Накладки бережно разведены: деловой слот перенесён на «${movedTo}», подготовку сводки взял ИИ-штаб (+0.8 ч сохранено для семьи).`,
      rolloverBanner: (archived, resetRituals) =>
        `Новая неделя открыта: выполненных разовых задач в архиве побед — ${archived}, еженедельных ритуалов обновлено — ${resetRituals}.`,
      icsDownloadedBanner: 'Файл календаря lady-zi-week.ics готов — откройте его для импорта в Apple / Google Calendar.',
      protectedLabel: '🔒 Приоритет семьи',
      ritualBadge: '🔁 Ритуал',
      emptyDaySlot: 'Свободный день',
      contourShort: { self: '1. Я', family: '2. Семья', work: '3. Дело' },

      days: {
        MON: 'Понедельник',
        TUE: 'Вторник',
        WED: 'Среда',
        THU: 'Четверг',
        FRI: 'Пятница',
        SAT: 'Суббота',
        SUN: 'Воскресенье',
        FLEX: 'Гибко (без часа)'
      },
      daysShort: {
        MON: 'Пн',
        TUE: 'Вт',
        WED: 'Ср',
        THU: 'Чт',
        FRI: 'Пт',
        SAT: 'Сб',
        SUN: 'Вс',
        FLEX: 'Гибко'
      },
      goalShort: {
        soul: '🕊 Душа и традиции',
        mind: '🎓 Ум и образование',
        body: '🌿 Тело и забота',
        path: '🚀 Путь и доход'
      },

      contoursCanvasTitle: '🏛 Три контура жизни на одном экране: 1. Я · 2. Мы (Семья) · 3. Работа или Бизнес',
      contoursCanvasSub: 'Наведите курсор или нажмите на любую карточку — вы сразу увидите, с какой опорой Стратегии, днём недели и соседними контурами она связана, и какие сферы горят красным светофором',

      pSelfTitle: '1. Я · Личное',
      pSelfSub: 'Мой личный ресурс: Тело · Ум · Тишина · Авторский путь',
      pFamilyTitle: '2. Мы · Семья',
      pFamilySub: 'Главная команда жизни: Муж · Традиции · Дети · Родители',
      familyQuickTemplatesTitle: 'Быстро добавить семейный ритуал:',
      familyQuickBtns: [
        { label: '＋ Совет с мужем', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Еженедельный совет семьи: календарь, бюджет и общие планы' },
        { label: '＋ Сказка с детьми', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Чтение и разбор притчи о стратегии и мудрости с детьми' },
        { label: '＋ Забота о старших', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Визит проверенной помощницы к старшим родителям и тёплый созвон' }
      ],

      pWorkTitleBusiness: '3. Предпринимательство',
      pWorkTitleCareer: '3. Работа и карьера',
      pWorkSub: 'Доход семьи · Команда и ИИ · Ключевые проекты · БРИКС',
      modeLabelBusiness: 'Бизнес',
      modeLabelCareer: 'Карьера',

      radarSectionTitle: '🎯 Радар целевых окон: Гранты РФ и Международный трек БРИКС (2026–2027)',
      radarSectionSub: 'Практико-ориентированные возможности под ваш профиль — добавляйте в единое полотно недели одной кнопкой:',
      radarToPlanBtn: 'В план недели',

      pIndexTitle: '📊 ИИ-Советник Баланса и Экспресс-Индекс женщины-лидера БРИКС',
      pIndexSub: 'Сводка всех подсвеченных точек внимания вашей недели + 60-секундный диагностический профиль ИИ-зрелости и гармонии (для личной сверки и когорт Россия — Индия — БРИКС)',
      advisorBoxTitle: '🧠 Что подсветил ИИ-Советник на вашей неделе',
      harmonyScoreLabel: 'Индекс целостности и баланса',
      reclaimedHoursLabel: 'Освобождено делегированием и ИИ',
      archivedWinsLabel: 'Выполнено в архиве побед',
      diagBoxTitle: '🌏 60-секундный тест: Индекс ИИ-зрелости и гармонии женщины БРИКС (5 осей)',
      diagBoxSub: 'Ответьте на 5 вопросов — Lady Zi построит 5-лучевую диаграмму баланса и персональный маршрут роста (готовый инструмент для участниц потоков в Банастхали и «Сенеже»).',
      diagShareBtn: '📲 Поделиться результатом Индекса',
      diagApplyTipBtn: '＋ Добавить шаг роста на полотно',

      footerFormula: 'Lady Zi · Единое живое полотно женщины и семьи: всё связано, всё подсвечено',

      itemDialogAddTitle: 'Добавить шаг, событие или ритуал на полотно',
      itemDialogEditTitle: 'Редактировать шаг и его связи',
      addTitleLabel: 'Формулировка задачи, события или ритуала *',
      addNoteLabel: 'Заметка / чеклист деталей (необязательно)',
      addNotePlaceholder: 'Например: вопросы к обсуждению, адрес или чеклист для помощницы…',
      addPillarLabel: 'Основной контур и опора',
      addSynergyLegend: '✦ Подсветить синергию со смежными контурами (если шаг работает сразу на 2–3 сферы)',
      synergyOptions: [
        { val: 'self.soul', label: '1. Я · Душа и тишина' },
        { val: 'self.path', label: '1. Я · Авторский путь' },
        { val: 'family.council', label: '2. Семья · Совет и бюджет' },
        { val: 'family.kids', label: '2. Семья · Дети и маршруты' },
        { val: 'work.income', label: '3. Дело · Капитал и доход' },
        { val: 'work.projects', label: '3. Дело · Ключевые проекты' }
      ],
      addDayLabel: 'День недели',
      addStartLabel: 'Начало',
      addEndLabel: 'Окончание',
      addGoalLabel: 'Связь с опорой Стратегии семьи «Мы»',
      addRecurringLabel: '🔁 Еженедельный ритуал (переходит на новую неделю)',
      addProtectedLabel: '🔒 Приоритетный слот Семьи / Души (защищён при разводе накладок)',
      addDelegateLegend: 'Кто ведёт / кому поручить',
      cancelBtn: 'Отмена',
      saveItemBtn: 'Сохранить и подсветить на карте',

      strategyDialogTitle: 'Настроить опору Стратегии семьи (1–3–5 лет)',
      editGoalTitleLabel: 'Название стратегической опоры семьи *',
      editGoalMembersLabel: 'Кто в связке команды «Мы» *',
      editGoalHorizonLabel: 'Общий вектор «Мы и Семья» на 1–3–5 лет *',
      saveStrategyBtn: 'Обновить стратегию семьи',

      profileDialogTitle: 'Профиль женщины-лидера и состав команды «Мы»',
      profileSelectLegend: 'Выберите готовый профиль или настройте свой:',
      profileOwnerLabel: 'Ваше имя / роль в шапке плана',
      profilePartnerLabel: 'Как называть партнёра / семейный контур',
      profileKidsLabel: 'Дети и их маршруты',
      profileCareLabel: 'Помощники по заботе о старших и дому',
      profileSaveBtn: 'Применить профиль',

      shareDialogTitle: 'Бережное делегирование и деловая коммуникация',
      shareScenarioLegend: 'Тон и сценарий сообщения:',
      shareScenarios: {
        partner: 'Мужу / в семейный чат',
        caregiver: 'Помощнице / сиделке',
        kids: 'Детям (навигатор)',
        ai: 'ИИ-агенту / команде',
        boundary: 'Мягкий перенос звонка при накладке'
      },
      shareMsgLabel: 'Готовый текст сообщения (можно отредактировать):',
      copyBtn: 'Скопировать',
      copiedBtn: 'Скопировано ✓',

      bricsDialogTitle: 'Lady Zi — Паспорт системы, QR и Управление данными',
      bricsQuote: '«Формирование навыков помогает человеку уверенно идти по пути, а стратегия отвечает на главный вопрос: куда именно идти».',
      matrixCaption: 'Матрица сквозных связей Стратегии семьи и 3 контуров жизни Lady Zi',
      thContour: 'Уровень / Контур',
      qrBoxTitle: 'QR-код быстрого открытия на телефоне',
      qrBoxSub: 'Наведите камеру смартфона на презентации или стратегической сессии — открывается живое полотно Lady Zi.',
      dataToolsTitle: 'Экспорт, печать и резервная копия данных',
      exportJsonBtn: '💾 Скачать бэкап (.json)',
      importJsonBtn: '📂 Загрузить бэкап (.json)',
      importSuccessBanner: 'Резервная копия успешно проверена и загружена!',
      importErrorBanner: 'Не удалось прочитать файл резервной копии: проверьте формат JSON.',
      resetDemoBtn: '↺ Восстановить эталонную демонстрацию с подсветкой',
      bricsCloseBtn: 'Готово',

      quickAddCardBtn: '＋ Шаг',
      editActionLabel: 'Редактировать',
      shareActionLabel: 'Поручить / переслать',
      deleteActionLabel: 'Удалить',

      delegatesDefault: {
        me: 'Я · Лично',
        partner: 'Мы / Муж и семья',
        kids: 'Дети',
        caregiver: 'Помощница / Сиделка',
        ai: 'ИИ-агент'
      },

      parsedBanner: (n, conflictsCount, hrs) =>
        `Добавлено на полотно: ${n} · ` +
        (conflictsCount > 0
          ? `⚡ подсвечено пересечений в графике: ${conflictsCount}`
          : 'все слоты легли свободно') +
        ` · ИИ и делегирование экономят +${hrs.toFixed(1)} ч.`,
      voiceUnsupported: 'Голосовой ввод недоступен в этом браузере — вставьте или введите текст.',

      presets: [
        {
          label: 'Пример 1 · Чаты и накладка',
          text: 'В школьном чате 48 сообщений про субботнюю олимпиаду в 18:30 (отвезёт муж); маме подтвердить сиделку на четверг 10:00; проверить одностраничную сводку ИИ-отдела продаж; в воскресенье 10:00 всей семьёй в храм и на выставку'
        },
        {
          label: 'Пример 2 · Семья и Грант',
          text: 'Записаться в среду 11:00 на мой личный курс английского и книги; на совете семьи во вторник 19:00 с мужем утвердить бюджет поездки; поручить ИИ-агенту черновик сметы на грант до 7 декабря; вечером разобрать с детьми притчу из Сказок Мудрости Юпитера'
        },
        {
          label: 'BRICS · Индия',
          text: 'Подготовить письмо о намерениях с Университетом Банастхали в Индии; согласовать заботу о старших родителях на дни перелёта; выделить личный час тишины и чтения в самолёте; провести субботний семейный вечер традиций в 18:00'
        }
      ],

      pillars: {
        'self.body': { kicker: '1.1 · Моё Тело', name: 'Сон, чекапы и энергия', desc: 'Моё физическое восстановление, анализы, движение и защита сна.' },
        'self.mind': { kicker: '1.2 · Мой Ум', name: 'Моё обучение и книги', desc: 'Личное чтение, языки, глубина мышления DBA и новые ИИ-компетенции.' },
        'self.soul': { kicker: '1.3 · Моя Тишина ★', name: 'Личная молитва и уединение', desc: 'Внутренняя тишина и духовная опора наедине с собой.', soul: true },
        'self.path': { kicker: '1.4 · Моё Призвание', name: 'Авторский голос и книги', desc: 'Мои книги, наука и личная миссия внутри общей стратегии семьи.' },
        'family.council': { kicker: '2.1 · Совет семьи', name: 'Муж, совет семьи и бюджет', desc: 'Общие решения на год, семейный капитал и распределение быта.' },
        'family.traditions': { kicker: '2.2 · Душа семьи ★', name: 'Традиции, храм и культура', desc: 'Воскресный храм семьёй, выставки, семейные ужины и древо рода.', soul: true },
        'family.kids': { kicker: '2.3 · Дети', name: 'Дети и маршрут поколений', desc: 'Мудрость («Сказки Мудрости Юпитера») и треки в ведущие вузы РФ и КНР («ИнКадр»).' },
        'family.parents': { kicker: '2.4 · Родители', name: 'Старшие родители и Care', desc: 'Бережное внимание к родителям и проверенные помощники/сиделки (Care Economy).' },
        'work.income': {
          business: { kicker: '3.1 · Доход семьи', name: 'Прибыль, капитал и гранты', desc: 'Денежный поток дела и гранты, питающие долгосрочную стратегию семьи.' },
          career: { kicker: '3.1 · Доход семьи', name: 'Вознаграждение и резерв', desc: 'Рост дохода руководителя, премии за KPI и финансовая опора семьи.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Команда и ИИ', name: 'Команда и ИИ-сотрудники', desc: 'Цифровые ИИ-агенты снимают 40% рутины продаж, аналитики и отчётов.' },
          career: { kicker: '3.2 · Команда и ИИ', name: 'Отдел и ИИ-ассистенты', desc: 'Управленческий ИИ готовит сводки к совещаниям и контроль поручений.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Проекты', name: 'Ключевые запуски недели', desc: 'Флагманские сделки, книги и продукты с контролем накладок на семью.' },
          career: { kicker: '3.3 · Проекты', name: 'Флагманские проекты', desc: 'Ведение ключевых проектов организации в прозрачной связке с календарём семьи.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · Вклад и БРИКС', name: 'Социальный вклад и БРИКС', desc: 'Приносящая доход социальная устойчивость, репутация и мосты БРИКС.' },
          career: { kicker: '3.4 · Вклад и БРИКС', name: 'Экспертный голос и менторство', desc: 'Выступления, рабочие группы БРИКС и наставничество молодых лидеров.' }
        }
      },

      matrixRows: [
        ['🧭 Стратегия «Мы»', 'Душа и традиции рода', 'Маршруты поколений', 'Здоровье и забота', 'Капитал и созидание'],
        ['1. Я · Личное', 'Моё Тело', 'Мой Ум', 'Моя Тишина ★', 'Моё Призвание'],
        ['2. Мы · Семья', 'Совет и бюджет', 'Традиции и храм ★', 'Дети и вузы', 'Родители (Care)'],
        ['3. Работа / Бизнес', 'Доход и гранты', 'Команда и ИИ', 'Ключевые проекты', 'Вклад и БРИКС']
      ],

      bricsBio: [
        'Автор системы — Зинаида Юпитер, DBA: основатель ООО «Юпитер Групп» и образовательного агентства «ИнКадр», автор концепции «Семья — главная команда жизни», Победитель «Лидеры России».',
        'Прикладной фундамент: собственная внедрённая ИИ-платформа управления и обучения (программа внедрения ИИ для управленческой команды с активами более триллиона рублей под управлением, −40% рутины); экс-советник Российского Красного Креста (с нуля выстроила систему приносящей доход деятельности в 51 регионе, за год вышли на 103 млн рублей дохода).',
        'Контакты спикера БРИКС: WhatsApp +7 926 908-54-44 · доп. +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: {
          badge: '🔴 Подсвечена накладка по времени',
          text: 'На карте горит пересечение слотов между Семьёй и Делом — разведите их в 1 клик, сохранив семейный приоритет.',
          actionLabel: '✨ Развести накладку сейчас'
        },
        blindspot: {
          badge: '🟠 Подсвечена забытая сфера (0 шагов)',
          text: (pillarName) => `Светофор выявил опору без внимания на этой неделе: «${pillarName}». Забронируйте хотя бы 45 минут в расписании.`,
          actionLabel: '＋ Поставить защищённый слот'
        },
        overloadedMeWork: {
          badge: '🤖 Подсвечен ручной перегруз в Деле',
          text: 'Несколько задач в «Работе / Бизнесе» висят лично на вас. Передайте подготовку сводки и черновика цифровому ИИ-штабу.',
          actionLabel: 'Поручить подготовку ИИ-агенту'
        },
        synergyHighlight: {
          badge: '✦ Точки синергии «Я + Семья + Дело»',
          text: (n) => `На полотне подсвечено ${n} событий-синергий, где одно действие одновременно укрепляет семью, личный смысл и проекты.`,
          actionLabel: '🔆 Подсветить все синергии'
        },
        strongHarmony: {
          badge: '🟢 Вся картина сбалансирована',
          text: 'Накладки разведены, все 12 опор получают внимание, семейные традиции и личный ресурс защищены.',
          actionLabel: '📅 Выгрузить неделю в Календарь'
        }
      },

      diagnostic: {
        axes: ['ИИ-делегирование', 'Единая картина «Мы»', 'Душа и традиции', 'Поколения и Care', 'Устойчивый доход'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. Как вы используете ИИ в управлении, работе и повседневной рутине?',
            options: [
              { val: 1, label: 'Пока редко: читаю все чаты и готовлю отчёты вручную' },
              { val: 2, label: 'Точечно использую ИИ для отдельных текстов или перевода' },
              { val: 3, label: 'ИИ регулярно готовит черновики документов, писем и сводок' },
              { val: 4, label: 'ИИ-сотрудники снимают ≥ 40% рутины, я управляю по 1-страничным сводкам' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. Насколько наглядно связаны для вас Стратегия семьи, Личное и Дело?',
            options: [
              { val: 1, label: 'Живём в режиме тушения пожаров, накладки всплывают в последний момент' },
              { val: 2, label: 'Разные списки дел в разных блокнотах — общей картины не видно' },
              { val: 3, label: 'Обсуждаем цели на год, но календарь семьи и работы ещё разделён' },
              { val: 4, label: 'Единое живое полотно: накладки, связи со стратегией и забытые сферы подсвечены сразу' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. Насколько защищено время на Душу, веру, традиции и культуру?',
            options: [
              { val: 1, label: 'Почти не остаётся сил и времени ни на тишину, ни на выходы' },
              { val: 2, label: 'Выбираемся от случая к случаю, когда спадает рабочий аврал' },
              { val: 3, label: 'Стараемся беречь праздники и семейные вечера раз в 2–3 недели' },
              { val: 4, label: 'Еженедельные слоты храма, традиций, выставок и тишины неприкосновенны' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. Как устроены маршруты детей, забота о старших родителях и быт?',
            options: [
              { val: 1, label: 'Почти вся бытовая и семейная нагрузка («вторая смена») на мне одной' },
              { val: 2, label: 'Помогают от случая к случаю, но весь контроль держу в голове я' },
              { val: 3, label: 'Задачи распределены с мужем, есть понятный учебный маршрут детей' },
              { val: 4, label: 'Системные треки детей, проверенные помощники у старших (Care Economy), быт без выгорания' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. Как доход дела / работы питает долгосрочные цели семьи?',
            options: [
              { val: 1, label: 'Доход нестабилен или достаётся ценой полного выгорания' },
              { val: 2, label: 'Стабильный доход, но не хватает системного резерва и грантовых опор' },
              { val: 3, label: 'Понятная экономика дела/карьеры с плановым вкладом в бюджет семьи' },
              { val: 4, label: 'Приносящая доход модель и гранты системно растят капитал семьи и социальную пользу' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Уровень 1 · Ручной режим («Нужна единая подсветка»)', summary: 'Слишком много операционной и домашней нагрузки держится в голове. Сведите «Я», «Семью» и «Дело» на одно полотно, чтобы сразу видеть накладки и передавать рутину ИИ.', recPillar: 'work.team', recText: 'Настроить ежедневную 1-страничную ИИ-сводку вместо ручного чтения чатов' },
          { min: 55, max: 79, title: 'Уровень 2 · Системный строитель («Сборка единой картины»)', summary: 'Сильная база, но отдельные сферы периодически проседают или сталкиваются по часам. Включите светофор забытых сфер и закрепите семейные ритуалы.', recPillar: 'family.council', recText: 'Провести 30-минутный Совет семьи и сверить все пересечения недели' },
          { min: 80, max: 100, title: 'Уровень 3 · Архитектор гармонии и ИИ-лидер БРИКС', summary: 'Эталонная прозрачность: вся стратегия семьи, 3 контура, синергии и ИИ-делегирование видны как на ладони. Готовый управленческий кейс для стран БРИКС!', recPillar: 'work.impact', recText: 'Упаковать ваш управленческий и семейный кейс для партнёрств и репозитория БРИКС' }
        ]
      }
    },

    en: {
      appName: 'Lady Zi',
      headerBadge: 'Unified Living Canvas · Live Radar Highlighting',
      headerSubtitle: 'Family Strategy "We" · Me · Family · Work or Business — Everything Lit Up at a Glance (Dr. Zinaida Jupiter, DBA)',
      profileBtnPrefix: 'Profile:',
      addBtnLabel: 'Add Step',
      advisorBtnLabel: 'BRICS Index',
      bricsBtnLabel: 'Passport / Export',
      langSwitchTo: 'RU',
      themeSwitchDark: 'Dark theme',
      themeSwitchLight: 'Light theme',

      jumpNavLabel: 'Quick jump across the unified canvas',
      jumpRadar: '🔆 Radar',
      jumpStrategy: '🧭 Strategy',
      jumpWeek: '🗓 Week',
      jumpContours: '🏛 3 Contours',
      jumpGrants: '🎯 Grants',
      jumpIndex: '📊 Index',

      radarTitle: '🔆 Live Highlighting Radar: Schedule Clashes, Strategy Links & Neglected Spheres',
      radarSub: 'Click any signal card, strategic pillar, or family role — every connected goal, calendar slot, and task lights up simultaneously across the single canvas',

      sigConflictsTitle: '⚡ Time Clashes',
      sigConflictsActive: (n) => `${n} schedule ${n === 1 ? 'clash' : 'clashes'} lit up`,
      sigConflictsClear: 'No schedule clashes now',
      sigConflictsHintActive: 'Click to highlight colliding slots & resolve in 1 click',
      sigConflictsHintClear: 'All hours aligned · click "Demo Clash" anytime to preview',

      sigBlindspotsTitle: '🚦 Attention Traffic Light',
      sigBlindspotsStat: (red, yellow, green) => `🔴 ${red} neglected · 🟡 ${yellow} attention · 🟢 ${green}`,
      sigBlindspotsHint: 'Click to highlight neglected spheres & solo overload',

      sigSynergyTitle: '✦ Cross-Contour Synergies',
      sigSynergyStat: (n) => `${n} shared power ${n === 1 ? 'point' : 'points'}`,
      sigSynergyHint: 'Click to see where 1 action nourishes Family, Self & Enterprise together',

      sigBalanceTitle: '🟢 3-Contour Pulse & AI',
      sigBalanceStat: (sPct, fPct, wPct) => `Me ${sPct}% · Family ${fPct}% · Work ${wPct}%`,
      sigBalanceHint: (hrs) => `Reclaimed via AI & delegation: +${hrs.toFixed(1)} hrs/wk (show all)`,

      lensGroupGoals: 'Strategy Pillars:',
      lensGroupActors: 'People & AI:',
      lensResetBtn: '✕ Clear Highlight',
      activeLensBanner: (label, count) => `Highlighting "${label}": ${count} connected block(s) lit up across the canvas`,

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

      captureHeading: '✨ AI Stream Triage via Voice or Chat Paste (Highlights Links & Clashes)',
      captureSub: 'Paste messy chats or dictate — Lady Zi places items across "Me", "Family", and "Work" and immediately lights up schedule clashes and cross-contour synergies',
      chaosLabel: 'Messy chat messages, tasks, or voice notes:',
      chaosPlaceholder: 'E.g.: 48 messages in school chat about Saturday Olympiad 18:30 (husband drives); confirm caregiver for Mom Thursday 10:00; review 1-page AI sales brief; Sunday 10:00 spiritual service & art exhibition with the whole family...',
      voiceBtnText: 'Voice',
      voiceListening: 'Listening…',
      parseSubmitText: 'Map & Highlight on Canvas',
      aiKeyToggleBtn: '🔑 AI Key (Opt.)',
      aiKeyLabel: 'Gemini API Key (stored locally in browser only; built-in offline analyzer runs automatically without a key):',
      aiKeyPlaceholder: 'Leave blank for 100% offline mode',
      aiKeySaved: 'Local AI mode preference saved.',

      searchLabel: 'Instant search across canvas:',
      searchPlaceholder: 'Search task, tradition, family member, or venture…',
      filterAll: 'All steps',
      filterActive: 'Active',
      filterDone: 'Completed',
      filterRituals: '🔁 Rituals',

      pStratTitle: '🧭 Unified Family Strategy "We" (1–3–5 Years) — Crown of the System',
      pStratSub: 'The woman holds one integrated compass for the main team of life: click any of the 4 pillars to light up every linked calendar slot and step across Me, Family, and Work',
      pStratPill: 'Click any pillar to highlight its full vertical chain',
      editGoalBtn: '✎ Edit',
      highlightGoalBtn: '🔆 Highlight Links',
      linkedStepsCount: (done, total) => `Weekly steps: ${done} of ${total}`,

      timelineTitle: '🗓 Unified Week at a Glance (Mon — Sun): Contours, Clashes & Synergies Together',
      timelineSub: '"1. Me" (emerald), "2. Family" (gold), and "3. Work" (sapphire) share one visual grid: time clashes glow coral-red and multi-contour synergies carry the ✦ badge',
      viewGridBtn: 'Mon–Sun Grid',
      viewListBtn: 'Timeline List',
      simulateBtn: '⚡ Demo Clash',
      rolloverWeekBtn: '🔄 New Week (Keep Rituals)',
      icsExportBtn: '📅 Calendar (.ics)',
      printPlanBtn: '🖨 Print A4',
      resolveBtn: '✨ Smart-Resolve All Clashes (Protect Family)',
      conflictAlertMsg: (dayName, interval, titles) =>
        `Time clash highlighted (${dayName}, ${interval}): ${titles.join(' ⚡ ')}`,
      resolvedBanner: (movedTo) =>
        `Clashes resolved: business call moved to "${movedTo}" and AI staff assigned to prepare the brief (+0.8 hrs saved for family).`,
      rolloverBanner: (archived, resetRituals) =>
        `Fresh week started: ${archived} completed one-off task(s) archived, ${resetRituals} weekly ritual(s) refreshed.`,
      icsDownloadedBanner: 'Calendar file lady-zi-week.ics generated — open it to import into Apple / Google / Outlook Calendar.',
      protectedLabel: '🔒 Family Priority',
      ritualBadge: '🔁 Ritual',
      emptyDaySlot: 'Open day',
      contourShort: { self: '1. Me', family: '2. Family', work: '3. Work' },

      days: {
        MON: 'Monday',
        TUE: 'Tuesday',
        WED: 'Wednesday',
        THU: 'Thursday',
        FRI: 'Friday',
        SAT: 'Saturday',
        SUN: 'Sunday',
        FLEX: 'Flexible (no hour)'
      },
      daysShort: {
        MON: 'Mon',
        TUE: 'Tue',
        WED: 'Wed',
        THU: 'Thu',
        FRI: 'Fri',
        SAT: 'Sat',
        SUN: 'Sun',
        FLEX: 'Flex'
      },
      goalShort: {
        soul: '🕊 Soul & Traditions',
        mind: '🎓 Mind & Education',
        body: '🌿 Body & Care',
        path: '🚀 Path & Capital'
      },

      contoursCanvasTitle: '🏛 All Three Contours Side by Side: 1. Me · 2. We (Family) · 3. Work or Business',
      contoursCanvasSub: 'Hover or click any card to trace its exact connection to Family Strategy, weekly hours, and sister contours — while traffic lights spotlight neglected spheres',

      pSelfTitle: '1. Me · Personal',
      pSelfSub: 'Personal restoration: Body · Mind · Quiet · Creative Voice',
      pFamilyTitle: '2. We · Family',
      pFamilySub: 'Main team of life: Husband · Traditions · Kids · Elders',
      familyQuickTemplatesTitle: '1-Click Shared Family Rituals:',
      familyQuickBtns: [
        { label: '＋ Family Council', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', delegate: 'partner', recurring: true, title: 'Weekly Family Council: align calendar, budget, and shared plans' },
        { label: '＋ Wisdom Tale Night', pillar: 'family.kids', synergyPillars: ['self.path'], day: 'WED', start: '20:00', end: '20:45', delegate: 'me', recurring: true, title: 'Read & discuss a folk parable on strategy and wisdom with kids' },
        { label: '＋ Elder Care Sync', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '13:00', delegate: 'caregiver', recurring: true, title: 'Vetted caregiver visit for aging parents & warm family call' }
      ],

      pWorkTitleBusiness: '3. Business & Ventures',
      pWorkTitleCareer: '3. Work & Career',
      pWorkSub: 'Family Capital · Team & AI · Flagship Projects · BRICS',
      modeLabelBusiness: 'Business',
      modeLabelCareer: 'Career',

      radarSectionTitle: '🎯 Opportunity Radar: Grants & BRICS Cooperation Windows (2026–2027)',
      radarSectionSub: 'Actionable funding and diplomatic milestones — push directly onto your weekly canvas in 1 click:',
      radarToPlanBtn: 'Add to Week',

      pIndexTitle: '📊 AI Harmony Advisor & 60-Second BRICS Women’s AI Maturity Index',
      pIndexSub: 'Summary of every highlighted signal on your weekly canvas + 5-axis BRICS Women’s AI & Harmony Diagnostic (ready for Banasthali University & Eurasian Women’s Forum cohorts)',
      advisorBoxTitle: '🧠 What Your AI Radar Highlighted This Week',
      harmonyScoreLabel: 'Coherence & Balance Score',
      reclaimedHoursLabel: 'Time Reclaimed via AI & Delegation',
      archivedWinsLabel: 'Completed Wins in Archive',
      diagBoxTitle: '🌏 60-Second Assessment: BRICS Women’s AI & Harmony Index (5 Axes)',
      diagBoxSub: 'Answer 5 quick questions — Lady Zi renders your 5-axis radar chart and tailored roadmap (designed for live cohort benchmarking across Russia, India & BRICS).',
      diagShareBtn: '📲 Share My Index Card',
      diagApplyTipBtn: '＋ Add Growth Step to Canvas',

      footerFormula: 'Lady Zi · Unified Living Canvas for Women & Family: Everything Connected, Everything Lit Up',

      itemDialogAddTitle: 'Add Step, Event, or Ritual to Canvas',
      itemDialogEditTitle: 'Edit Step & Cross-Contour Links',
      addTitleLabel: 'Task, event, or ritual description *',
      addNoteLabel: 'Notes / checklist details (optional)',
      addNotePlaceholder: 'E.g., venue, discussion points, or caregiver instructions…',
      addPillarLabel: 'Primary Contour & Pillar',
      addSynergyLegend: '✦ Highlight Synergy With Sister Contours (when 1 step serves 2–3 spheres)',
      synergyOptions: [
        { val: 'self.soul', label: '1. Me · Quiet & Soul' },
        { val: 'self.path', label: '1. Me · Creative Voice' },
        { val: 'family.council', label: '2. Family · Council & Budget' },
        { val: 'family.kids', label: '2. Family · Kids & Tracks' },
        { val: 'work.income', label: '3. Work · Family Capital' },
        { val: 'work.projects', label: '3. Work · Key Projects' }
      ],
      addDayLabel: 'Day of Week',
      addStartLabel: 'Start Time',
      addEndLabel: 'End Time',
      addGoalLabel: 'Feeds Family Strategy Pillar "We"',
      addRecurringLabel: '🔁 Weekly Ritual (automatically refreshes on New Week)',
      addProtectedLabel: '🔒 Priority Family / Soul Slot (protected when resolving clashes)',
      addDelegateLegend: 'Owner / Warm Delegation',
      cancelBtn: 'Cancel',
      saveItemBtn: 'Save & Highlight on Canvas',

      strategyDialogTitle: 'Customize Family Strategy Pillar (1–3–5 Years)',
      editGoalTitleLabel: 'Strategic Pillar Title *',
      editGoalMembersLabel: 'Members Connected in "We" *',
      editGoalHorizonLabel: 'Shared 1–3–5 Year "We & Family" Vector *',
      saveStrategyBtn: 'Update Family Strategy',

      profileDialogTitle: 'Woman Leader Profile & "We" Team Setup',
      profileSelectLegend: 'Choose a preset profile or customize your own:',
      profileOwnerLabel: 'Your Name / Title',
      profilePartnerLabel: 'Partner / Family Council Label',
      profileKidsLabel: 'Children & Academic Tracks Label',
      profileCareLabel: 'Elder Care / Household Helper Label',
      profileSaveBtn: 'Apply Profile',

      shareDialogTitle: 'Warm Delegation & Diplomatic Communication',
      shareScenarioLegend: 'Message tone & scenario:',
      shareScenarios: {
        partner: 'Husband / Family Chat',
        caregiver: 'Vetted Caregiver',
        kids: 'Children (Mentor Tone)',
        ai: 'AI Agent / Team Brief',
        boundary: 'Polite Call Reschedule on Clash'
      },
      shareMsgLabel: 'Ready-to-send message (editable):',
      copyBtn: 'Copy Text',
      copiedBtn: 'Copied ✓',

      bricsDialogTitle: 'Lady Zi — System Passport, QR & Data Portability',
      bricsQuote: '“Building skills helps a person walk the path with confidence, while strategy answers the main question: where to go.”',
      matrixCaption: 'Cross-connection matrix linking Family Strategy and the 3 Life Contours in Lady Zi',
      thContour: 'Layer / Contour',
      qrBoxTitle: 'Instant Mobile QR Access',
      qrBoxSub: 'Scan with any smartphone camera during keynotes or workshops to open the live Lady Zi canvas.',
      dataToolsTitle: 'Calendar Export, 1-Page Print & JSON Backup',
      exportJsonBtn: '💾 Download Backup (.json)',
      importJsonBtn: '📂 Restore Backup (.json)',
      importSuccessBanner: 'Backup validated and restored cleanly!',
      importErrorBanner: 'Could not read backup file: please check the JSON format.',
      resetDemoBtn: '↺ Restore Showcase With Live Highlights',
      bricsCloseBtn: 'Done',

      quickAddCardBtn: '＋ Step',
      editActionLabel: 'Edit',
      shareActionLabel: 'Share / Delegate',
      deleteActionLabel: 'Remove',

      delegatesDefault: {
        me: 'Me · Solo',
        partner: 'We / Husband & Family',
        kids: 'Kids',
        caregiver: 'Vetted Caregiver',
        ai: 'AI Agent'
      },

      parsedBanner: (n, conflictsCount, hrs) =>
        `Mapped onto canvas: ${n} item(s) · ` +
        (conflictsCount > 0
          ? `⚡ ${conflictsCount} schedule clash(es) highlighted`
          : 'all slots placed cleanly') +
        ` · +${hrs.toFixed(1)} hrs saved via AI & delegation.`,
      voiceUnsupported: 'Speech recognition is unavailable in this browser — please paste or type text.',

      presets: [
        {
          label: 'Demo 1 · Chats & Clash',
          text: '48 messages in school chat about Saturday Math Olympiad at 18:30 (husband drives); confirm vetted caregiver for Mom Thursday 10:00; review 1-page AI sales brief; Sunday 10:00 spiritual service & art exhibition with the whole family'
        },
        {
          label: 'Demo 2 · Family & Grant',
          text: 'Book Wednesday 11:00 personal English & executive reading hour; align travel budget with husband at Tuesday 19:00 family council; assign AI agent to draft cultural grant budget before Dec 7; read & discuss a tale from Tales of Jupiter Wisdom with kids tonight'
        },
        {
          label: 'BRICS · India',
          text: 'Prepare Letter of Intent with Banasthali University AI Center; confirm parents care schedule for Rajasthan trip; block solo quiet reading hour on flight; host Saturday 18:00 device-free family heritage dinner'
        }
      ],

      pillars: {
        'self.body': { kicker: '1.1 · My Body', name: 'Sleep, Checkups & Vitality', desc: 'My physical recovery, preventive checkups, movement, and sleep protection.' },
        'self.mind': { kicker: '1.2 · My Mind', name: 'Personal Learning & Books', desc: 'My reading, languages, DBA scholarship, and applied AI fluency.' },
        'self.soul': { kicker: '1.3 · My Quiet ★', name: 'Solo Prayer & Solitude', desc: 'Quiet inner solitude and spiritual grounding on my own.', soul: true },
        'self.path': { kicker: '1.4 · My Calling', name: 'Authorship & Personal Voice', desc: 'My books, research, and creative mission connected to family strategy.' },
        'family.council': { kicker: '2.1 · Family Council', name: 'Husband, Strategy & Budget', desc: 'Joint annual decisions, family capital, and balanced home logistics.' },
        'family.traditions': { kicker: '2.2 · Shared Soul ★', name: 'Traditions, Faith & Culture', desc: 'Sunday spiritual service together, exhibitions, heritage dinners, and family tree.', soul: true },
        'family.kids': { kicker: '2.3 · Kids Track', name: 'Children & Generational Route', desc: 'Strategic wisdom (Tales of Jupiter Wisdom) & Russia — China — BRICS university tracks (InKadr).' },
        'family.parents': { kicker: '2.4 · Elder Care', name: 'Aging Parents & Care Economy', desc: 'Dignified elder attention supported by vetted caregivers (Care Economy).' },
        'work.income': {
          business: { kicker: '3.1 · Family Capital', name: 'Profit, Capital & Grants', desc: 'Sustainable business cashflow and grants nourishing long-term family goals.' },
          career: { kicker: '3.1 · Family Capital', name: 'Compensation & Reserves', desc: 'Leadership income growth and bonuses supporting family milestones.' }
        },
        'work.team': {
          business: { kicker: '3.2 · Team & AI', name: 'Team & Digital AI Staff', desc: 'Multi-agent AI absorbs 40% of sales triage, analytics, and reporting.' },
          career: { kicker: '3.2 · Team & AI', name: 'Department & Executive AI', desc: 'AI prepares 1-page board briefs, minutes, and follow-up tracking.' }
        },
        'work.projects': {
          business: { kicker: '3.3 · Projects', name: 'Flagship Weekly Launches', desc: 'Key deals, books, and product launches with live clash visibility.' },
          career: { kicker: '3.3 · Projects', name: 'Flagship Projects', desc: 'High-impact institutional initiatives aligned transparently with family hours.' }
        },
        'work.impact': {
          business: { kicker: '3.4 · BRICS & Impact', name: 'Social Impact & BRICS', desc: 'Earned-income social models (51 regions) and BRICS international bridges.' },
          career: { kicker: '3.4 · BRICS & Impact', name: 'Public Voice & Mentorship', desc: 'BRICS working groups, publications, and mentoring young women leaders.' }
        }
      },

      matrixRows: [
        ['🧭 Unified "We" Strategy', 'Soul & Family Roots', 'Generational Growth', 'Vitality & Elder Care', 'Family Capital & Impact'],
        ['1. Me · Personal', 'My Body', 'My Mind', 'My Quiet ★', 'My Calling'],
        ['2. We · Family', 'Council & Budget', 'Traditions & Faith ★', 'Kids & Universities', 'Parents (Care)'],
        ['3. Work or Business', 'Income & Grants', 'Team & AI Staff', 'Key Projects', 'Impact & BRICS']
      ],

      bricsBio: [
        'Created by Dr. Zinaida Jupiter, DBA — Founder of Jupiter Group LLC & InKadr Educational Agency; author of the "Family as the Main Team of Life" framework; Winner of the "Leaders of Russia" competition.',
        'Proven Track Record: Deployed a proprietary AI Management & Training Platform for an executive team managing over 1 trillion RUB in assets (−40% manual routine); Former Advisor to the Russian Red Cross — built a self-sustaining revenue system from scratch across 51 regions, reaching 103M RUB in Year 1.',
        'BRICS Speaker Contacts: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com'
      ],

      advisorTips: {
        conflict: {
          badge: '🔴 Time Clash Highlighted',
          text: 'A schedule collision between Family and Work is glowing on your canvas — resolve it in 1 click while protecting family priority.',
          actionLabel: '✨ Resolve Clash Now'
        },
        blindspot: {
          badge: '🟠 Neglected Sphere Highlighted (0 active)',
          text: (pillarName) => `The traffic light flagged an unattended sphere this week: "${pillarName}". Book at least 45 minutes on your calendar.`,
          actionLabel: '＋ Book Protected Slot'
        },
        overloadedMeWork: {
          badge: '🤖 Manual Work Overload Highlighted',
          text: 'Multiple business tasks rest on you solo. Delegate first drafts and analytics summaries to your digital AI staff.',
          actionLabel: 'Delegate Prep to AI Agent'
        },
        synergyHighlight: {
          badge: '✦ Multi-Contour Synergies Active',
          text: (n) => `${n} synergy event(s) are lit up on your canvas where a single step strengthens Family, Self, and Enterprise together.`,
          actionLabel: '🔆 Highlight All Synergies'
        },
        strongHarmony: {
          badge: '🟢 Full Canvas in Harmony',
          text: 'All clashes are resolved, every pillar receives attention, and family & spiritual rituals are protected.',
          actionLabel: '📅 Export Week to Calendar'
        }
      },

      diagnostic: {
        axes: ['Applied AI', 'Unified "We" View', 'Soul & Culture', 'Generations & Care', 'Sustainable Capital'],
        questions: [
          {
            id: 'q_ai',
            legend: '1. How do you use AI across leadership, work, and daily coordination?',
            options: [
              { val: 1, label: 'Rarely: I read messy chats and compile reports manually' },
              { val: 2, label: 'Occasionally for isolated text drafts or translation' },
              { val: 3, label: 'Regularly for meeting briefs, grant drafts, and summaries' },
              { val: 4, label: 'Digital AI agents absorb ≥ 40% of routine; I lead via 1-page digests' }
            ]
          },
          {
            id: 'q_strategy',
            legend: '2. How clearly can you see Family Strategy, Personal Fuel, and Work together?',
            options: [
              { val: 1, label: 'Constant firefighting; clashes surface at the last minute' },
              { val: 2, label: 'Separate lists across apps — hard to see the whole picture' },
              { val: 3, label: 'Shared annual goals, though weekly calendars stay separate' },
              { val: 4, label: 'One living canvas: clashes, strategy links & neglected spheres light up instantly' }
            ]
          },
          {
            id: 'q_soul',
            legend: '3. How protected is time for Soul, faith, heritage, and cultural life?',
            options: [
              { val: 1, label: 'Almost no energy left for quiet reflection or cultural outings' },
              { val: 2, label: 'Only occasionally when work emergencies slow down' },
              { val: 3, label: 'Protected holidays and family dinners every 2–3 weeks' },
              { val: 4, label: 'Weekly sacred, cultural, and solo quiet rituals are non-negotiable' }
            ]
          },
          {
            id: 'q_care',
            legend: '4. How are children’s tracks, aging parents’ care, and home organized?',
            options: [
              { val: 1, label: 'Most of the invisible "second shift" rests on my shoulders alone' },
              { val: 2, label: 'Ad-hoc family help, but I still hold all mental load' },
              { val: 3, label: 'Shared with spouse + clear academic direction for children' },
              { val: 4, label: 'Strategic kids’ tracks, vetted elder caregivers (Care Economy) & zero burnout' }
            ]
          },
          {
            id: 'q_income',
            legend: '5. How sustainably does your enterprise / career nourish family goals?',
            options: [
              { val: 1, label: 'Unpredictable cashflow or achieved at the cost of exhaustion' },
              { val: 2, label: 'Stable income, but lacking grant leverage or strategic reserves' },
              { val: 3, label: 'Clear unit economics feeding planned family milestones' },
              { val: 4, label: 'Earned-income model & grants systematically grow family capital & social impact' }
            ]
          }
        ],
        tiers: [
          { min: 0, max: 54, title: 'Level 1 · Manual Overload ("Needs Live Visibility")', summary: 'Too much operational and household load stays invisible in your head. Bring Me, Family, and Work onto one canvas to spot clashes early and delegate routine to AI.', recPillar: 'work.team', recText: 'Set up a daily 1-page AI brief instead of manual chat scanning' },
          { min: 55, max: 79, title: 'Level 2 · Systems Builder ("Connecting the Canvas")', summary: 'Strong foundation, though some spheres occasionally slip into the red zone or clash on busy days. Use the attention traffic light and lock family rituals.', recPillar: 'family.council', recText: 'Hold a 30-min Family Council to review all highlighted weekly links' },
          { min: 80, max: 100, title: 'Level 3 · AI-Native Harmony Architect (BRICS Benchmark)', summary: 'Exemplary clarity: unified family strategy, transparent cross-contour synergies, active AI staff, and living cultural traditions — ready to scale across BRICS!', recPillar: 'work.impact', recText: 'Package your Care Economy & AI leadership case for the BRICS Digital Repository' }
        ]
      }
    }
  };

  function buildOpportunities() {
    return [
      {
        id: 'opp-banasthali',
        deadline: '19–23.11.2026',
        pillar: 'work.impact',
        goal: 'mind',
        ruTitle: 'Университет Банастхали Видьяпит (Индия) — Модуль «Дипломатия» и Письмо о намерениях (LoI)',
        enTitle: 'Banasthali Vidyapith University (India) — BRICS Diplomacy Module & AI Center LoI',
        ruDesc: 'Презентация системы Lady Zi, пилотный опрос участниц и рамочное партнёрство с Центром ИИ CURIE-AI.',
        enDesc: 'Live Lady Zi showcase, cohort AI maturity survey, and pilot partnership with DST CURIE-AI Center.'
      },
      {
        id: 'opp-pfki',
        deadline: '07.12.2026',
        pillar: 'work.income',
        goal: 'path',
        ruTitle: 'ПФКИ (2-й конкурс 2026, приём до 7 декабря) — культурно-образовательный трек семьи и сказок',
        enTitle: 'Presidential Fund for Cultural Initiatives (until Dec 7, 2026) — Family Wisdom & Cultural AI Track',
        ruDesc: 'Открыто для ООО и ИП: проект «Сказки Мудрости Юпитера» + семейный культурно-ценностный контур Lady Zi.',
        enDesc: 'Open to LLCs & solo founders: Tales of Jupiter Wisdom + family heritage & cultural compass.'
      },
      {
        id: 'opp-mik',
        deadline: '10.12.2026',
        pillar: 'work.income',
        goal: 'path',
        ruTitle: 'Московский инновационный кластер (i.moscow, до 10 декабря) + облачные ИИ-гранты',
        enTitle: 'Moscow Innovation Cluster (i.moscow, until Dec 10) & Cloud AI Compute Grants',
        ruDesc: 'Инфраструктурная и грантовая поддержка отечественной ИИ-платформы управления и обучения.',
        enDesc: 'Compute & R&D support for scaling people-centric multi-agent AI architecture.'
      },
      {
        id: 'opp-senezh',
        deadline: '24–28.02.2027',
        pillar: 'work.impact',
        goal: 'path',
        ruTitle: 'Финал «Женщина-лидер. БРИКС» в «Сенеже» + Цифровой репозиторий лучших практик БРИКС',
        enTitle: 'Senezh Finale "Woman Leader. BRICS" & BRICS Women Digital Repository Submission',
        ruDesc: 'Защита международного трека «ИИ и экономика заботы», совместный индекс с НАФИ и выход на V ЕЖФ.',
        enDesc: 'Defense of the BRICS Care Economy & AI track, joint research index, and V Eurasian Women’s Forum.'
      }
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
        team: {
          ru: { me: 'Я · Лично', partner: 'Мы / Муж и Совет семьи', kids: 'Дети (МГУ · КНР)', caregiver: 'Помощница / Сиделка', ai: 'ИИ-штаб (агенты)' },
          en: { me: 'Me · Solo', partner: 'We / Husband & Council', kids: 'Kids (MSU · China)', caregiver: 'Vetted Caregiver', ai: 'Digital AI Staff' }
        },
        strategyGoals: [
          {
            id: 'soul',
            soul: true,
            kickerRu: 'Опора I · Душа, вера и традиции рода ★',
            kickerEn: 'Pillar I · Soul, Faith & Family Roots ★',
            membersRu: 'Мы едины: Я · Муж · Дети · Старшие родители',
            membersEn: 'United Team: Me · Husband · Children · Aging Parents',
            titleRu: 'Живой духовный стержень и память поколений',
            titleEn: 'Living Spiritual Core & Intergenerational Heritage',
            horizonRu: 'Еженедельные защищённые часы семьи без гаджетов: воскресный храм и культурные выходы вместе, субботние семейные ужины и развитие альбома родословной рода.',
            horizonEn: 'Protected weekly device-free family rituals: shared Sunday spiritual service & cultural outings, Saturday heritage dinners, and expanding our ancestral family tree.'
          },
          {
            id: 'mind',
            soul: false,
            kickerRu: 'Опора II · Ум и маршруты поколений',
            kickerEn: 'Pillar II · Mind & Generational Routes',
            membersRu: 'Я (DBA / БРИКС) · Сын (физфак МГУ) · Дочь (МГУ-ППИ, КНР)',
            membersEn: 'Me (DBA / BRICS) · Son (MSU Physics) · Daughter (MSU-BIT China)',
            titleRu: 'Стратегическое мышление и сильные университеты мира',
            titleEn: 'Strategic Thinking & Leading BRICS University Tracks',
            horizonRu: 'Передача мудрости и критического мышления через «Сказки Мудрости Юпитера», поддержка образовательных маршрутов РФ — Китай — БРИКС («ИнКадр») и международная дипломатия.',
            horizonEn: 'Cultivating strategic thinking through Tales of Jupiter Wisdom, advancing Russia — China — BRICS academic tracks (InKadr), and executive AI scholarship.'
          },
          {
            id: 'body',
            soul: false,
            kickerRu: 'Опора III · Тело, ресурс и забота о старших',
            kickerEn: 'Pillar III · Vitality & Dignified Elder Care',
            membersRu: 'Я · Муж · Старшие родители · Проверенные помощники',
            membersEn: 'Me · Husband · Aging Parents · Vetted Caregivers',
            titleRu: 'Здоровье поколений и дом без «второй смены»',
            titleEn: 'Multi-Generational Health & Zero Burnout at Home',
            horizonRu: 'Профилактические чекапы и защита сна женщины, системная бережная опора старшим родителям через проверенных сиделок (Care Economy) и чёткое распределение быта.',
            horizonEn: 'Proactive preventive checkups and sleep protection, dignified support for aging parents via vetted caregivers (Care Economy), and balanced household ownership.'
          },
          {
            id: 'path',
            soul: false,
            kickerRu: 'Опора IV · Путь, капитал семьи и созидание',
            kickerEn: 'Pillar IV · Path, Family Capital & BRICS Impact',
            membersRu: 'Совет семьи · ООО «Юпитер Групп» · ИИ-сотрудники',
            membersEn: 'Family Council · Jupiter Group LLC · Digital AI Staff',
            titleRu: 'Устойчивый денежный поток и польза на уровне стран БРИКС',
            titleEn: 'Sustainable Family Cashflow & People-Centric AI Impact',
            horizonRu: 'Целевая чистая прибыль и гранты питают стратегию семьи; цифровые ИИ-сотрудники снимают 40% рутины; международные мосты Россия — Индия — Китай работают в гармонии с семьёй.',
            horizonEn: 'Net cashflow and grants nourish long-term family goals; AI agents absorb 40% of routine; Russia — India — China partnerships thrive in harmony with family life.'
          }
        ],
        items: [
          // 1. Я · Личное (note: self.mind deliberately starts with 0 active items so 🔴 Forgotten Sphere Traffic Light shines immediately!)
          { id: 'z1', pillar: 'self.body', synergyPillars: [], day: 'WED', start: '08:30', end: '09:30', goal: 'body', recurring: true, protected: true, ru: 'Личная утренняя тренировка, контроль чекапа и защита сна 7,5 ч', en: 'Solo morning vitality workout, checkup review & 7.5h sleep protection', noteRu: 'Личный слот восстановления — уведомления отключены', noteEn: 'Solo restoration — notifications muted', delegate: 'me', done: false },
          { id: 'z3', pillar: 'self.soul', synergyPillars: [], day: 'FRI', start: '14:00', end: '15:00', goal: 'soul', recurring: true, protected: true, ru: 'Час личной тишины, молитвы и путевого дневника наедине с собой', en: 'Solo quiet hour of prayer, reflection & leadership journaling', delegate: 'me', done: false },
          { id: 'z4', pillar: 'self.path', synergyPillars: ['family.kids', 'work.projects'], day: 'FLEX', start: '', end: '', goal: 'path', recurring: false, protected: false, ru: 'Глава авторской книги «Семья — главная команда жизни» (автор — Зинаида Юпитер, DBA)', en: 'Book chapter for "Family — The Main Team of Life" (Dr. Zinaida Jupiter, DBA)', delegate: 'me', done: false },

          // 2. Мы · Семья (includes ✦ Synergies + ⚡ Thursday 15:00-16:30 live clash with Work!)
          { id: 'z5', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:00', end: '20:00', goal: 'path', recurring: true, protected: true, ru: 'Семейный совет с мужем: синхронизация перелёта 14–23 ноября, бюджета и планов семьи', en: 'Family council with husband: align Nov 14–23 India trip, family budget & logistics', delegate: 'partner', done: true },
          { id: 'z6', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '10:00', end: '13:00', goal: 'soul', recurring: true, protected: true, ru: 'Воскресный выход всей семьёй в храм и на культурную выставку', en: 'Sunday spiritual service & cultural exhibition with the whole family', delegate: 'partner', done: false },
          { id: 'z7', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SAT', start: '18:00', end: '20:30', goal: 'soul', recurring: true, protected: true, ru: 'Субботний семейный ужин без гаджетов и истории в альбом родословной семьи', en: 'Device-free Saturday family heritage dinner & ancestral family tree stories', delegate: 'partner', done: false },
          { id: 'z8', pillar: 'family.kids', synergyPillars: ['work.projects', 'self.path'], day: 'WED', start: '20:00', end: '21:00', goal: 'mind', recurring: true, protected: true, ru: 'Созвон с сыном (физфак МГУ) и дочерью (МГУ-ППИ, Шэньчжэнь) + сказка серии «Сказки Мудрости Юпитера»', en: 'Call with son (MSU Physics) & daughter (MSU-BIT Shenzhen) + Tales of Jupiter Wisdom discussion', delegate: 'me', done: false },
          { id: 'z9', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '15:00', end: '16:30', goal: 'body', recurring: true, protected: true, ru: 'Видеозвонок с родителями и сверка графика проверенной сиделки и врача', en: 'Warm video call with aging parents & check-in with vetted caregiver and doctor', delegate: 'caregiver', done: false },

          // 3. Работа / Бизнес (z12 clashes with z9 on THU 15:30-16:30 so live red clash highlighting is immediately visible!)
          { id: 'z10', pillar: 'work.income', synergyPillars: ['family.council'], day: 'MON', start: '11:00', end: '12:00', goal: 'path', recurring: true, protected: false, ru: 'Сверка целевой чистой прибыли месяца и подготовка грантовой заявки в ПФКИ (до 7 декабря)', en: 'Monthly net profit target review & cultural grant application prep (before Dec 7)', delegate: 'ai', done: false },
          { id: 'z11', pillar: 'work.team', synergyPillars: [], day: 'WED', start: '10:00', end: '10:30', goal: 'path', recurring: true, protected: false, ru: 'Утренняя 1-страничная сводка от цифровых ИИ-сотрудников (−40% ручного чтения чатов)', en: 'Morning 1-page executive digest from digital AI staff (−40% manual chat review)', delegate: 'ai', done: true },
          { id: 'z12', pillar: 'work.projects', synergyPillars: ['work.impact'], day: 'THU', start: '15:30', end: '16:30', goal: 'mind', recurring: false, protected: false, ru: 'Рабочий созвон по Письму о намерениях (LoI) с Университетом Банастхали и релизу Lady Zi', en: 'Working call on Letter of Intent (LoI) with Banasthali University & Lady Zi release', delegate: 'me', done: false },
          { id: 'z13', pillar: 'work.impact', synergyPillars: ['family.parents'], day: 'FRI', start: '11:00', end: '12:00', goal: 'path', recurring: false, protected: false, ru: 'Упаковка кейса экономики заботы и доходности НКО (51 регион) в цифровой репозиторий БРИКС', en: 'Package Care Economy & 51-region NGO sustainability case for BRICS Digital Repository', delegate: 'ai', done: true }
        ]
      },

      social_ngo: {
        id: 'social_ngo',
        labelRu: 'Лидер НКО и Соцпредприниматель',
        labelEn: 'NGO & Social Enterprise Leader',
        ownerRu: 'Руководитель НКО / Соцпредприятия',
        ownerEn: 'Social Enterprise / NGO Director',
        workMode: 'business',
        team: {
          ru: { me: 'Я · Лично', partner: 'Мы / Семья', kids: 'Дети', caregiver: 'Помощница / Сиделка', ai: 'ИИ-ассистент НКО' },
          en: { me: 'Me · Solo', partner: 'We / Family', kids: 'Kids', caregiver: 'Family / Elder Helper', ai: 'NGO AI Assistant' }
        },
        strategyGoals: [
          {
            id: 'soul',
            soul: true,
            kickerRu: 'Опора I · Душа и семейные традиции ★',
            kickerEn: 'Pillar I · Soul & Family Traditions ★',
            membersRu: 'Я · Супруг · Дети · Старшие',
            membersEn: 'Me · Spouse · Children · Elders',
            titleRu: 'Служение людям без эмоционального выгорания дома',
            titleEn: 'Serving Communities Without Burning Out at Home',
            horizonRu: 'Защищённое воскресенье для веры, семьи и культуры: социальный проект даёт радость, а не забирает маму у семьи.',
            horizonEn: 'Protected Sundays for faith, heritage, and family joy so social leadership strengthens rather than drains the home.'
          },
          {
            id: 'mind',
            soul: false,
            kickerRu: 'Опора II · Образование мамы и детей',
            kickerEn: 'Pillar II · Mother & Children Growth',
            membersRu: 'Я (навыки ИИ) · Школа и кружки детей',
            membersEn: 'Me (Applied AI) · Children’s Schooling',
            titleRu: 'ИИ-грамотность руководителя и сильное мышление детей',
            titleEn: 'Practical AI Fluency & Critical Thinking for Kids',
            horizonRu: 'Освоение прикладного ИИ для отчётности и грантов + совместное чтение и образовательный маршрут детей.',
            horizonEn: 'Mastering applied AI for reporting and grants while guiding children’s values and STEM/humanities education.'
          },
          {
            id: 'body',
            soul: false,
            kickerRu: 'Опора III · Ресурс и забота о близких',
            kickerEn: 'Pillar III · Vitality & Care Support',
            membersRu: 'Я · Родители · Помощники',
            membersEn: 'Me · Aging Parents · Helpers',
            titleRu: 'Бережное здоровье и распределённая забота',
            titleEn: 'Preventive Health & Shared Care Load',
            horizonRu: 'Регулярный чекап и сон + помощь старшим родителям с опорой на проверенных помощников.',
            horizonEn: 'Preventive checkups and restful sleep alongside structured care support for aging parents.'
          },
          {
            id: 'path',
            soul: false,
            kickerRu: 'Опора IV · Самоокупаемость и гранты',
            kickerEn: 'Pillar IV · Earned Income & Grants',
            membersRu: 'Команда проекта · Доноры / CSR · ИИ',
            membersEn: 'Project Team · CSR / Grant Partners · AI',
            titleRu: 'Переход от зависимости от разовых грантов к устойчивому доходу',
            titleEn: 'From Grant Dependency to Sustainable Earned Income',
            horizonRu: '4 опоры социального предприятия: поиск грантов, прозрачная отчётность за 1 час с ИИ, коммуникации и собственная приносящая доход услуга.',
            horizonEn: 'Four pillars: grant radar, 1-hour AI impact reporting, community outreach, and recurring earned-income services.'
          }
        ],
        items: [
          { id: 'n1', pillar: 'self.body', synergyPillars: [], day: 'WED', start: '08:00', end: '09:00', goal: 'body', recurring: true, protected: true, ru: 'Утренняя прогулка без телефона и контроль режима сна', en: 'Device-free morning walk & sleep recovery check', delegate: 'me', done: true },
          { id: 'n2', pillar: 'self.soul', synergyPillars: [], day: 'SUN', start: '09:00', end: '10:00', goal: 'soul', recurring: true, protected: true, ru: 'Личный утренний час тишины и благодарности перед семейным воскресеньем', en: 'Quiet solo morning hour of gratitude before Sunday family time', delegate: 'me', done: false },
          { id: 'n3', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '11:00', end: '14:00', goal: 'soul', recurring: true, protected: true, ru: 'Семейный выходной: храм, обед у родителей и культурная прогулка с детьми', en: 'Shared Sunday: spiritual visit, lunch with parents & museum walk with kids', delegate: 'partner', done: false },
          { id: 'n4', pillar: 'family.parents', synergyPillars: [], day: 'THU', start: '10:00', end: '12:30', goal: 'body', recurring: true, protected: true, ru: 'Помощница у мамы + доставка лекарств и продуктов', en: 'Caregiver visit for Mom + pharmacy & grocery delivery', delegate: 'caregiver', done: false },
          { id: 'n5', pillar: 'work.income', synergyPillars: ['family.council'], day: 'MON', start: '10:00', end: '11:30', goal: 'path', recurring: false, protected: false, ru: 'Черновик грантовой заявки и расчёт платной социальной услуги с ИИ-ассистентом', en: 'Grant proposal draft & earned-income service unit economics with AI assistant', delegate: 'ai', done: false },
          { id: 'n6', pillar: 'work.projects', synergyPillars: [], day: 'THU', start: '11:30', end: '12:30', goal: 'path', recurring: false, protected: false, ru: 'Созвон с партнёром по благотворительной акции (пересекается с окном мамы)', en: 'Partner call on community campaign (overlaps with Mom care check-in)', delegate: 'me', done: false },
          { id: 'n7', pillar: 'work.team', synergyPillars: [], day: 'FRI', start: '15:00', end: '16:00', goal: 'path', recurring: true, protected: false, ru: 'Автосборка квартального отчёта для партнёров/доноров по шаблону ИИ', en: 'AI-assisted donor & CSR impact report compilation (saves 6 hours)', delegate: 'ai', done: true }
        ]
      },

      personal_clean: {
        id: 'personal_clean',
        labelRu: 'Моя семья · Чистый старт',
        labelEn: 'My Family · Clean Start',
        ownerRu: 'Архитектор моей семьи',
        ownerEn: 'My Family Strategy',
        workMode: 'career',
        team: {
          ru: { me: 'Я · Лично', partner: 'Мы / Семья', kids: 'Дети', caregiver: 'Помощники', ai: 'ИИ-помощник' },
          en: { me: 'Me · Solo', partner: 'We / Family', kids: 'Kids', caregiver: 'Helpers', ai: 'AI Co-Pilot' }
        },
        strategyGoals: [
          {
            id: 'soul',
            soul: true,
            kickerRu: 'Опора I · Душа и традиции ★',
            kickerEn: 'Pillar I · Soul & Traditions ★',
            membersRu: 'Я и вся моя семья',
            membersEn: 'Me & My Whole Family',
            titleRu: 'Тёплые семейные традиции и внутренний покой',
            titleEn: 'Warm Family Traditions & Inner Peace',
            horizonRu: 'Защитить минимум один общий семейный ритуал и один час личной тишины каждую неделю.',
            horizonEn: 'Protect at least one shared family ritual and one quiet solo hour every single week.'
          },
          {
            id: 'mind',
            soul: false,
            kickerRu: 'Опора II · Ум и развитие',
            kickerEn: 'Pillar II · Mind & Growth',
            membersRu: 'Я и дети',
            membersEn: 'Me & Children',
            titleRu: 'Непрерывное развитие и образование детей',
            titleEn: 'Lifelong Learning & Children’s Education',
            horizonRu: 'Осваивать новые навыки эпохи ИИ и спокойно поддерживать учёбу и интересы детей.',
            horizonEn: 'Build modern AI skills while calmly guiding children’s curiosity and education.'
          },
          {
            id: 'body',
            soul: false,
            kickerRu: 'Опора III · Тело и забота',
            kickerEn: 'Pillar III · Body & Care',
            membersRu: 'Я · Близкие · Старшие родители',
            membersEn: 'Me · Loved Ones · Parents',
            titleRu: 'Энергия, здоровье и бережная помощь старшим',
            titleEn: 'Vitality, Checkups & Elder Support',
            horizonRu: 'Высыпаться, вовремя проходить чекапы и распределять домашнюю нагрузку без перегруза.',
            horizonEn: 'Prioritize sleep, preventive checkups, and shared household care without exhaustion.'
          },
          {
            id: 'path',
            soul: false,
            kickerRu: 'Опора IV · Путь и достаток',
            kickerEn: 'Pillar IV · Path & Prosperity',
            membersRu: 'Семейный бюджет · Карьера или дело',
            membersEn: 'Family Budget · Career or Venture',
            titleRu: 'Финансовая устойчивость ради целей семьи',
            titleEn: 'Financial Resilience Serving Family Goals',
            horizonRu: 'Растить доход и профессиональную ценность в чётких рабочих границах с опорой на ИИ.',
            horizonEn: 'Grow income and impact within healthy work boundaries powered by AI.'
          }
        ],
        items: [
          { id: 'c1', pillar: 'self.soul', synergyPillars: [], day: 'FRI', start: '18:00', end: '19:00', goal: 'soul', recurring: true, protected: true, ru: 'Мой личный час тишины, прогулки или чтения без телефона', en: 'My protected solo hour of quiet walk or reading (phone-free)', delegate: 'me', done: false },
          { id: 'c2', pillar: 'family.traditions', synergyPillars: ['self.soul'], day: 'SUN', start: '11:00', end: '14:00', goal: 'soul', recurring: true, protected: true, ru: 'Воскресное время всей семьёй: традиция, культура или общий обед', en: 'Protected Sunday family tradition, outing, or shared lunch', delegate: 'partner', done: false },
          { id: 'c3', pillar: 'family.council', synergyPillars: ['work.income'], day: 'TUE', start: '19:30', end: '20:00', goal: 'path', recurring: true, protected: true, ru: 'Короткий семейный совет на неделю: распределение дел и бюджета', en: '30-min weekly family sync: align errands, kids’ rides & budget', delegate: 'partner', done: false },
          { id: 'c4', pillar: 'work.team', synergyPillars: [], day: 'MON', start: '09:30', end: '10:00', goal: 'path', recurring: true, protected: false, ru: 'Разобрать входящие задачи недели через ИИ-помощника Lady Zi', en: 'Triage weekly priorities via Lady Zi AI organizer', delegate: 'ai', done: false }
        ]
      }
    };
  }

  function buildMessageTemplate(scenario, lang, taskText, slotLabel, ownerName) {
    if (lang === 'en') {
      switch (scenario) {
        case 'caregiver':
          return `Hello! Confirming our care schedule via Lady Zi${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nChecklist: wellness & blood pressure check, warm walk/tea, and a quick update message afterward. Thank you so much for your care! 🙏`;
        case 'kids':
          return `Sweetheart, quick check-in from our family plan${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nLet’s discuss your thoughts and main takeaway together tonight! 💛`;
        case 'ai':
          return `AI Agent Task Brief [Owner: ${ownerName}]:\n• Objective: ${taskText}\n• Window: ${slotLabel || 'This week'}\n• Deliverable: Prepare a structured 1-page executive summary with top 3 decisions, risks, and ready-to-send drafts.`;
        case 'boundary':
          return `Thank you for reaching out! That time window${slotLabel ? ' (' + slotLabel + ')' : ''} overlaps with a priority family commitment on my calendar. Could we connect on Monday at 11:00 AM instead? My assistant will prepare a concise 1-page brief ahead of our call.`;
        case 'partner':
        default:
          return `Hi! Coordinating on our unified family canvas${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nLet me know if this window works smoothly for you 🙏`;
      }
    }

    switch (scenario) {
      case 'caregiver':
        return `Здравствуйте! Подтверждаем выход и заботу о старших через план семьи Lady Zi${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nПожалуйста, проверьте самочувствие, приём лекарств и напишите короткую весточку по итогам. Большое спасибо за вашу заботу! 🙏`;
      case 'kids':
        return `Родные, сверяемся по нашему общему семейному маршруту${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nВечером с радостью обсудим ваши мысли и главный вывод! 💛`;
      case 'ai':
        return `ТЗ цифровому ИИ-сотруднику [Контур: ${ownerName}]:\n• Задача: ${taskText}\n• Срок/окно: ${slotLabel || 'На этой неделе'}\n• Формат результата: подготовить чёткую сводку на 1 страницу (3 главных вывода, риски и готовый черновик документа/ответа без воды).`;
      case 'boundary':
        return `Благодарю за приглашение! В этом окне${slotLabel ? ' (' + slotLabel + ')' : ''} система подсветила пересечение с приоритетным семейным временем. Предлагаю спокойно созвониться в понедельник в 11:00 — к разговору ИИ-ассистент заранее подготовит краткую сводку по всем вопросам.`;
      case 'partner':
      default:
        return `Привет! Сверяемся по нашей единой семейной карте${slotLabel ? ' (' + slotLabel + ')' : ''}:\n\n• ${taskText}\n\nПодтверди, пожалуйста, удобно ли тебе это окно 🙏`;
    }
  }

  // Pure ISO/IEC 18004 QR Code Generator (Byte Mode, ECC Level L, Versions 1..4) — 100% offline SVG!
  const QR_CAPACITIES_L = [0, 17, 32, 53, 78];
  const QR_TOTAL_CODEWORDS = [0, 26, 44, 70, 100];
  const QR_EC_CODEWORDS_L = [0, 7, 10, 15, 20];
  const QR_ALIGNMENT = [[], [], [6, 18], [6, 22], [6, 26]];

  function gfMul(x, y) {
    let r = 0;
    for (let i = 7; i >= 0; i -= 1) {
      r = ((r << 1) ^ ((r >>> 7) * 0x11d)) ^ (((y >>> i) & 1) * x);
    }
    return r & 0xff;
  }

  function rsDivisor(degree) {
    const result = new Uint8Array(degree);
    result[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i += 1) {
      for (let j = 0; j < degree; j += 1) {
        result[j] = gfMul(result[j], root);
        if (j + 1 < degree) result[j] ^= result[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return result;
  }

  function rsRemainder(data, degree) {
    const div = rsDivisor(degree);
    const rem = new Uint8Array(degree);
    for (const b of data) {
      const factor = b ^ rem[0];
      rem.copyWithin(0, 1);
      rem[degree - 1] = 0;
      for (let i = 0; i < degree; i += 1) {
        rem[i] ^= gfMul(div[i], factor);
      }
    }
    return rem;
  }

  function generateQrMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver <= 4 && bytes.length > QR_CAPACITIES_L[ver]) ver += 1;
    if (ver > 4) {
      return generateQrMatrix('https://jupiter-wisdom-tales.com');
    }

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
      for (let j = 0; j >= 0 && j < 8; j += 1) val = (val << 1) | bits[i + j];
      dataBytes.push(val);
    }
    let padToggle = 0;
    while (dataBytes.length < dataCap) {
      dataBytes.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle += 1;
    }

    const ecBytes = rsRemainder(dataBytes, QR_EC_CODEWORDS_L[ver]);
    const allCodewords = [...dataBytes, ...ecBytes];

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

    const aligns = QR_ALIGNMENT[ver];
    if (aligns.length > 0) {
      for (const ay of aligns) {
        for (const ax of aligns) {
          if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
          for (let dy = -2; dy <= 2; dy += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              setFunc(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
            }
          }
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
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (!isFunc[y][x] && bitIdx < totalBits) {
            const dark = ((allCodewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
            modules[y][x] = dark !== ((x + y) % 2 === 0);
            bitIdx += 1;
          }
        }
      }
    }

    const fmt = 0x77c4;
    const getFmtBit = (i) => ((fmt >>> i) & 1) !== 0;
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
    I18N,
    buildOpportunities,
    buildProfilePresets,
    buildMessageTemplate,
    generateQrMatrix
  };

  if (typeof window !== 'undefined') {
    window.LADY_ZI_DATA = LADY_ZI_DATA;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LADY_ZI_DATA;
  }
})();
