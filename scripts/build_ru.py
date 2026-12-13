#!/usr/bin/env python3
"""Russian copy of the site, generated from the Romanian pages.

    python3 scripts/build_ru.py        (run from the repo root after changing a Romanian page)

1. Romanian pages get, once: hreflang links in <head> and the RO/RU switch in the nav (texts untouched).
2. ru/index.html, ru/lucrari.html, ru/despre.html, ru/b2b.html are rebuilt from them: Russian texts, SEO tags,
   alts and WhatsApp messages, absolute asset paths, menu links to the Russian pages, switch flipped.
3. sitemap.xml lists both languages. Any Romanian text left on a Russian page stops the build.
Never edit ru/*.html by hand: change the Romanian page or the tables below, then run this again."""
import io, json, os, re, sys
from urllib.parse import quote, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://www.autohuse.md'
PAGES = {  # Romanian file -> Romanian URL, Russian URL
    'index.html': ('/', '/ru/'),
    'lucrari.html': ('/lucrari.html', '/ru/lucrari.html'),
    'despre.html': ('/despre.html', '/ru/despre.html'),
    'b2b.html': ('/b2b.html', '/ru/b2b.html'),
}
SWITCH_ONLY = ['brand.html', 'produse.html', 'masini.html']   # old pages: switch to the Russian homepage, no Russian copy


def read(p):
    with io.open(p, encoding='utf-8', newline='') as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    with io.open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(s)


def switch(cur, other_href, other):
    label = 'Limba / Язык' if cur == 'RO' else 'Язык / Limba'
    a = f'<a href="{other_href}" hreflang="{other.lower()}" lang="{other.lower()}">{other}</a>'
    s = f'<span class="on" aria-current="true">{cur}</span>'
    inner = s + a if cur == 'RO' else a + s
    return (f'<div class="lang-sw" aria-label="{label}">{inner}</div>',
            f'<div class="lang-sw md:hidden ml-auto mr-2" aria-label="{label}">{inner}</div>')


def hreflang(ro, ru):
    return (f'    <link rel="alternate" hreflang="ro" href="{SITE}{ro}">\n'
            f'    <link rel="alternate" hreflang="ru" href="{SITE}{ru}">\n'
            f'    <link rel="alternate" hreflang="x-default" href="{SITE}{ro}">\n')


# ---------------------------------------------------------------- 1. Romanian pages: hreflang + switch (idempotent)
def prepare_ro(path, ru_href, links):
    s = read(path)
    eol = '\r\n' if '\r\n' in s else '\n'
    if 'class="lang-sw' not in s:
        desk, mob = switch('RO', ru_href, 'RU')
        lines = s.split(eol)
        btn = next(i for i, l in enumerate(lines) if 'id="mobileMenuBtn"' in l)
        b2b = next(i for i, l in enumerate(lines) if 'href="b2b.html"' in l and i < btn)
        ind = re.match(r'\s*', lines[b2b]).group(0)
        cmt = btn - 1 if '<!-- Mobile Menu Button -->' in lines[btn - 1] else btn
        lines.insert(cmt, re.match(r'\s*', lines[btn]).group(0) + mob)
        lines.insert(b2b + 1, ind + desk)
        s = eol.join(lines)
    if links and 'hreflang="ru"' not in s.split('</head>')[0]:
        s = s.replace('</head>', hreflang(*links).replace('\n', eol) + '</head>', 1)
    write(path, s)


for page, (ro, ru) in PAGES.items():
    prepare_ro(page, ru, (ro, ru))
for page in SWITCH_ONLY:
    prepare_ro(page, '/ru/', None)

# ---------------------------------------------------------------- 2. translations
TEXT = {
    # menu, footer, shared
    'Acasă': 'Главная', 'Mașini': 'Автомобили', 'Lucrări': 'Работы', 'Despre Noi': 'О нас', 'Ajutor?': 'Помощь?',
    'Despre': 'О компании',
    'AutoHuse oferă huse auto premium, personalizate pentru orice model de mașină. Calitate superioară și servicii de încredere de peste 3 ani.':
        'AutoHuse предлагает премиальные авточехлы, изготовленные под любую модель автомобиля. Высокое качество и надёжный сервис уже более 3 лет.',
    'Linkuri': 'Ссылки', 'Contact': 'Контакты', 'Telefon:': 'Телефон:', 'Program:': 'График:', 'Comenzi:': 'Заказы:',
    'Luni-Vineri: 16:30-20:30': 'Пн–Пт: 16:30–20:30', 'Sâmbătă Duminică: 09:00-18:00': 'Сб–Вс: 09:00–18:00',
    'WhatsApp (comandă automată)': 'WhatsApp (автоматический заказ)', 'Toate drepturile rezervate.': 'Все права защищены.',
    'Creat de landings.md': 'Создано landings.md', 'Telefon': 'Телефон', 'Program': 'График работы', 'Adresa': 'Адрес',
    'Informații de Contact': 'Контактная информация', 'Deschide în Google Maps': 'Открыть в Google Maps', 'Locația Noastră': 'Наш адрес',
    'Materiale Premium': 'Премиальные материалы', 'Garanție Extinsă': 'Расширенная гарантия',
    # homepage
    'Huse Auto Calitative la Comanda': 'Качественные авточехлы на заказ',
    'Protejează-ți interiorul mașinii cu husele noastre premium, personalizate perfect pentru modelul tău.':
        'Защитите салон автомобиля нашими премиальными чехлами, идеально подогнанными под вашу модель.',
    'Comandați': 'Заказать', 'Statistici': 'Статистика', 'Comenzi': 'Заказов', 'Clienti': 'Клиентов', 'Ani': 'Лет', 'Modele': 'Моделей',
    'Vezi toate lucrările': 'Смотреть все работы', 'Înapoi': 'Назад', 'Înainte': 'Вперёд',
    'De ce să alegi husele noastre?': 'Почему выбирают наши чехлы?',
    'Eco piele și alcantara de înaltă calitate, rezistente la uzură': 'Высококачественная экокожа и алькантара, устойчивые к износу',
    'Croiala Perfectă': 'Идеальный крой', 'Adaptare precisă pentru fiecare model de mașină': 'Точная посадка под каждую модель автомобиля',
    'Instalare Ușoară': 'Простая установка', 'Se montează rapid, fără modificări ale scaunelor': 'Быстро устанавливаются, без переделки сидений',
    '1 an garanție la materialele și calitatea confecționării': '1 год гарантии на материалы и качество пошива',
    'Livrare rapidă': 'Быстрая доставка', 'Livrăm în 24-48 de ore în toată Moldova': 'Доставляем за 24–48 часов по всей Молдове',
    'Durabilitate': 'Долговечность', 'Materiale premium care rezistă ani de zile': 'Премиальные материалы, которые служат годами',
    'Prețuri avantajoase': 'Выгодные цены', 'Cel mai bun raport calitate-preț de pe piață': 'Лучшее соотношение цены и качества на рынке',
    'Alege mașina pe care o dorești': 'Выберите свой автомобиль',
    'Alege mașina și vezi ce huse sunt în stoc acum': 'Выберите автомобиль и посмотрите, какие чехлы есть в наличии',
    'Se încarcă stocul...': 'Загружаем наличие…', 'Pași': 'Шаги', 'Citim stocul de la furnizor...': 'Загружаем наличие у поставщика…',
    'Stocul nu s-a încărcat': 'Не удалось загрузить наличие',
    'Furnizorul nu răspunde acum. Încearcă din nou peste un minut sau scrie-ne pe WhatsApp.':
        'Поставщик сейчас не отвечает. Попробуйте через минуту или напишите нам в WhatsApp.',
    'Încearcă din nou': 'Попробовать снова', 'Caută marca...': 'Поиск марки…', 'Nicio marcă găsită.': 'Марка не найдена.',
    'Caută modelul...': 'Поиск модели…', 'Niciun model găsit.': 'Модель не найдена.',
    'Furnizorul nu are poză pentru această husă. Îți trimitem poze pe WhatsApp.': 'У поставщика нет фото этого чехла. Пришлём фото в WhatsApp.',
    'Material': 'Материал', 'Culoare': 'Цвет', 'în stoc': 'в наличии', 'solicită preț': 'узнать цену',
    'Întrebări Frecvente': 'Частые вопросы', 'Răspunsuri la întrebările cele mai comune despre husele auto': 'Ответы на самые частые вопросы об авточехлах',
    'Cât timp durează să primesc husele pentru mașina mea?': 'Сколько ждать чехлы для моей машины?',
    'Husele se fabrică în termen de 3-6 săptămâni, dar dacă modelul este în stoc, livrarea și instalarea se face următoarea zi. Comenzile plasate până la ora 15:00 sunt procesate și expediate în aceeași zi pentru modelele disponibile în stoc.':
        'Чехлы изготавливаются за 3–6 недель, но если модель есть в наличии, доставка и установка — уже на следующий день. Заказы на модели из наличия, оформленные до 15:00, обрабатываются и отправляются в тот же день.',
    'Husele sunt compatibile cu toate modelele de mașini?': 'Подходят ли чехлы для всех моделей автомобилей?',
    'Da! Avem huse personalizate pentru peste 600 de modele de mașini de la 23 de mărci diferite. Husele sunt confecționate special pentru fiecare model și an de fabricație pentru a se potrivi perfect. Introduceți marca, modelul și anul mașinii dvs. pentru a vedea opțiunile disponibile.':
        'Да! У нас есть индивидуальные чехлы для более чем 600 моделей автомобилей 23 марок. Чехлы шьются под каждую модель и год выпуска, поэтому сидят идеально. Укажите марку, модель и год вашего автомобиля, чтобы увидеть доступные варианты.',
    'Din ce materiale sunt făcute husele?': 'Из каких материалов сделаны чехлы?',
    'Oferim huse din materiale premium: Eco Piele, Alcantara și combinații Eco Piele + Alcantara. Toate materialele sunt rezistente la uzură, ușor de curățat, respirabile și confortabile. Husele cu model Romb oferă un design elegant și modern.':
        'Мы предлагаем чехлы из премиальных материалов: экокожа, алькантара и сочетание экокожа + алькантара. Все материалы износостойкие, легко чистятся, дышат и комфортны. Чехлы с узором «ромб» выглядят элегантно и современно.',
    'Cum plasez o comandă?': 'Как оформить заказ?',
    'Este foarte simplu! Alegeți marca și modelul mașinii, selectați husele dorite, apoi apăsați pe butonul WhatsApp pentru a trimite comanda automată. Echipa noastră vă va contacta pentru confirmarea detaliilor și pentru procesarea plății.':
        'Очень просто! Выберите марку и модель автомобиля, подберите чехлы и нажмите кнопку WhatsApp, чтобы отправить автоматический заказ. Наша команда свяжется с вами, чтобы уточнить детали и оформить оплату.',
    'Oferă garanție pentru huse?': 'Есть ли гарантия на чехлы?',
    'Da, oferim garanție de 12 luni pentru toate husele auto. Garanția acoperă defectele de fabricație și problemele legate de calitatea materialelor. Dacă husele nu se potrivesc perfect sau aveți probleme de calitate, le înlocuim gratuit.':
        'Да, на все авточехлы действует гарантия 12 месяцев. Она покрывает производственные дефекты и проблемы с качеством материалов. Если чехлы сели неидеально или есть проблемы с качеством, мы бесплатно их заменим.',
    'Care sunt opțiunile de plată?': 'Какие есть способы оплаты?',
    'Acceptăm plata în numerar la livrare, transfer bancar și plata cu cardul. Pentru comenzile online, puteți plăti 50% avans și restul la livrare. Toate tranzacțiile sunt securizate și confidențiale.':
        'Принимаем оплату наличными при доставке, банковским переводом и картой. Для онлайн-заказов можно внести предоплату 50%, а остальное оплатить при доставке. Все платежи защищены и конфиденциальны.',
    'Ne găsiți aici pentru consultanță': 'Приезжайте к нам за консультацией',
    'Chisinau, Milescu spătarul 8/4 CCG 8': 'Кишинёв, ул. Милеску Спэтарул 8/4, CCG 8',
    'Copiază adresa': 'Скопировать адрес', 'Adresa a fost copiată': 'Адрес скопирован', 'Copiază numărul': 'Скопировать номер', 'Numărul a fost copiat': 'Номер скопирован',
    'Întrebări? Scrie-ne un mesaj, iar noi îți răspundem!': 'Есть вопросы? Напишите нам, и мы ответим!',
    'Întrebare nouă de pe AutoHuse.md': 'Новый вопрос с AutoHuse.md (RU)', 'AutoHuse Contact Form': 'AutoHuse Contact Form (RU)',
    'Întrebare': 'Вопрос', 'Scrie întrebarea': 'Напишите вопрос', 'Nr. Telefon/Email': 'Телефон или email', 'Lasă un telefon sau un email': 'Оставьте телефон или email',
    'Trimite': 'Отправить',
    # works page
    'Lucrările Noastre': 'Наши работы',
    'Galeria proiectelor realizate cu mândrie pentru clienții noștri. Fiecare set de huse este confecționat cu atenție la detalii și materiale premium.':
        'Галерея проектов, которыми мы гордимся. Каждый комплект чехлов изготовлен с вниманием к деталям из премиальных материалов.',
    'Toate husele auto beneficiază de garanție extinsă de 1 an': 'На все авточехлы действует расширенная гарантия 1 год',
    'Galerie Lucrari': 'Галерея работ', 'Lucrări Realizate': 'Выполненных работ', 'Mărci Auto': 'Автомарок', 'Satisfacție': 'Довольных клиентов',
    'Huse Premium': 'Премиум-чехлы', 'Design Premium': 'Премиальный дизайн', 'Calitate Premium': 'Премиальное качество', 'Interior Premium': 'Премиальный салон',
    'Finisaj Elegant': 'Элегантная отделка', 'SUV Premium': 'Премиальный SUV', 'Design Sport': 'Спортивный дизайн', 'Comfort Luxury': 'Комфорт и роскошь',
    'Design Modern': 'Современный дизайн', 'Interior Comfort': 'Комфортный салон', 'H1 (8 locuri)': 'H1 (8 мест)', 'Microbuz Premium': 'Премиальный микроавтобус',
    'Interior Complet': 'Весь салон', 'Design Profesional': 'Профессиональный дизайн', 'Set Complet': 'Полный комплект', 'SUV Modern': 'Современный SUV',
    'Sedan Premium': 'Премиальный седан', 'Interior Lux': 'Люкс-салон', 'Design Elegant': 'Элегантный дизайн', 'Modern Design': 'Современный дизайн',
    'Executive Class': 'Бизнес-класс', 'Luxury Interior': 'Роскошный салон', 'Premium Comfort': 'Премиальный комфорт', 'SUV Compact': 'Компактный SUV',
    'Premium Quality': 'Премиальное качество', 'SUV 7 locuri': 'SUV, 7 мест', 'Family SUV': 'Семейный SUV', 'Premium Interior': 'Премиальный салон',
    'Cu cotieră': 'С подлокотником', 'Sedan Comfort': 'Комфортный седан', 'Hatchback': 'Хэтчбек', 'Eco Design': 'Эко-дизайн', 'Modern Style': 'Современный стиль',
    'Hybrid Ready': 'Для гибрида', 'Hybrid': 'Гибрид', 'SUV Family': 'Семейный SUV', 'Premium': 'Премиум', 'Executive': 'Бизнес',
    'Îți place ce vezi?': 'Нравится то, что видите?',
    'Comandă husele tale personalizate și bucură-te de același nivel de calitate și atenție la detalii.':
        'Закажите индивидуальные чехлы для своего авто — с тем же качеством и вниманием к деталям.',
    'Comandă Acum': 'Заказать сейчас',
    # about page
    'Despre AutoHuse': 'Об AutoHuse', 'Experți în huse auto premium din 2022': 'Эксперты по премиальным авточехлам с 2022 года', 'Povestea Noastră': 'Наша история',
    'AutoHuse s-a născut din pasiunea pentru perfecțiune și atenția la detalii. Începând din 2022, ne-am dedicat să oferim soluții premium pentru protejarea și personalizarea interiorului vehiculului dumneavoastră.':
        'AutoHuse родился из любви к совершенству и вниманию к деталям. С 2022 года мы предлагаем премиальные решения для защиты и персонализации салона вашего автомобиля.',
    'Cu peste 3 ani de experiență în domeniu, am dezvoltat un portofoliu vast de huse auto personalizate pentru toate mărcile și modelele de vehicule, de la sedanuri elegante la SUV-uri robuste.':
        'За более чем 3 года работы мы собрали большое портфолио индивидуальных авточехлов для всех марок и моделей — от элегантных седанов до крепких внедорожников.',
    'Fiecare husă este confecționată cu atenție maximă la detalii, folosind materiale premium și tehnologii avansate pentru a garantiza durabilitate și confort superior.':
        'Каждый чехол изготавливается с максимальным вниманием к деталям, из премиальных материалов и по современным технологиям — для долговечности и высокого комфорта.',
    'De Ce Să Ne Alegeți?': 'Почему выбирают нас?', 'Personalizare Completă': 'Полная персонализация',
    'Huse adaptate perfect pentru modelul și anul mașinii dumneavoastră': 'Чехлы, идеально подогнанные под модель и год выпуска вашего автомобиля',
    'Eco piele, alcantara și alte materiale de înaltă calitate': 'Экокожа, алькантара и другие высококачественные материалы',
    'Livrare Rapidă': 'Быстрая доставка', 'Livrăm în 24-48 ore în toată Moldova': 'Доставляем за 24–48 часов по всей Молдове',
    'Suport Expert': 'Экспертная поддержка', 'Echipa noastră vă ajută să alegeți produsele potrivite': 'Наша команда поможет подобрать подходящие чехлы',
    'Rezultatele Noastre': 'Наши результаты', 'Ani de Experiență': 'Лет опыта', 'Clienți Mulțumiți': 'Довольных клиентов', 'Modele Suportate': 'Поддерживаемых моделей',
    'Ne găsiți aici pentru consultanță și măsurători precise': 'Приезжайте к нам за консультацией и точными замерами', 'Moldova, Chișinău': 'Молдова, Кишинёв',
    'Gata să Începem?': 'Готовы начать?',
    'Contactează-ne astăzi pentru a discuta despre husele perfecte pentru mașina ta': 'Свяжитесь с нами сегодня, чтобы подобрать идеальные чехлы для вашего автомобиля',
    'Sună Acum: +373 60607028': 'Позвонить: +373 60607028',
    # B2B page
    'Devino partener AutoHuse': 'Станьте партнёром AutoHuse',
    'Vinde husele noastre în magazinul tău sau devino distribuitor în regiunea ta. Completează formularul și te contactăm noi.':
        'Продавайте наши чехлы в своём магазине или станьте дистрибьютором в своём регионе. Заполните форму — и мы свяжемся с вами.',
    'Partenerii obțin': 'Партнёры получают', 'preț angro': 'оптовую цену',
    'Huse pentru peste 600 de modele de mașini': 'Чехлы для более чем 600 моделей автомобилей', 'Eco piele și alcantara de înaltă calitate': 'Высококачественная экокожа и алькантара',
    'Cerere de parteneriat': 'Заявка на партнёрство', 'Durează un minut. Te contactăm cu oferta de': 'Это займёт минуту. Мы свяжемся с вами и предложим',
    'Tip colaborare': 'Тип сотрудничества', 'Magazin / revânzare': 'Магазин / перепродажа', 'Distribuitor': 'Дистрибьютор',
    'Nume': 'Имя', 'Scrie numele': 'Укажите имя', 'Compania': 'Компания', 'Scrie numele companiei': 'Укажите название компании',
    'Localitate': 'Населённый пункт', 'Scrie localitatea': 'Укажите населённый пункт', 'Lasă un număr de telefon valid': 'Укажите правильный номер телефона',
    'Ce vindeți, câte magazine aveți, în ce zonă lucrați…': 'Что продаёте, сколько у вас магазинов, в каком регионе работаете…',
    'Despre companie': 'О компании', 'Spune-ne câteva cuvinte despre companie': 'Расскажите немного о компании',
    'Trimite pe WhatsApp': 'Отправить в WhatsApp', 'Trimite pe email': 'Отправить на email', 'Preferi să suni?': 'Удобнее позвонить?',
    'Am primit cererea': 'Заявка получена', 'Completează altă cerere': 'Заполнить ещё одну заявку',
}
TOWNS = {'Chișinău': 'Кишинёв', 'Bălți': 'Бельцы', 'Cahul': 'Кагул', 'Comrat': 'Комрат', 'Orhei': 'Орхей', 'Ungheni': 'Унгены', 'Soroca': 'Сороки',
         'Edineț': 'Единцы', 'Hîncești': 'Хынчешты', 'Strășeni': 'Страшены', 'Căușeni': 'Каушаны', 'Drochia': 'Дрокия', 'Ialoveni': 'Яловены', 'Florești': 'Флорешты',
         'Rezina': 'Резина', 'Sîngerei': 'Сынжерей', 'Nisporeni': 'Ниспорены', 'Fălești': 'Фалешты', 'Călărași': 'Калараш', 'Anenii Noi': 'Анений Ной',
         'Criuleni': 'Криуляны', 'Leova': 'Леова', 'Cimișlia': 'Чимишлия', 'Ștefan Vodă': 'Штефан-Водэ', 'Glodeni': 'Глодяны', 'Rîșcani': 'Рышканы', 'Ocnița': 'Окница',
         'Briceni': 'Бричаны', 'Dondușeni': 'Дондюшаны', 'Telenești': 'Теленешты', 'Șoldănești': 'Шолданешты', 'Cantemir': 'Кантемир', 'Basarabeasca': 'Басарабяска',
         'Taraclia': 'Тараклия', 'Ceadîr-Lunga': 'Чадыр-Лунга', 'Vulcănești': 'Вулканешты', 'Dubăsari': 'Дубоссары', 'Tiraspol': 'Тирасполь', 'Bender': 'Бендеры'}
WA_TEXT = {'Bună ziua! Am nevoie de ajutor cu produsele AutoHuse.': 'Здравствуйте! Мне нужна помощь с чехлами AutoHuse.',
           'Bună ziua! Am văzut galeria și sunt interesat de husele auto.': 'Здравствуйте! Я посмотрел галерею и интересуюсь авточехлами.'}
# the homepage stack photos had wrong Romanian alts; the Russian ones name the car really shown
STACK_ALTS = {'c-work-1.webp': 'Авточехлы на Audi A6 C7', 'c-work-2.webp': 'Авточехлы на Audi Q5', 'c-work-3.webp': 'Авточехлы на Ford Focus 3', 'c-work-4.webp': 'Авточехлы на Mercedes C W203'}

SEO = {
    'index.html': {
        'title': 'Авточехлы на заказ | AutoHuse.md — премиальная защита салона автомобиля',
        'description': 'Премиальные авточехлы на заказ для всех марок: Skoda, BMW, Audi, Mercedes, Volkswagen, Toyota, Hyundai. Качественная экокожа и алькантара. Доставка за 24–48 часов по Молдове.',
        'keywords': 'авточехлы, чехлы на сиденья, чехлы для авто, авточехлы на заказ, авточехлы skoda, авточехлы bmw, авточехлы mercedes, авточехлы audi, авточехлы volkswagen, авточехлы toyota, авточехлы hyundai, экокожа, алькантара, Молдова, Кишинёв',
        'og:title': 'Премиальные авточехлы на заказ — AutoHuse.md',
        'og:description': 'Авточехлы под любую марку и модель автомобиля. Премиальные материалы, идеальный крой, быстрая доставка по Молдове.',
    },
    'lucrari.html': {
        'title': 'Наши работы — AutoHuse.md | Галерея выполненных проектов',
        'description': 'Галерея работ AutoHuse.md: премиальные авточехлы, которые мы сделали для наших клиентов. Высококачественная экокожа и алькантара для всех марок автомобилей.',
        'keywords': 'галерея авточехлов, работы autohuse, авточехлы фото, чехлы на сиденья фото, проекты авточехлов, экокожа, алькантара',
        'og:title': 'Наши работы — AutoHuse.md',
        'og:description': 'Галерея авточехлов, которые мы сделали для наших клиентов.',
    },
    'despre.html': {
        'title': 'О нас — AutoHuse.md',
        'description': 'AutoHuse — премиальные авточехлы на заказ с 2022 года: индивидуальный крой под каждую модель, экокожа и алькантара, доставка по всей Молдове.',
        'og:title': 'Об AutoHuse', 'og:description': 'Премиальные авточехлы на заказ с 2022 года.',
    },
    'b2b.html': {
        'title': 'B2B: станьте партнёром AutoHuse | Авточехлы оптом для магазинов и дистрибьюторов',
        'description': 'Оптовая цена для магазинов и дистрибьюторов: продавайте авточехлы AutoHuse в своём магазине или регионе. Заполните заявку — ответим в WhatsApp или по email.',
        'og:title': 'Станьте партнёром AutoHuse: оптовая цена для партнёров',
        'og:description': 'Оптовая цена для магазинов и дистрибьюторов: продавайте авточехлы AutoHuse в своём магазине или регионе.',
    },
}
LD = {  # structured data on the homepage
    'Huse auto premium la comandă pentru toate mărcile de mașini': 'Премиальные авточехлы на заказ для всех марок автомобилей',
    '"name": "Huse Auto"': '"name": "Авточехлы"',
    'Huse Auto Skoda': 'Авточехлы Skoda', 'Huse auto personalizate pentru toate modelele Skoda': 'Индивидуальные авточехлы для всех моделей Skoda',
    'Huse Auto BMW': 'Авточехлы BMW', 'Huse auto premium pentru toate modelele BMW': 'Премиальные авточехлы для всех моделей BMW',
    'Huse Auto Mercedes': 'Авточехлы Mercedes', 'Huse auto de lux pentru toate modelele Mercedes': 'Люксовые авточехлы для всех моделей Mercedes',
    'Huse Auto Audi': 'Авточехлы Audi', 'Huse auto elegante pentru toate modelele Audi': 'Элегантные авточехлы для всех моделей Audi',
    'Huse Auto Volkswagen': 'Авточехлы Volkswagen', 'Huse auto calitative pentru toate modelele Volkswagen': 'Качественные авточехлы для всех моделей Volkswagen',
}
NEUTRAL = re.compile(r"^[\s\d.,:;!?()/+&%°'’\-–—|©xX·]*$")
KEEP = {'AutoHuse', 'B2B', 'WhatsApp', 'Instagram', 'TikTok', 'Google Maps', '1.5k', 'Hatchback', 'RO', 'RU'}


def tr_text(t):
    return TEXT.get(t)


def translate_html(s, page, leftovers):
    # head SEO
    seo = SEO[page]
    ro_url, ru_url = PAGES[page]
    s = s.replace('<html lang="ro">', '<html lang="ru">', 1)
    s = re.sub(r'<title>[\s\S]*?</title>', f'<title>{seo["title"]}</title>', s, count=1)

    def meta(name, value, prop=False):
        nonlocal s
        attr = 'property' if prop else 'name'
        pat = re.compile(rf'<meta {attr}="{re.escape(name)}" content="[^"]*">')
        tag = f'<meta {attr}="{name}" content="{value}">'
        if pat.search(s):
            s = pat.sub(lambda m: tag, s)
        else:
            s = s.replace('</title>', f'</title>\n    {tag}', 1)
    meta('description', seo['description'])
    if 'keywords' in seo:
        meta('keywords', seo['keywords'])
    meta('og:title', seo['og:title'], True)
    meta('og:description', seo['og:description'], True)
    meta('og:url', SITE + ru_url, True)
    meta('og:locale', 'ru_RU', True)
    for k in ('twitter:title', 'twitter:description'):
        if f'name="{k}"' in s:
            meta(k, seo['og:title'] if k.endswith('title') else seo['og:description'])
    s = s.replace('<meta name="language" content="Romanian">', '<meta name="language" content="Russian">')
    if 'rel="canonical"' in s:
        s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{SITE}{ru_url}">', s, count=1)
    else:
        s = s.replace('</title>', f'</title>\n    <link rel="canonical" href="{SITE}{ru_url}">', 1)
    for a, b in LD.items():
        s = s.replace(a, b)
    s = re.sub(r'("url": ")https://autohuse\.md(")', rf'\g<1>{SITE}{ru_url}\2', s)

    # menu links -> Russian pages (before the switch is flipped, so its link to Romanian stays)
    for a, b in [('href="/"', 'href="/ru/"'), ('href="index.html"', 'href="/ru/"'), ('href="lucrari.html"', 'href="/ru/lucrari.html"'),
                 ('href="despre.html"', 'href="/ru/despre.html"'), ('href="b2b.html"', 'href="/ru/b2b.html"'), ('href="/#brandsSection"', 'href="/ru/#brandsSection"')]:
        s = s.replace(a, b)
    # asset paths from the site root
    s = re.sub(r'(src|href)="(?:\./)?(assets/|compressedImages \(1\)/)', r'\1="/\2', s)
    s = re.sub(r"url\((['\"]?)(?:\./)?assets/", r"url(\1/assets/", s)
    s = s.replace("openLightbox('compressedImages (1)/", "openLightbox('/compressedImages (1)/")
    # the switch: RU is current, RO links back
    for desk, mob in [switch('RO', PAGES[page][1], 'RU')]:
        rd, rm = switch('RU', PAGES[page][0], 'RO')
        assert desk in s and mob in s, 'switch missing on ' + page
        s = s.replace(desk, rd).replace(mob, rm)

    # WhatsApp prefilled texts
    def wa(m):
        txt = unquote(m.group(2))
        return m.group(1) + quote(WA_TEXT.get(txt, txt), safe='!.,?')
    s = re.sub(r'(wa\.me/\d+\?text=)([^"\'&]+)', wa, s)

    # attributes
    def attr(m):
        name, val = m.group(1), m.group(2)
        if name == 'alt' and val.startswith('Huse auto '):
            return f'{name}="Авточехлы {val[10:]}"'
        if name == 'alt' and val == 'AutoHuse.md - Huse Auto Premium':
            return f'{name}="AutoHuse.md — премиальные авточехлы"'
        if name == 'value':   # form values stay as they are (radio values drive the script); only towns and e-mail fields are words
            out = TOWNS.get(val) or (TEXT.get(val) if val in ('Întrebare nouă de pe AutoHuse.md', 'AutoHuse Contact Form') else None)
        else:
            out = TEXT.get(val) or TOWNS.get(val)
        return f'{name}="{out}"' if out else m.group(0)
    s = re.sub(r'\b(alt|placeholder|aria-label|title|data-copy-msg|data-copy|data-tip|data-text|value)="([^"]*)"', attr, s)
    for src, alt in STACK_ALTS.items():
        s = re.sub(rf'(<img src="/assets/img/redesign/{re.escape(src)}" alt=")[^"]*(")', rf'\g<1>{alt}\2', s)

    # text nodes (scripts and styles skipped)
    parts = re.split(r'(<!--[\s\S]*?-->|<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>)', s)
    for i, part in enumerate(parts):
        if not part or part.startswith('<'):
            continue
        core = ' '.join(part.split())
        if not core:
            continue
        out = tr_text(core)
        if out:
            lead = re.match(r'\s*', part).group(0)
            trail = re.search(r'\s*$', part).group(0)
            parts[i] = lead + out + trail
        elif not NEUTRAL.match(core) and core not in KEEP and not re.search(r'[а-яА-ЯёЁ]', core) and re.search(r'[a-zA-ZăâîșțĂÂÎȘȚ]', core):
            leftovers.append(core)
    return ''.join(parts)


leftovers_all = {}
for page, (ro_url, ru_url) in PAGES.items():
    src = read(page).replace('\r\n', '\n')
    left = []
    out = translate_html(src, page, left)
    # brand and model names are the same in both languages
    names = re.compile(r'^(Audi|Ford|Hyundai|Mercedes|Skoda|Toyota|Volkswagen|BMW|A6 C7|Q5|Focus III|Tucson III|C-Class W203|C-Class W204|E-Class W212|Karoq|Kodiaq Style|Octavia A7|Auris I|Auris II|Prius 20|Tiguan II|Sport Line|Comfort Line|Comfort Plus|Executive|AutoHuse\.md|Huse Auto)$')
    left = [x for x in left if not names.match(x)]
    leftovers_all[page] = sorted(set(left))
    write(os.path.join('ru', page), out)

bad = {k: v for k, v in leftovers_all.items() if v}
if bad:
    print('Romanian text left on Russian pages:')
    print(json.dumps(bad, ensure_ascii=False, indent=1))
    sys.exit(1)

# ---------------------------------------------------------------- 3. sitemap
urls = []
for page, (ro, ru) in PAGES.items():
    for loc in (ro, ru):
        urls.append(f'''  <url>
    <loc>{SITE}{loc}</loc>
    <xhtml:link rel="alternate" hreflang="ro" href="{SITE}{ro}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="{SITE}{ru}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{ro}"/>
  </url>''')
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(urls) + '\n</urlset>\n')
print('ok: ru/ pages, hreflang, RO/RU switch and sitemap.xml written')
