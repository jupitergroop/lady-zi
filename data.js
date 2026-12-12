(() => {
'use strict';
const PILLAR_KEYS = ["self.body","self.mind","self.soul","self.path","family.council","family.traditions","family.kids","family.parents","work.income","work.team","work.projects","work.impact"];
const DAYS = ["MON","TUE","WED","THU","FRI","SAT","SUN","FLEX"];
const SUBSCRIPTION_PLANS = {"yearly":{"id":"yearly","trialDays":7,"priceRu":"1 290 ₽ / год","perMonthRu":"107 ₽/мес · выгода 28%","priceEn":"$14.90 / year","perMonthEn":"$1.24/mo · save 38%"},"monthly":{"id":"monthly","trialDays":7,"priceRu":"149 ₽ / мес","perMonthRu":"СБП / карта РФ · отмена в 1 тап","priceEn":"$1.99 / month","perMonthEn":"Cancel anytime in 1 tap"}};
const TR = ["Lady Zi","Бережный баланс женщины и семьи","Я · Семья · Дело — в едином живом ритме (автор: Зинаида Юпитер, DBA)","Меню","Настроить под себя","Plus · 7 дней 0 ₽","Plus активен","Профиль:","Шаг","Индекс БРИКС","Паспорт и QR","Брендбук","English","Ночная тема","Дневная тема","Навигация по пространству","Сегодня","Неделя","Три сферы","Стратегия «Мы»","Подсветка связей","Окна БРИКС+","Индекс гармонии","Быстрый доступ","Сегодня","Неделя","Баланс","Plus · 149 ₽","Plus","Утренний настрой · 60 секунд тишины и ясности","Вечерний выдох · отпускаем день без вины","Утро · настрой","Вечер · выдох","Отметь ритм и волну, коснись сферы — сниму лишнее в три спокойные опоры.","Оставь дела на полотне до утра, подыши 30 сек и подари тёплый вопрос.","Твоё состояние:","Мало сил · бережём меня","Ровный ритм","На подъёме · творю","Волна цикла:","Волна биоритма:","Без цикла · биоритм","Включить фазы цикла","Разгрузить накладку бережно","Экстренный выдох · 30 сек","Остановить дыхание","Пульс замедлился. +1 бережный день в твоей копилке.","Отпустить день до утра (+1 в копилку)","День бережно отпущен до утра","День закрыт без чувства вины. +1 бережный день в копилке.","день завершён — сними с плеч всё лишнее. Дела ждут утра, сейчас время тепла и сна.","Или выбери готовую мысль в одно касание:","Написать текстом вместо голоса","Выговорись или напиши за 60 секунд:","Напиши всё, что тревожит: усталость, дети, ужин, чаты…","Выговориться · 60 сек","Слушаю бережно… говори","Коснись сферы и расскажи, что тревожит","Разгрузить голову и собрать день","Бережная защита ресурса","Спокойный устойчивый ритм","Созидание без выгорания","Тёплая весточка мужу","Тёплая весточка подруге","Настроить под себя","Тёплый вопрос вечера · близость за 1 минуту","Другой вопрос","Мужу · без быта","Ребёнку · по душам","Подруге · по душам","Родным · с теплом","Отправить мужу","Отправить ребёнку","Отправить подруге","Отправить родным","Открытка ритма (.png)","Тёплые карточки близким и подруге в одно касание","Стратегия семьи «Мы» (1–3–5 лет) и радар связей","4 опоры семьи, светофор 12 сфер и разбор переписок из чатов","Трек женщины-лидера БРИКС+: Индекс гармонии и окна возможностей","Диагностика ИИ-зрелости, аудит недели и международные конкурсы","Настроим пространство бережно под тебя","Короткая настройка — чтобы я помнила твою семью и берегла твои силы.","1. Как к тебе обращаться по-тёплому? *","Например: Анна","2. Кто в твоей главной команде жизни?","Муж / партнёр","Дети","Старшие родители","Фазы женского цикла (сними в любом возрасте — для биоритма без цикла)","3. Твой ритм занятости сейчас:","4. Что сейчас сильнее всего забирает силы?","5. Что возвращает тебе силы за 15 минут?","Собрать моё пространство","Lady Zi Plus — твоя хранительница баланса","Снимает тревогу за 60 секунд и бережёт до 8 часов в неделю.","Тариф (первые 7 дней — 0 ₽, отмена в 1 касание):","Выбор 82% женщин","Годовой баланс семьи","Месячная подписка","Почему выбирают Lady Zi вместо обычных чатов:","Включить 7 дней бесплатно (0 ₽ сегодня)","Пробный доступ 7 дней активен — тариф","Оплата СБП и картами РФ (152-ФЗ). Напомним за 2 дня.","Радар связей и внимания к сферам жизни","Коснись сигнала или роли — подсветится связанная цепочка.","Накладки в графике","Часы согласованы","Показать столкнувшиеся слоты","Пересечений нет","Сферы без внимания","Показать забытые опоры недели","Точки синергии","Где один шаг питает Семью и Я","Пульс трёх сфер и ИИ","Опоры «Мы»:","Кто ведёт:","Сбросить подсветку","Забронировать час для себя","Накладка","Синергия:","Развести часы","Разбор переписок из школьных и рабочих чатов","Вставь сообщения — разложу дела по сферам и часам","Сообщения из чатов или список дел:","Например: Олимпиада суббота 11:00 (муж); маме помощница четверг 15:00…","Голосом","Слушаю…","Разложить по неделе","Ключ Gemini (опц.)","Ключ Gemini API (локально; без ключа работает офлайн):","Пусто — автономный режим","Настройка сохранена.","Поиск по делам и ритуалам:","Найти шаг, традицию или проект…","Все","В фокусе","Готово","Ритуалы","Стратегия семьи «Мы» на 1–3–5 лет","Семья — главная команда жизни. Коснись опоры для шагов.","4 опоры семьи","Изменить","Связи","Твоя неделя на ладони (Пн — Вс)","Ресурс, тепло семьи и дела в едином ритме.","Неделя","Список","Пример накладки","Новая неделя","В Календарь (.ics)","Печать А4","Бережно развести накладки (защитить семью)","Файл lady-zi-week.ics готов для календаря телефона.","Защищено","Ритуал","Свободный воздух","Три сферы твоей жизни рядом","Ресурс, семья и реализация — без чувства вины.","1. Я · Личное","Тело · Ум · Тишина · Авторский путь","2. Мы · Семья","Муж · Традиции · Дети · Родители","Семейные ритуалы в одно касание:","3. Своё дело","3. Карьера и работа","3. Дом, учёба и путь","Доход семьи · Команда и ИИ · Ключевые проекты","Уют и бюджет · Помощь ИИ · Учёба и мечты","Бизнес","Карьера","Дом и путь","Международные окна, конкурсы стартапов и гранты (2026–2027)","Возможности для женских проектов — добавляй в неделю одним касанием.","В план недели","Советник баланса и Индекс женщины-лидера БРИКС+","Аудит недели и профиль гармонии по 5 осям.","На что обратить внимание на этой неделе","Индекс гармонии","Освобождено часов","В архиве побед","Индекс гармонии и ИИ-зрелости женщины (5 осей)","5 вопросов — диаграмма баланса и шаг роста.","Поделиться карточкой Индекса","Добавить шаг роста","Lady Zi · Бережная ИИ-помощница женщины и семьи · Автор системы: Зинаида Юпитер, DBA","Новый шаг или ритуал","Изменить шаг","Что важно сделать или сберечь *","Детали или заметка (необязательно)","Мысли к разговору, адрес или детали…","Сфера жизни","Питает сразу несколько сфер (синергия)","День","Начало","Конец","Опора стратегии «Мы»","Еженедельный ритуал (переходит на новую неделю)","Неприкосновенное время семьи или тишины","Кто ведёт","Отмена","Сохранить","Опора стратегии семьи (1–3–5 лет)","Название опоры *","Кто в связке «Мы» *","Общий вектор на 1–3–5 лет *","Сохранить","Твой профиль и команда семьи","Выбери близкий сценарий или настрой свой:","Твоё имя","Муж / партнёр","Дети","Помощники по дому и старшим","Сохранить профиль","Тёплая карточка близким и делегирование","Кому отправляем:","Текст сообщения (можно дополнить от себя):","Открытка сторис (.png)","Журнальная открытка Lady Zi (1080×1350 PNG) готова.","Бережный баланс женщины и семьи · jupiter-wisdom-tales.com","Отправить в 1 касание","Скопировать","Скопировано","Lady Zi — Паспорт системы, QR и резервная копия","«Формирование навыков помогает человеку уверенно идти по пути, а стратегия отвечает на главный вопрос: куда именно идти».","Матрица связей Стратегии семьи и 3 контуров Lady Zi","Контур","Открыть на смартфоне по QR-коду","Наведи камеру — откроется Lady Zi.","Календарь, печать А4 и резервная копия","Скачать копию (.json)","Восстановить из копии (.json)","Данные успешно восстановлены.","Не удалось прочитать файл JSON.","Восстановить демонстрационный пример","Закрыть","+ Шаг","Изменить","Отправить карточку","Убрать","Голос недоступен в этом браузере — выбери мысль или напиши ниже.","Палитра: Пион","Палитра: Шалфей","Палитра: Лаванда","Подъём","Расцвет","Чуткость","Дни тишины","Волна подъёма: лёгкость для замыслов и учёбы.","Волна расцвета: тепло для встреч и общения.","Фаза чуткости: бережём себя от вечерних авралов.","Дни тишины: бережность к телу и сну.","Биоритм подъёма: ясная голова для идей и дома.","Биоритм расцвета: ровная энергия для встреч.","Режим бережности: тихий вечер без чужой суеты.","Глубокий отдых: приоритет сну и тишине.","15 минут тишины с тёплым чаем без телефона","15 минут неспешной прогулки на воздухе","тёплая ванна и сон на 40 минут раньше","15 минут с любимой книгой или молитвой","Для себя · Я","Тепло близких · Мы","В деле · с ИИ","Дом и путь · с ИИ","Накладки по времени","Забытые сферы","Синергии контуров","Душа и традиции","Ум и образование","Тело и забота","Путь и доход","Я лично","Муж и совет семьи","Дети","Родители и помощница","ИИ-помощник","Ждёт внимания","Накладка часов","Гибко без часа","Много на тебе","В ритме","Я","Мы","Дело","Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье","Гибко на неделе","Пн","Вт","Ср","Чт","Пт","Сб","Вс","Гибко","Душа и традиции","Ум и образование","Тело и забота","Путь и достаток","Мужу: опора и тихий вечер","Мужу: сверка планов семьи","Подруге: тепло по душам","Ребёнку: любовь без контроля","Родным: весточка заботы","Помощнице / сиделке","ИИ-помощнику","Бережный перенос созвона","Подруге: 7 дней Lady Zi","Я сама","С мужем","Дети","Помощница","ИИ-помощник","Всё в голове, устала","Устала держать всё в голове одна: ужин, школа детей и рабочие чаты — нужен тихий вечер","Тревожно за детей","В школьном чате суета про уроки и субботу 18:30; хочу поддержать детей тепло","Работа и дом столкнулись","В четверг в 15:30 рабочий звонок поверх семейного дела; развести график и попросить мужа с ужином","Пример 1 · Чаты и накладка","В школьном чате 48 сообщений про субботнюю олимпиаду в 18:30 (отвезёт муж); маме подтвердить сиделку на четверг 10:00; проверить сводку ИИ-отдела продаж; в воскресенье 10:00 всей семьёй в храм и на выставку","Пример 2 · Семья и Грант","Среда 11:00 английский и книги; вторник 19:00 с мужем совет по бюджету; ИИ-агенту черновик гранта; вечером с детьми притча из Сказок Мудрости Юпитера","BRICS · Стартап","Заявка стартапа Lady Zi на конкурс БРИКС; забота о родителях на поездку; час тишины в пятницу; субботний семейный ужин в 18:00","выдохни бережно — ты не обязана тащить всё одна. Сбереги сон и тепло: быт делим с близкими, рутину отдаём ИИ.","25 минут тишины с тёплым чаем и сон пораньше.","Попросить мужа подхватить ужин и побыть в тишине вдвоём.","Одно главное решение дня, сводки поручить ИИ.","ты в устойчивом ритме. Фокус на трёх опорах дня — остальное на полотне.","Час восстановления — прогулка, книга или тишина.","Тёплый вечерний разговор с близкими без быта.","Ключевой шаг недели и защита вечера.","светлая энергия. Направь волну в главный проект, сохранив уют вечера.","Записать свежую идею на волне вдохновения.","Поделиться радостью дня и наметить выходной.","Смелый шаг в проекте, подготовка — на ИИ.","За какой момент недели ты похвалил себя — и как теплее согреть тебя вечером?","Если бы в выходные у нас было два тихих часа вдвоём — чего бы хотелось?","О чём ты мечтаешь на этот год, где я буду твоим тёплым тылом?","Что сегодня вызвало у тебя самую искреннюю улыбку?","Если бы у тебя была суперсила помочь герою сказки — кого бы выбрал?","Какой свой шаг на этой неделе ты считаешь смелым? Горжусь тобой.","Дорогая, как ты на самом деле — выберем час для чая или звонка по душам?","За какой шаг ты можешь тепло обнять себя сегодня? Ценю нашу дружбу.","Если нужна опора или просто выговориться — я рядом.","Родные мои, как самочувствие сегодня — чем порадовать вас на неделе?","Устроим спокойный звонок или чаепитие без спешки в выходной?","Берегите себя и отдыхайте — очень вас люблю.","Мужу · без упрёков","«Мне нужна опора и тихий вечер»","Подхватить ужин и 20 минут тишины вдвоём","Подруге · по душам","«Обнимаю — давай на чай или звонок»","Выпить чаю или поговорить по душам","Ребёнку · любовь","«Тёплое слово без разговоров об уроках»","Я рядом и верю в тебя — обнимемся вечером","Подруге · подарок","«Дарю 7 дней помощницы Lady Zi»","60-сек разгрузка головы и баланс в Lady Zi","Мужу · выходные","«Сверим общую радость за чаем»","10 минут за чаем: план радости на выходные","Родным · забота","«Тёплая весточка родителям и близким»","Узнать про самочувствие и созвониться","Границы · без вины","«Бережно перенести звонок ради отдыха»","Защита личного вечера от лишних созвонов","Своё дело, проект или самозанятость","Работа по найму, смены или госслужба","Дом, декрет, учёба или отдых на пенсии","Сто дел в голове — устала тянуть сама","На себя и сон совсем нет времени","Дела и дом сталкиваются, чувство вины","Хочется тёплой опоры близких без споров","Тишина и тёплый чай без телефона","Неспешная прогулка на воздухе","Тёплая ванна и ранний сон","Любимая книга или молитва в тишине","Я · Душа и тишина","Я · Авторский путь","Мы · Совет и бюджет","Мы · Дети","Дело · Доход","Дело · Проекты","Помнит семью, волну цикла и твой якорь отдыха","60-сек разгрузка голосом и 30-сек дыхание сферы","Тёплые вопросы и карточки близким без споров","Живая карта недели с защитой от накладок","Автор системы — Зинаида Юпитер, DBA: основатель ООО «Юпитер Групп» и агентства «ИнКадр», автор концепции «Семья — главная команда жизни», Победитель «Лидеры России».","Фундамент: собственная внедрённая ИИ-платформа управления и обучения (программа внедрения ИИ для управленческой команды с активами более триллиона рублей под управлением, −40% рутины); экс-советник Российского Красного Креста: с нуля выстроила систему приносящей доход деятельности в 51 регионе.","Контакты: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com","Стратегия «Мы»","Душа и традиции","Маршруты поколений","Здоровье и забота","Капитал и вклад","1. Я · Личное","Тело и сон","Ум и книги","Тишина","Призвание","2. Мы · Семья","Совет семьи","Традиции дома","Дети и вузы","Родители","3. Дело","Доход семьи","Команда и ИИ","Проекты","Вклад и БРИКС","+ Совет с мужем","Тёплый совет семьи за чаем: планы и бюджет","+ Сказка с детьми","Чтение и обсуждение мудрой притчи с детьми","+ Забота о родителях","Помощница у старших родителей и звонок","1.1 · Тело","Сон, здоровье и энергия","Восстановление, чекапы, движение и сон.","1.2 · Ум","Книги и развитие","Чтение, языки и спокойное обучение.","1.3 · Тишина","Молитва и уединение","Внутренняя тишина наедине с собой.","1.4 · Призвание","Авторский голос","Книги, смыслы и личная миссия.","2.1 · Совет семьи","Близкие и общие решения","Тёплый диалог, бюджет и заботы.","2.2 · Душа дома","Традиции и культура","Воскресный храм, выставки, ужины.","2.3 · Дети","Маршрут детей","«Сказки Мудрости Юпитера» и треки «ИнКадр».","2.4 · Родители","Старшие родители","Тёплое внимание и проверенная сиделка.","3.1 · Достаток","Прибыль и капитал семьи","Доход ради целей семьи.","Доход и подушка","Рост дохода в границах.","Уют и бюджет семьи","Спокойное планирование дома и резерва.","3.2 · Команда и ИИ","Делегирование и ИИ","ИИ снимает 40% сводок.","Помощь ИИ в работе","Сводки и письма за минуты.","Помощники и ИИ дома","Меню, списки, быт и конспекты с ИИ.","3.3 · Проекты","Ключевые запуски","Продукты с защитой вечеров.","Главные задачи","Проекты в согласии с домом.","Учёба, хобби и мечты","Курсы, творчество, сад или здоровье.","3.4 · Созидание","Вклад и мосты БРИКС","Международные проекты.","Экспертный голос","Выступления и наставничество.","Тепло миру и близким","Добрые дела, община и мудрость семьи.","Помощь ИИ","Картина «Мы»","Тишина и традиции","Дети и старшие","Достаток","1. Насколько ИИ разгружает рутину?","Делаю сама","Иногда черновики","Регулярные сводки","Снимает до 40% суеты","2. Личное, семья и дело на одной картине?","Тушу пожары","Разные списки","Графики разделены","Единое полотно недели","3. Защищено ли время на тишину и традиции?","Нет сил на себя","Только без аврала","Раз в 2–3 недели","Ритуалы неприкосновенны","4. Как распределены заботы о доме и близких?","Всё на мне одной","Помощь разовая","Делим тепло с мужем","Командная опора семьи","5. Доход питает цели семьи без истощения?","Ценой моего сна","Без резерва","Вклад в планы семьи","Устойчиво растит семью","Уровень 1 · Бережный выдох","Начни с 60-сек разгрузки и тёплой карточки.","Отдать разбор рутины ИИ","Уровень 2 · Тёплая система","Забронируй час личной тишины на неделе.","15 минут за чаем по планам недели","Уровень 3 · Архитектор гармонии","Семья, ресурс и дело звучат в унисон.","Поделиться опытом в БРИКС+"];
const TE = ["Lady Zi","Gentle Balance for Woman & Family","Me · Family · Work — in one calm living rhythm (Dr. Zinaida Jupiter, DBA)","Menu","Personalize","Plus · 7 Days $0","Plus Active","Profile:","Step","BRICS Index","Passport & QR","Brandbook","Русский","Night mode","Day mode","Sanctuary navigation","Today","Week","Three Spheres","\"We\" Strategy","Connections","BRICS+ Windows","Harmony Index","Quick navigation","Today","Week","Balance","Plus · $1.99","Plus","Morning Focus · 60 Seconds of Calm & Clarity","Evening Exhale · Release Today Without Guilt","Morning · focus","Evening · exhale","Tap your rhythm and wave, touch the sphere — I will shape three calm anchors.","Leave tasks until morning, breathe 30s, and share a warm spark.","Your rhythm:","Low energy · gentle care","Steady rhythm","High spark · creating","Cycle wave:","Biorhythm wave:","No cycle · biorhythm","Track cycle phases","Gently Clear Clash","30-sec Calm Exhale","Stop breathing","Heart rate softened. +1 gentle day added to your bank.","Release Today Until Morning (+1 gentle day)","Today Gently Released Until Morning","Day closed without guilt. +1 gentle day saved.","today is complete — set down anything unfinished. Tonight is for warmth and sleep.","Or tap a thought in one touch:","Type text instead of voice","Speak or write in 60 seconds:","Write what weighs on you: fatigue, kids, dinner, chats…","Speak freely · 60 sec","Listening warmly… speak","Touch the sphere and let it out","Clear Overload & Shape Today","Gentle Self-Protection","Calm Balanced Rhythm","Creative Flow Without Burnout","Warm Note to Husband","Warm Note to Best Friend","Personalize","Warm Question of the Evening · 1-Minute Closeness","Another spark","For Husband · Warmth","For Child · Heart-to-Heart","For Best Friend · Soulful","For Loved Ones · Care","Send to Husband","Send to Child","Send to Friend","Send to Family","Rhythm Story (.png)","Warm Cards to Family & Best Friend in One Touch","Family Strategy \"We\" (1–3–5 Years) & Connection Radar","4 family pillars, 12-sphere balance lights, and chat triage","BRICS+ Woman Leader Track: Harmony Index & Windows","5-axis AI maturity radar, weekly advisor, and startup windows","Tailor Your Sanctuary in 60 Seconds","Quick setup — so I remember your family and protect your energy.","1. What should I call you? *","E.g., Anna","2. Who is in your main team of life?","Husband / Partner","Children","Aging Parents","Track cycle phases (uncheck at any age for natural biorhythm)","3. Your current focus mode:","4. What drains your energy most right now?","5. What restores you best in 15 quiet minutes?","Create My Sanctuary","Lady Zi Plus — Your Balance Guardian","Relieves overload in 60s and reclaims up to 8 hrs/week.","Plan (first 7 days $0, cancel in 1 tap):","Chosen by 82% of women","Annual Family Balance Pass","Monthly Pass","Why women choose Lady Zi over generic chats:","Start 7-Day Free Trial ($0 today)","7-Day Free Trial Active — Plan","Secure checkout across BRICS+. Reminder 2 days prior.","Connection & Sphere Attention Radar","Touch any signal or role to light its connected chain.","Schedule Clashes","Hours aligned","Highlight colliding slots","No overlaps","Unattended Spheres","Highlight neglected pillars","Synergy Points","One step nourishes Family & Self","Three-Sphere Pulse","\"We\" Pillars:","Led by:","Clear highlight","Book quiet hour","Clash","Synergy:","Align hours","School & Work Chat Stream Triage","Paste messages — I will sort steps and check hours","Chat messages or to-do stream:","E.g.: Olympiad Saturday 11:00 (husband); caregiver Thursday 15:00…","Voice","Listening…","Place on Week","Gemini Key (Opt.)","Gemini API Key (local; works offline without key):","Blank for offline mode","Preference saved.","Search steps & rituals:","Find a ritual, task, or project…","All","Focused","Done","Rituals","Family Strategy \"We\" (1–3–5 Years)","Family is the main team of life. Touch a pillar.","4 family pillars","Edit","Links","Your Week at a Glance (Mon — Sun)","Personal energy, family warmth, and work together.","Week","List","Sample clash","Fresh week","Calendar (.ics)","Print A4","Gently Resolve Clashes (Protect Family)","File lady-zi-week.ics ready for your calendar.","Protected","Ritual","Breathing space","Three Spheres of Your Life Together","Energy, family, and work — without guilt.","1. Me · Personal","Body · Mind · Quiet · Personal Voice","2. We · Family","Husband · Traditions · Kids · Parents","One-touch family rituals:","3. My Venture","3. Career & Work","3. Home, Study & Path","Family Prosperity · Team & AI · Key Projects","Home Harmony · AI Help · Study & Dreams","Business","Career","Home & Path","International Windows, Startup Contests & Grants (2026–2027)","Opportunities for women-led initiatives — add to your week in one touch.","Add to week","Balance Advisor & BRICS+ Woman Leader Index","Weekly reflection and 5-axis harmony profile.","Gentle notes for your week","Harmony score","Hours reclaimed","Archived wins","Women’s Harmony & AI Fluency Index (5 Axes)","5 questions to draw your balance radar.","Share Index Card","Add Growth Step","Lady Zi · Gentle AI Balance for Woman & Family · Created by Dr. Zinaida Jupiter, DBA","New Step or Ritual","Edit Step","What matters to do or protect *","Gentle notes (optional)","Talking points, venue, or helper notes…","Life Sphere","Nourishes sister spheres too (synergy)","Day","Start","End","Family \"We\" Pillar","Weekly ritual (refreshes on Fresh Week)","Protected family or solo quiet time","Led by","Cancel","Save","Family Strategy Pillar (1–3–5 Years)","Pillar Title *","Connected in \"We\" *","1–3–5 Year Horizon *","Save","Your Profile & Family Team","Choose a preset or tailor your own:","Your Name","Husband / Partner","Children","Home & Elder Helpers","Save Profile","Warm Family Card & Delegation","Send with warmth to:","Message text (feel free to personalize):","Story Card (.png)","Editorial Lady Zi Story Card (1080×1350 PNG) ready.","Gentle Balance for Woman & Family · jupiter-wisdom-tales.com","Share in 1 Touch","Copy","Copied","Lady Zi — Passport, Mobile QR & Backup","“Building skills helps a person walk the path with confidence, while strategy answers the main question: where to go.”","Matrix linking Family Strategy and 3 Contours in Lady Zi","Sphere","Open on Phone via QR","Point camera to open Lady Zi.","Calendar, A4 Print & JSON Backup","Download Backup (.json)","Restore Backup (.json)","Backup restored.","Could not read JSON file.","Restore Showcase Example","Close","+ Step","Edit","Send card","Remove","Voice unavailable here — tap a thought or type below.","Palette: Peony","Palette: Sage","Palette: Lavender","Rising","Radiant","Sensitive","Quiet rest","Rising wave: light clarity for ideas and learning.","Radiant peak: warm energy for talks and connection.","Sensitive phase: protect your evening calm.","Quiet rest: gentleness for sleep and load.","Rising biorhythm: clear energy for ideas and home.","Radiant biorhythm: steady warmth for life.","Gentle biorhythm: shield your evening from noise.","Deep rest: prioritize sleep and quiet.","15 quiet phone-free minutes with warm tea","15 unhurried minutes walking in fresh air","a warm bath and sleep 40 minutes earlier","15 quiet minutes with a favorite book or prayer","For Myself · Me","Warmth · We","At Work · with AI","Home & Path · AI","Schedule clashes","Unattended spheres","Cross-sphere synergies","Soul & traditions","Mind & growth","Body & care","Path & income","Me personally","Husband & Council","Children","Parents & Helper","AI Co-Pilot","Needs care","Time clash","Flex unbooked","Heavy solo load","In rhythm","Me","We","Work","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday","Flexible this week","Mon","Tue","Wed","Thu","Fri","Sat","Sun","Flex","Soul & traditions","Mind & growth","Body & care","Path & prosperity","Husband: quiet evening help","Husband: warm week sync","Best Friend: soulful note","Child: proud loving note","Family: loving check-in","Caregiver","AI Co-Pilot","Polite call reschedule","Friend: gift 7 days Lady Zi","Me","With husband","Kids","Helper","AI co-pilot","Carrying it all solo","Exhausted holding dinner, kids schedules, and work chats solo — need a calm evening","Worried about kids","School chat buzzing about Saturday 18:30; want warm connection with kids","Work and home colliding","Thursday 15:30 work call hit family care; resolve clash and ask husband for dinner help","Demo 1 · Chats & Clash","48 messages in school chat about Saturday Math Olympiad at 18:30 (husband drives); confirm vetted caregiver for Mom Thursday 10:00; review 1-page AI sales brief; Sunday 10:00 spiritual service & exhibition with family","Demo 2 · Family & Grant","Wednesday 11:00 English & reading; Tuesday 19:00 budget council with husband; AI agent grant draft; read Tales of Jupiter Wisdom with kids tonight","BRICS · Startup","Lady Zi startup application for BRICS Contest; parents care for travel; quiet hour Friday; Saturday 18:00 family dinner","take a slow breath — you need not carry everything solo. Protect sleep: share dinner care and hand routine to AI.","25 phone-free minutes with warm tea and early sleep.","Ask your husband warmly for dinner help and quiet closeness.","One essential decision today; delegate drafts to AI.","you are in a grounded rhythm. Focus on three anchors — the rest waits on your canvas.","Solo restoration hour — walk, reading, or quiet.","Warm, logistics-free talk with loved ones tonight.","Advance your key step and clear clashes in 1 tap.","bright creative energy. Channel it into your key project while protecting evening calm.","Capture a fresh creative idea while inspired.","Share today’s joy and plan a weekend ritual.","Make a bold move while AI handles admin.","What moment this week made you quietly proud — and how can I bring warmth tonight?","If we had two phone-free hours just for us this weekend, what would feel best?","What quiet dream this year is on your heart where I can be your ally?","What gave you your brightest smile or surprise today?","If you had a superpower to help a folk-tale hero, who would you pick?","Which step this week felt brave to you? I am so proud of you.","Dear friend, how is your heart this week — shall we share tea or a call?","Which win recently deserves a warm hug for yourself? Grateful for you.","Whenever you need a listening ear without judgment — I am here.","Thinking of you warmly — how are you feeling and how can I brighten your week?","Let’s share an unhurried call or tea together this weekend.","Please rest gently and take care — sending love.","Husband · warmth","“Low battery — need warmth & dinner help”","Help cover dinner and share 20 quiet minutes","Best Friend · soulful","“Warm hug — let’s catch up over tea”","Share an unhurried tea or soulful call","Child · love","“Proud note without homework nagging”","I believe in you — let’s hug and talk tonight","Friend · free gift","“Gift 7 free days of Lady Zi”","60-sec load relief & balance in Lady Zi","Husband · weekend","“10-min tea check-in on weekend joy”","10-min tea sync: pick a weekend ritual","Loved Ones · care","“Warm check-in to parents & family”","Check on wellness and plan a weekend call","Boundaries · calm","“Politely move a call for evening rest”","Protect evening rest from extra calls","My own business, startup, or practice","Employed job, shifts, or public service","Homemaker, maternity, student, or retired","100 details in my head — tired of solo load","Zero quiet time or sleep left for me","Commitments collide, leaving evening guilt","Wanting warm support without friction","Quiet & warm tea, phone-free","Unhurried fresh-air walk","Warm bath & early sleep","Favorite book or quiet prayer","Me · Quiet & Soul","Me · Personal Voice","We · Council & Budget","We · Kids","Work · Prosperity","Work · Projects","Remembers family, cycle wave & 15-min reset anchor","60-sec voice relief & 30-sec guided sphere exhale","Warm evening sparks & family cards without friction","Living weekly map highlighting clashes & self-care","Created by Dr. Zinaida Jupiter, DBA — Founder of Jupiter Group LLC & InKadr Agency; author of \"Family as the Main Team of Life\"; Winner of \"Leaders of Russia\".","Track Record: Proprietary AI Management & Training Platform for an executive team managing over 1 trillion RUB in assets (−40% routine); Former Advisor to the Russian Red Cross — built a self-sustaining revenue system from scratch across 51 regions.","Contacts: WhatsApp +7 926 908-54-44 · +7 925 333-73-73 · iupiter@internet.ru · jupiter-wisdom-tales.com","\"We\" Strategy","Soul & Traditions","Generational Growth","Vitality & Care","Capital & Impact","1. Me · Personal","Body & Sleep","Mind & Books","Quiet","Calling","2. We · Family","Council","Traditions","Kids & Tracks","Parents","3. Work","Family Income","Team & AI","Projects","Impact & BRICS","+ Tea with husband","Warm family tea sync: weekly plans and budget","+ Story with kids","Read & discuss a folk parable on wisdom with kids","+ Parents care","Vetted caregiver visit for parents & warm call","1.1 · Body","Sleep, Health & Energy","Recovery, checkups, movement, and sleep.","1.2 · Mind","Books & Growth","Reading, languages, and calm learning.","1.3 · Quiet","Prayer & Solitude","Inner quiet and spiritual grounding.","1.4 · Calling","Personal Voice","Books, meaning, and creative mission.","2.1 · Family Council","Loved Ones & Plans","Warm dialogue, budget, and care.","2.2 · Home Soul","Traditions & Culture","Sunday service, exhibitions, dinners.","2.3 · Children","Children’s Route","Tales of Jupiter Wisdom & InKadr tracks.","2.4 · Parents","Aging Parents","Warm attention and vetted caregivers.","3.1 · Prosperity","Profit & Family Capital","Cashflow serving family dreams.","Income & Reserve","Income growth with boundaries.","Home & Budget","Calm household planning & savings.","3.2 · Team & AI","Delegation & AI","AI absorbs 40% of routine briefs.","AI Support at Work","Concise briefs and drafts in minutes.","Helpers & AI at Home","Meal plans, study notes & home lists.","3.3 · Projects","Key Launches","Flagship products protecting evenings.","Key Initiatives","Projects aligned with home life.","Study, Hobbies & Dreams","Courses, creative path, or wellness.","3.4 · Impact","Impact & BRICS Bridges","International bridges & sustainability.","Public Voice","Speaking and mentoring.","Warmth & Community","Kindness, community, and family wisdom.","AI Relief","Unified \"We\"","Quiet & Roots","Family Care","Prosperity","1. How much routine does AI lift?","Do it myself","Occasional drafts","Regular summaries","Absorbs up to 40%","2. Self, family, and work in one picture?","Firefighting","Scattered lists","Separate calendars","One calm weekly canvas","3. Is quiet and family ritual protected?","No energy left","Only when calm","Every 2–3 weeks","Non-negotiable weekly","4. How is home and family care shared?","All on me alone","Ad-hoc help","Shared with spouse","True family teamwork","5. Does work nourish family sustainably?","Costs my sleep","No calm reserve","Supports family plans","Grows family wellbeing","Level 1 · Gentle Exhale","Begin with 60-sec voice relief and a warm card.","Delegate routine summaries to AI","Level 2 · Warm System","Book one protected solo quiet hour.","15-min tea check-in on weekly plans","Level 3 · Harmony Architect","Family, energy, and work move in unison.","Share leadership story across BRICS+"];
const I18N = {
ru: {
gentleDaysLabel: (n) => `Бережных дней: ${n}`,
ritualGreeting: (fn) => `${fn}, как ты чувствуешь себя сегодня?`,
ritualEveningGreeting: (fn) => `${fn}, выдохни — день позади, ты сделала достаточно`,
breathInhalePrompt: (sec, step) => `Вдох носом… ${sec} с (${step}/3)`,
breathExhalePrompt: (sec, step) => `Плавный длинный выдох… ${sec} с (${step}/3)`,
gentleDayAddedBanner: (n) => `Копилка заботы пополнилась: бережных дней — ${n}.`,
memoryLine: (team, rest) => `Бережно помню о тебе: ${team} · якорь восстановления — ${rest}.`,
onbDoneBanner: (name) => `Пространство бережно настроено под тебя, ${name}.`,
paywallActiveStatus: (p) => `Пробный доступ Lady Zi Plus активен (7 дней 0 ₽, далее ${p}).`,
sigConflictsActive: (n) => `${n} пересеч. по часам`,
sigBlindspotsStat: (r, y, g) => `${r} ждёт · ${y} гибко · ${g} в ритме`,
sigSynergyStat: (n) => `${n} общих шагов силы`,
sigBalanceStat: (s, f, w) => `Я ${s}% · Мы ${f}% · Дело ${w}%`,
sigBalanceHint: (h) => `Сэкономлено с ИИ и близкими: +${h.toFixed(1)} ч/нед`,
activeLensBanner: (lbl, cnt) => `Подсвечено «${lbl}»: связанных карточек — ${cnt}`,
linkedStepsCount: (d, tot) => `Шагов: ${d} из ${tot}`,
conflictAlertMsg: (d, iv, titles) => `${d}, ${iv}: ${titles.join(' · ')}`,
resolvedBanner: (to) => `График разведён: слот перенесён на «${to}», сводку взял ИИ (+0.8 ч).`,
rolloverBanner: (a, r) => `Новая неделя: в архиве побед — ${a}, ритуалов сохранено — ${r}.`,
parsedBanner: (n, c, h) => `Добавлено: ${n} · ${c > 0 ? `накладок: ${c}` : 'часы свободны'} · +${h.toFixed(1)} ч освобождено.`,
advisorTips: {
conflict: { badge: "Накладка", text: "Семья и работа пересеклись — разведи часы одним касанием.", actionLabel: "Развести" },
blindspot: { badge: "Ждёт тепла", text: (p) => `Пусто в опоре «${p}». Подари себе 45 защищённых минут.`, actionLabel: "Забронировать" },
overloadedMeWork: { badge: "Рутина на тебе", text: "Передай черновик или сводку ИИ.", actionLabel: "Передать ИИ" },
synergyHighlight: { badge: "Синергия", text: (n) => `${n} шагов питают сразу и семью, и тебя.`, actionLabel: "Связи" },
strongHarmony: { badge: "В гармонии", text: "Часы согласованы, ресурс и семья защищены.", actionLabel: "В Календарь" }
}
},
en: {
gentleDaysLabel: (n) => `Gentle days: ${n}`,
ritualGreeting: (fn) => `${fn}, how are you feeling today?`,
ritualEveningGreeting: (fn) => `${fn}, exhale gently — today is done, you did enough`,
breathInhalePrompt: (sec, step) => `Inhale gently… ${sec}s (${step}/3)`,
breathExhalePrompt: (sec, step) => `Slow long exhale… ${sec}s (${step}/3)`,
gentleDayAddedBanner: (n) => `Self-care bank updated: ${n} gentle days.`,
memoryLine: (team, rest) => `Remembered warmly: ${team} · 15-min reset — ${rest}.`,
onbDoneBanner: (name) => `Your sanctuary is tailored for you, ${name}.`,
paywallActiveStatus: (p) => `Lady Zi Plus Active (7 days free, then ${p}).`,
sigConflictsActive: (n) => `${n} time ${n === 1 ? 'clash' : 'clashes'}`,
sigBlindspotsStat: (r, y, g) => `${r} waiting · ${y} flex · ${g} steady`,
sigSynergyStat: (n) => `${n} shared power steps`,
sigBalanceStat: (s, f, w) => `Me ${s}% · We ${f}% · Work ${w}%`,
sigBalanceHint: (h) => `Reclaimed with AI & family: +${h.toFixed(1)} hrs/wk`,
activeLensBanner: (lbl, cnt) => `Illuminated "${lbl}": ${cnt} connected card(s)`,
linkedStepsCount: (d, tot) => `Steps: ${d} of ${tot}`,
conflictAlertMsg: (d, iv, titles) => `${d}, ${iv}: ${titles.join(' · ')}`,
resolvedBanner: (to) => `Schedule aligned: slot moved to "${to}", AI prepping brief (+0.8 hrs).`,
rolloverBanner: (a, r) => `Fresh week: ${a} wins archived, ${r} rituals kept.`,
parsedBanner: (n, c, h) => `Placed: ${n} · ${c > 0 ? `clashes: ${c}` : 'hours clear'} · +${h.toFixed(1)} hrs reclaimed.`,
advisorTips: {
conflict: { badge: "Clash", text: "Family and work collide — align hours in one touch.", actionLabel: "Align" },
blindspot: { badge: "Needs care", text: (p) => `"${p}" has no time booked. Gift yourself 45 minutes.`, actionLabel: "Book hour" },
overloadedMeWork: { badge: "Solo routine", text: "Hand drafts or summaries to AI.", actionLabel: "Hand to AI" },
synergyHighlight: { badge: "Synergy", text: (n) => `${n} steps nourish Family and Self together.`, actionLabel: "Links" },
strongHarmony: { badge: "In harmony", text: "Hours aligned, energy and family protected.", actionLabel: "To Calendar" }
}
}
};
const SK = ["appName","headerBadge","headerSubtitle","menuBtnLabel","onbHeaderBtn","paywallBtnFree","paywallBtnActive","profileBtnPrefix","addBtnLabel","advisorBtnLabel","bricsBtnLabel","brandbookBtnLabel","langSwitchTo","themeSwitchDark","themeSwitchLight","jumpNavLabel","jumpRitual","jumpWeek","jumpContours","jumpStrategy","jumpRadar","jumpGrants","jumpIndex","mobNavAria","mobNavRitual","mobNavWeek","mobNavContours","mobNavPlusFree","mobNavPlusActive","ritualKicker","ritualEveningKicker","ritualModeMorning","ritualModeEvening","ritualSub","ritualEveningSub","energyLegend","energyLow","energySteady","energyHigh","cycleLegend","bioLegend","toggleToBioBtn","toggleToCycleBtn","protectLoadBtn","breathIdleBtn","breathStopBtn","breathDoneBanner","closeDayBtn","closeDayDoneBtn","dayClosedBanner","eveningEmpathy","ritualTriggersLabel","writeToggleLabel","ritualInputLabel","ritualPlaceholder","ritualVoiceBtn","ritualVoiceListening","ritualVoiceHint","ritualSubmitBtn","ritualCoachBadgeLow","ritualCoachBadgeSteady","ritualCoachBadgeHigh","ritualSosBtn","ritualSosFriendBtn","ritualPersonalizeBtn","sparksTitle","nextSparkBtn","sparkPartnerBadge","sparkKidsBadge","sparkFriendBadge","sparkKinBadge","sparkSendPartnerBtn","sparkSendKidsBtn","sparkSendFriendBtn","sparkSendKinBtn","storyQuickBtn","viralBarTitle","drawerStrategySummary","drawerStrategyHint","drawerBricsSummary","drawerBricsHint","onbDialogTitle","onbDialogSub","onbNameLabel","onbNamePlaceholder","onbFamilyLegend","onbHasPartnerLbl","onbHasKidsLbl","onbHasParentsLbl","onbTrackCycleLbl","onbWorkLegend","onbPainLegend","onbRestoreLegend","onbSubmitBtn","paywallDialogTitle","paywallDialogSub","paywallPlansLegend","paywallBadgeBest","paywallPlanYearlyTitle","paywallPlanMonthlyTitle","paywallFeaturesTitle","paywallActivateBtn","paywallManageActiveBtn","paywallLegalNote","radarTitle","radarSub","sigConflictsTitle","sigConflictsClear","sigConflictsHintActive","sigConflictsHintClear","sigBlindspotsTitle","sigBlindspotsHint","sigSynergyTitle","sigSynergyHint","sigBalanceTitle","lensGroupGoals","lensGroupActors","lensResetBtn","fillBlindspotBtn","conflictBadge","synergyBadgePrefix","resolveInlineBtn","captureHeading","captureSub","chaosLabel","chaosPlaceholder","voiceBtnText","voiceListening","parseSubmitText","aiKeyToggleBtn","aiKeyLabel","aiKeyPlaceholder","aiKeySaved","searchLabel","searchPlaceholder","filterAll","filterActive","filterDone","filterRituals","pStratTitle","pStratSub","pStratPill","editGoalBtn","highlightGoalBtn","timelineTitle","timelineSub","viewGridBtn","viewListBtn","simulateBtn","rolloverWeekBtn","icsExportBtn","printPlanBtn","resolveBtn","icsDownloadedBanner","protectedLabel","ritualBadge","emptyDaySlot","contoursCanvasTitle","contoursCanvasSub","pSelfTitle","pSelfSub","pFamilyTitle","pFamilySub","familyQuickTemplatesTitle","pWorkTitleBusiness","pWorkTitleCareer","pWorkTitleHome","pWorkSub","pWorkSubHome","modeLabelBusiness","modeLabelCareer","modeLabelHome","radarSectionTitle","radarSectionSub","radarToPlanBtn","pIndexTitle","pIndexSub","advisorBoxTitle","harmonyScoreLabel","reclaimedHoursLabel","archivedWinsLabel","diagBoxTitle","diagBoxSub","diagShareBtn","diagApplyTipBtn","footerFormula","itemDialogAddTitle","itemDialogEditTitle","addTitleLabel","addNoteLabel","addNotePlaceholder","addPillarLabel","addSynergyLegend","addDayLabel","addStartLabel","addEndLabel","addGoalLabel","addRecurringLabel","addProtectedLabel","addDelegateLegend","cancelBtn","saveItemBtn","strategyDialogTitle","editGoalTitleLabel","editGoalMembersLabel","editGoalHorizonLabel","saveStrategyBtn","profileDialogTitle","profileSelectLegend","profileOwnerLabel","profilePartnerLabel","profileKidsLabel","profileCareLabel","profileSaveBtn","shareDialogTitle","shareScenarioLegend","shareMsgLabel","storyCardBtn","storyReadyBanner","storyCardFooter","nativeShareBtn","copyBtn","copiedBtn","bricsDialogTitle","bricsQuote","matrixCaption","thContour","qrBoxTitle","qrBoxSub","dataToolsTitle","exportJsonBtn","importJsonBtn","importSuccessBanner","importErrorBanner","resetDemoBtn","bricsCloseBtn","quickAddCardBtn","editActionLabel","shareActionLabel","deleteActionLabel","voiceUnsupported"];
const OKS = [["palettes",["rose","sage","lavender"]],["cyclePhases",["rise","peak","sensitive","rest"]],["cycleNotes",["rise","peak","sensitive","rest"]],["bioNotes",["rise","peak","sensitive","rest"]],["restoreAnchors",["tea","walk","bath","book"]],["ritualFocusTitles",["self","family","work","homeWork"]],["lensLabels",["conflicts","blindspots","synergies","goal:soul","goal:mind","goal:body","goal:path","actor:me","actor:partner","actor:kids","actor:caregiver","actor:ai"]],["statusTraffic",["red","conflict","yellow","overload","green"]],["contourShort",["self","family","work"]],["days",["MON","TUE","WED","THU","FRI","SAT","SUN","FLEX"]],["daysShort",["MON","TUE","WED","THU","FRI","SAT","SUN","FLEX"]],["goalShort",["soul","mind","body","path"]],["shareScenarios",["sos_husband","partner","friend_warmth","kids","kin_warmth","caregiver","ai","boundary","friend_gift"]],["delegatesDefault",["me","partner","kids","caregiver","ai"]]];
const VCS = [["sos_husband","sos_husband"],["friend_warmth","friend_warmth"],["kid_warmth","kids"],["friend_gift","friend_gift"]];
const ALTS = [["weekendPartner","weekend_sync","partner"],["kinCare","kin_warmth","kin_warmth"],["politeBoundary","calm_boundary","boundary"]];
const OPTS = [["onbWorkModes",["business","career","home"]],["onbPains",["overload","noself","clashes","couple"]],["onbRestores",["tea","walk","bath","book"]],["synergyOptions",["self.soul","self.path","family.council","family.kids","work.income","work.projects"]]];
const FQBS = [["family.council",["work.income"],"TUE","19:00","20:00","partner"],["family.kids",["self.path"],"WED","20:00","20:45","me"],["family.parents",[],"THU","10:00","13:00","caregiver"]];
for (const [L, T] of [[I18N.ru, TR], [I18N.en, TE]]) {
let p = 0;
const nx = () => T[p++];
const nxN = (n) => Array.from({ length: n }, nx);
for (const k of SK) L[k] = nx();
for (const [ok, subs] of OKS) { L[ok] = {}; for (const s of subs) L[ok][s] = nx(); }
L.ritualTriggers = [0, 1, 2].map(() => ({ label: nx(), text: nx() }));
L.presets = [0, 1, 2].map(() => ({ label: nx(), text: nx() }));
L.coachDefaults = {};
for (const ek of ['low', 'steady', 'high']) L.coachDefaults[ek] = { empathy: nx(), self: nx(), family: nx(), work: nx() };
L.connectionSparks = {};
for (const sk of ['partner', 'kids', 'friend', 'kin']) L.connectionSparks[sk] = nxN(3);
L.viralCards = VCS.map(([id, scenario]) => ({ id, badge: nx(), title: nx(), scenario, task: nx() }));
L.viralAltCards = {};
for (const [ak, id, scenario] of ALTS) L.viralAltCards[ak] = { id, badge: nx(), title: nx(), scenario, task: nx() };
for (const [ok, vals] of OPTS) L[ok] = vals.map((val) => ({ val, label: nx() }));
L.paywallFeatures = nxN(4);
L.bricsBio = nxN(3);
L.matrixRows = [0, 1, 2, 3].map(() => nxN(5));
L.familyQuickBtns = FQBS.map(([pillar, synergyPillars, day, start, end, delegate]) => ({ label: nx(), pillar, synergyPillars, day, start, end, delegate, recurring: true, title: nx() }));
L.pillars = {};
for (const pk of PILLAR_KEYS.slice(0, 8)) {
const kicker = nx(), name = nx(), desc = nx();
L.pillars[pk] = pk === 'self.soul' || pk === 'family.traditions' ? { kicker, name, desc, soul: true } : { kicker, name, desc };
}
for (const pk of PILLAR_KEYS.slice(8)) {
const kicker = nx();
L.pillars[pk] = { business: { kicker, name: nx(), desc: nx() }, career: { kicker, name: nx(), desc: nx() }, home: { kicker, name: nx(), desc: nx() } };
}
L.diagnostic = {
axes: nxN(5),
questions: ["q_ai","q_strategy","q_soul","q_care","q_income"].map((id) => ({ id, legend: nx(), options: [1, 2, 3, 4].map((val) => ({ val, label: nx() })) })),
tiers: [[0,54,"work.team"],[55,79,"family.council"],[80,100,"work.impact"]].map(([min, max, recPillar]) => ({ min, max, title: nx(), summary: nx(), recPillar, recText: nx() }))
};
}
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
friend_warmth: `My dear friend, thinking of you warmly:\n\n• ${taskText}\n\nSo grateful to have you in my life!`,
kin_warmth: `Dearest family, sending warm love today:\n\n• ${taskText}\n\nTake gentle care of yourselves!`,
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
friend_warmth: `Дорогая моя, пишу обнять тебя мысленно:\n\n• ${taskText}\n\nОчень ценю, что ты у меня есть!`,
kin_warmth: `Родные мои, шлю вам тепло и заботу:\n\n• ${taskText}\n\nБерегите себя, очень вас люблю!`,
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
