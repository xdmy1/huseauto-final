/* Live stock picker on the homepage (brand -> model + years -> material + colour).
   Moved out of index.html unchanged so every homepage layout uses the same code. */
(function () {
    // price of a stock cover by number of seats (lei); seats missing here = ask for the price
    const PRICES = { 2: 2500, 3: 3000, 5: 4500, 6: 5400, 7: 6300, 8: 7200, 9: 8100 };
    const WHATSAPP = '37360607028';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const price = (n) => n.toLocaleString('ro-RO').replace(/\./g, ' ') + ' ' + T.currency;
    // every photo also has a 200 px copy (~10 KB instead of ~230 KB)
    const thumb = (url) => url.replace('/poza/', '/poza/mic/');
    const plural = (n, one, many) => n === 1 ? `1 ${one}` : `${n} ${many}`;
    // motion layer (assets/fx.js); everything below still works without it
    const FX = () => window.FX;
    // search ignores diacritics: „skoda” finds Škoda, „citroen” finds Citroën
    const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const lead = (t) => { if (FX()) FX().swapText($('stepLead'), t); else $('stepLead').textContent = t; };
    const ARROWS = '<span class="btn-more__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
    // ---------- language: Romanian by default, Russian on the /ru/ pages (<html lang="ru">) ----------
    const RU = /^ru/i.test(document.documentElement.lang || '');
    const ruPl = (n, one, few, many) => { const a = n % 10, h = n % 100; return `${n} ${a === 1 && h !== 11 ? one : a >= 2 && a <= 4 && (h < 12 || h > 14) ? few : many}`; };
    const T = RU ? {
        leads: ['Выберите марку автомобиля', 'Выберите модель и годы выпуска', 'Выберите материал и цвет'],
        steps: ['Марка', 'Модель и годы', 'Чехол'],
        currency: 'лей',
        models: (n) => ruPl(n, 'модель', 'модели', 'моделей'),
        colorsInStock: (n) => `${ruPl(n, 'цвет', 'цвета', 'цветов')} в наличии`,
        sharedNote: (n) => `${ruPl(n, 'цвет', 'цвета', 'цветов')} в наличии. Точный цвет уточним в WhatsApp.`,
        noStockNote: 'Этого материала нет в наличии для вашего автомобиля. Выберите цвет и узнайте цену.',
        inStock: 'в наличии', notInStock: 'нет в наличии', onOrder: 'под заказ', ask: 'Узнать цену',
        tileOk: 'В наличии', colorAria: (n, ok) => `Цвет ${n}${ok ? ', в наличии' : ', узнать цену'}`, noPhoto: 'нет фото',
        last: 'Последние штуки в наличии', inStockCap: 'В наличии', order: 'Заказать в WhatsApp',
        delivery: 'Доставка со склада поставщика: 3–4 недели.', onOrderWeeks: 'Под заказ, 3–6 недель', askWa: 'Узнать цену в WhatsApp',
        msgStock: (car, mat, code, cost, photo) => `Здравствуйте! Хочу чехлы из наличия:\nАвтомобиль: ${car}\nМатериал: ${mat}\nКод: ${code}${cost ? `\nЦена: ${cost} лей` : '\nХочу узнать цену.'}${photo ? '\nФото: ' + location.origin + photo : ''}`,
        msgAsk: (car, mat, color) => `Здравствуйте! Хочу узнать цену на чехлы:\nАвтомобиль: ${car}\nМатериал: ${mat}${color ? '\nЦвет: ' + location.origin + color : ''}`,
        slow: 'Поставщик отвечает медленнее обычного, ещё немного…',
        updated: 'Наличие обновлено: ', realtime: 'Наличие в реальном времени', unavailable: 'Наличие сейчас недоступно',
    } : {
        leads: ['Alege marca mașinii', 'Alege modelul și anii', 'Alege materialul și culoarea'],
        steps: ['Marca', 'Model și anii', 'Husa'],
        currency: 'lei',
        models: (n) => plural(n, 'model', 'modele'),
        colorsInStock: (n) => plural(n, 'culoare', 'culori') + ' în stoc',
        sharedNote: (n) => `${plural(n, 'culoare', 'culori')} în stoc. Culoarea exactă o stabilim pe WhatsApp.`,
        noStockNote: 'Acest material nu e în stoc pentru mașina ta. Alege culoarea și solicită prețul.',
        inStock: 'în stoc', notInStock: 'nu e în stoc', onOrder: 'la comandă', ask: 'Solicită preț',
        tileOk: 'În stoc', colorAria: (n, ok) => `Culoarea ${n}${ok ? ', în stoc' : ', solicită preț'}`, noPhoto: 'fără poză',
        last: 'Ultimele bucăți în stoc', inStockCap: 'În stoc', order: 'Comandă pe WhatsApp',
        delivery: 'Livrare din stocul furnizorului: 3–4 săptămâni.', onOrderWeeks: 'La comandă, 3–6 săptămâni', askWa: 'Solicită preț pe WhatsApp',
        msgStock: (car, mat, code, cost, photo) => `Bună ziua! Vreau huse din stoc:\nMașina: ${car}\nMaterial: ${mat}\nCod: ${code}${cost ? `\nPreț: ${cost} lei` : '\nVreau să aflu prețul.'}${photo ? '\nPoza: ' + location.origin + photo : ''}`,
        msgAsk: (car, mat, color) => `Bună ziua! Vreau să aflu prețul pentru huse:\nMașina: ${car}\nMaterial: ${mat}${color ? '\nCuloarea: ' + location.origin + color : ''}`,
        slow: 'Furnizorul răspunde mai greu acum, mai durează puțin...',
        updated: 'Stoc actualizat: ', realtime: 'Stoc în timp real', unavailable: 'Stocul nu e disponibil acum',
    };
    // the feed arrives in Romanian: on Russian pages its words are shown in Russian (identity on Romanian pages)
    const RU_DESC = [['cu cotieră spate', 'с задним подлокотником'], ['fără cotieră spate', 'без заднего подлокотника'],
        ['înainte de facelift', 'до рестайлинга'], ['se potrivește și:', 'подходит также:'], ['cu airbag în spătare', 'с airbag в спинках'],
        ['fără măsuțe', 'без столиков'], ['fără tetiere', 'без подголовников'], ['versiune lungă', 'удлинённая версия'],
        ['spătar întreg', 'цельная спинка'], ['spătar', 'спинка'], ['echipare', 'комплектация'], ['facelift', 'рестайлинг'],
        ['Hatchback', 'хэтчбек'], ['Sedan', 'седан'], ['Combi', 'универсал'], ['Coupé', 'купе']];
    const desc = (d) => (!RU || !d ? d : RU_DESC.reduce((a, [ro, ru]) => a.split(ro).join(ru), d)
        .replace(/(\d+) uși/g, '$1 дв.').replace(/(\d+) locuri/g, (m0, n) => ruPl(+n, 'место', 'места', 'мест')));
    const yr = (y) => (!RU || !y ? y : y.replace(/^din (\d{4})/, 'с $1').replace('Toți anii', 'Все годы'));
    const bn = (n) => (RU ? ({ Universale: 'Универсальные', Camioane: 'Грузовики' }[n] || n) : n);
    const MAT_RU = { e: 'Экокожа', r: 'Экокожа ромб', a: 'Алькантара', ar: 'Алькантара ромб', v: 'Экокожа + велюр', lm: 'Литой модуль (экокожа)', lma: 'Литой модуль (алькантара)', u: 'Универсальные' };
    const matName = (x) => (RU && MAT_RU[x.k]) || x.n;
    // Russian visitors often type brands in Cyrillic: „шкода” finds Škoda
    const RU_ALIAS = { 'шкода': 'skoda', 'тойота': 'toyota', 'фольксваген': 'volkswagen', 'фольц': 'volkswagen', 'мерседес': 'mercedes', 'ауди': 'audi', 'бмв': 'bmw',
        'хендай': 'hyundai', 'хёндай': 'hyundai', 'хундай': 'hyundai', 'киа': 'kia', 'рено': 'renault', 'пежо': 'peugeot', 'ситроен': 'citroen', 'опель': 'opel', 'форд': 'ford',
        'ниссан': 'nissan', 'мазда': 'mazda', 'лада': 'lada', 'ваз': 'lada', 'дачия': 'dacia', 'дача': 'dacia', 'шевроле': 'chevrolet', 'мицубиси': 'mitsubishi', 'митсубиси': 'mitsubishi',
        'сузуки': 'suzuki', 'хонда': 'honda', 'лексус': 'lexus', 'вольво': 'volvo', 'джили': 'geely', 'чери': 'chery', 'хавал': 'haval', 'субару': 'subaru', 'фиат': 'fiat',
        'сеат': 'seat', 'инфинити': 'infiniti', 'ленд': 'land rover', 'рендж': 'land rover', 'порше': 'porsche', 'джип': 'jeep', 'додж': 'dodge', 'крайслер': 'chrysler',
        'газ': 'gaz', 'уаз': 'uaz', 'дэу': 'daewoo', 'дэо': 'daewoo', 'равон': 'ravon', 'лифан': 'lifan', 'бид': 'byd', 'тесла': 'tesla', 'смарт': 'smart', 'мини': 'mini',
        'ивеко': 'iveco', 'чанган': 'changan', 'омода': 'omoda', 'джетур': 'jetour', 'танк': 'tank', 'москвич': 'moskvich', 'грейт': 'great wall', 'санг': 'ssangyong', 'ссанг': 'ssangyong' };
    const brandQueries = (q) => {
        if (!RU || !/[а-яё]/.test(q)) return [q];
        const hits = Object.keys(RU_ALIAS).filter((k) => k.startsWith(q) || q.startsWith(k)).map((k) => RU_ALIAS[k]);
        return hits.length ? hits : [q];
    };
    const abs = (u) => (/^(\/|https?:)/.test(u) ? u : '/' + u.replace(/^\.\//, ''));
    let lastStep = 0;            // 1 brand, 2 model, 3 cover: decides the slide direction
    let brandsBuiltFor = null;   // brand circles are built once per stock load, then only filtered
    let lastPrice = null;        // the price pops only when it changes

    let data = null;            // { updated, mats, brands }
    // emblems for supplier brands that the Mașini catalogue does not list
    const EXTRA_LOGOS = { Belgee: 'stock/belgee.png', Brilliance: 'stock/brilliance.png', BYD: 'stock/byd.png', Changan: 'stock/changan.svg', Chrysler: 'stock/chrysler.png', Daewoo: 'stock/daewoo.png', Datsun: 'stock/datsun.png', Dongfeng: 'stock/dongfeng.svg', Evolute: 'stock/evolute.svg', FAW: 'stock/faw.png', Foton: 'stock/foton.png', GAZ: 'stock/gaz.png', GAZelle: 'stock/gaz.png', 'Great Wall': 'stock/great-wall.svg', Iveco: 'stock/iveco.png', JAC: 'stock/jac.png', Jaecoo: 'stock/jaecoo.png', Jetour: 'stock/jetour.png', Jetta: 'stock/jetta.png', Kaiyi: 'stock/kaiyi.png', Lada: 'stock/lada.png', Lifan: 'stock/lifan.png', Moskvich: 'stock/moskvich.svg', Omoda: 'stock/omoda.png', Ravon: 'stock/ravon.png', Smart: 'stock/smart.png', Sollers: 'stock/sollers.png', SsangYong: 'stock/ssangyong.png', TagAZ: 'stock/tagaz.png', Tank: 'stock/tank.png', Tenet: 'stock/tenet.png', UAZ: 'stock/uaz.png', Lexus: 'lexus.svg', MINI: 'minicoopernew.svg' };
    let logos = {};             // brand name -> logo path (from assets/catalog.json)
    const state = { brand: null, model: null, variant: null, mat: null, color: null };

    // ---------- helpers over the tree ----------
    const findBrand = (n) => data.brands.find((b) => b.n === n);
    const findModel = (b, n) => b && b.m.find((m) => m.n === n);
    const findVariant = (m, id) => m && m.v.find((v) => v.id === id);
    const variantColors = (v) => Object.values(v.s).reduce((a, l) => a + l.length, 0);
    const modelColors = (m) => m.v.reduce((a, v) => a + variantColors(v), 0);
    const brandColors = (b) => b.m.reduce((a, m) => a + modelColors(m), 0);
    const matInfo = (k) => data.mats.find((x) => x.k === k);
    const BASE_MATS = ['e', 'r', 'a', 'ar', 'v'];
    const matsFor = (v) => data.mats.filter((m) => BASE_MATS.includes(m.k) || (v.s[m.k] && v.s[m.k].length));

    // ---------- URL <-> state ----------
    function readUrl() {
        const p = new URLSearchParams(location.search);
        state.brand = p.get('marca'); state.model = p.get('model'); state.variant = p.get('v');
        state.mat = p.get('mat'); state.color = null;
    }
    function writeUrl(replace) {
        const p = new URLSearchParams();
        if (state.brand) p.set('marca', state.brand);
        if (state.model) p.set('model', state.model);
        if (state.variant) p.set('v', state.variant);
        const url = location.pathname + (p.toString() ? '?' + p : '');
        history[replace ? 'replaceState' : 'pushState']({}, '', url);
    }
    function go(patch, opts = {}) {
        if ('brand' in patch && patch.brand !== state.brand) $('modelSearch').value = '';
        Object.assign(state, patch);
        writeUrl(opts.replace);
        render();
        if (!opts.keepScroll) {
            const top = $('steps').getBoundingClientRect().top + scrollY - 90;
            if (scrollY > top) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
    }
    window.addEventListener('popstate', () => { readUrl(); render(); });
    // „Mașini” in the menu = this picker: back to the brand step and scroll to it
    document.querySelectorAll('a[href$="#brandsSection"]').forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault();
        if (FX()) FX().closeMenu(); else $('mobileMenu')?.classList.add('hidden');
        if (data && state.brand) go({ brand: null, model: null, variant: null }, { keepScroll: true });
        $('brandsSection').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));

    // ---------- render ----------
    function show(id) {
        const n = { stepBrand: 1, stepModel: 2, stepCover: 3 }[id];
        const same = n === lastStep;
        const cls = !FX() ? 'step-in' : n >= lastStep ? 'step-fwd' : 'step-back';
        lastStep = n;
        for (const s of document.querySelectorAll('.step')) s.classList.add('hidden');
        const el = $(id); el.classList.remove('hidden');
        if (same) return;
        el.classList.remove('step-in', 'step-fwd', 'step-back'); void el.offsetWidth; el.classList.add(cls);
    }

    // the orange ring glides to the chosen colour
    function placeRing(instant) {
        if (FX()) FX().ring($('colorRing'), $('colorGrid').querySelector('.tile.sel'), instant);
    }
    addEventListener('resize', () => placeRing(true));

    function render() {
        if (!data) return;
        const b = state.brand && findBrand(state.brand);
        const m = findModel(b, state.model);
        const v = findVariant(m, state.variant);
        if (!b) { state.brand = state.model = state.variant = null; }
        else if (!m || !v) { state.model = state.variant = null; }

        renderSteps(b, m, v);
        if (!b) { lead(T.leads[0]); renderBrands(); show('stepBrand'); }
        else if (!m || !v) { lead(T.leads[1]); renderModels(b, true); show('stepModel'); }
        else { lead(T.leads[2]); renderCover(b, m, v); show('stepCover'); placeRing(true); }
    }

    function renderSteps(b, m, v) {
        const steps = [
            { n: 1, label: b ? bn(b.n) : T.steps[0], done: !!b, click: () => go({ brand: null, model: null, variant: null }) },
            { n: 2, label: m && v ? `${m.n} · ${yr(v.y)}` : T.steps[1], done: !!(m && v), click: b ? () => go({ model: null, variant: null }) : null },
            { n: 3, label: T.steps[2], done: false, click: null },
        ];
        const current = !b ? 1 : !(m && v) ? 2 : 3;
        $('steps').innerHTML = steps.map((s, i) => {
            const isCur = s.n === current;
            const can = s.click && s.n < current;
            const cls = isCur ? 'step-pill cur' : s.done ? 'step-pill done' : 'step-pill';
            const sep = i ? '<span class="text-slate-300" aria-hidden="true">›</span>' : '';
            return `${sep}<button type="button" data-step="${s.n}" class="${cls}" ${can ? '' : 'disabled'} ${isCur ? 'aria-current="step"' : ''}>
                <span class="num">${s.done && !isCur ? '✓' : s.n}</span><span class="truncate max-w-[5.5rem] sm:max-w-[14rem]">${esc(s.label)}</span></button>`;
        }).join('');
        $('steps').querySelectorAll('button[data-step]').forEach((btn) => {
            const s = steps[+btn.dataset.step - 1];
            if (s.click && s.n < current) btn.addEventListener('click', s.click);
        });
    }

    function brandCircle(b, size) {
        const logo = logos[b.n];
        return logo
            ? `<img src="${esc(logo)}" alt="${esc(bn(b.n))}" class="w-3/5 h-3/5 object-contain" loading="lazy">`
            : `<span class="brand-word ${size === 'sm' ? 'text-[11px]' : ''}">${esc(bn(b.n))}</span>`;
    }

    function renderBrands() {
        const grid = $('stockBrandGrid');
        const fresh = brandsBuiltFor !== data;
        if (fresh) {
            brandsBuiltFor = data;
            const end = (x) => (x.n === 'Universale' || x.n === 'Camioane' ? 2 : logos[x.n] ? 0 : 1);
            const list = [...data.brands].sort((a, b) => end(a) - end(b) || a.n.localeCompare(b.n, 'ro'));
            grid.innerHTML = list.map((b) => {
                const n = brandColors(b);
                return `<button type="button" class="brand-cell" data-brand="${esc(b.n)}" aria-label="${esc(bn(b.n))}">
                    <span class="brand-circle ${n ? '' : 'is-empty'}">${brandCircle(b)}</span>
                    ${logos[b.n] ? `<span class="brand-name">${esc(bn(b.n))}</span>` : ''}
                </button>`;
            }).join('');
            grid.querySelectorAll('[data-brand]').forEach((el, i) => {
                el.addEventListener('click', () => go({ brand: el.dataset.brand, model: null, variant: null }));
                if (!FX()) return;
                el.classList.add('cell-in');
                el.style.setProperty('--d', Math.min(i, 24) * 22 + 'ms');
                FX().tilt(el.querySelector('.brand-circle'), { hit: el, max: 12, scale: 1.06, shadow: true });
            });
            if (FX()) setTimeout(() => grid.querySelectorAll('.cell-in').forEach((el) => el.classList.remove('cell-in')), 1500);
        }
        const q = norm($('brandSearch').value.trim());
        const qs = brandQueries(q);
        const cells = [...grid.children];
        const apply = () => {
            let shown = 0;
            for (const el of cells) { const name = norm(el.dataset.brand + ' ' + bn(el.dataset.brand)); const ok = !q || qs.some((x) => name.includes(x)); el.hidden = !ok; if (ok) shown++; }
            $('brandEmpty').classList.toggle('hidden', shown > 0);
        };
        // visible grid: the remaining logos glide into their new places
        if (fresh || !FX() || !grid.offsetParent) apply(); else FX().flip(cells, apply);
    }

    // every supplier entry is its own card (model + years), so the count matches the supplier's list
    function renderModels(b, enter) {
        const all = b.m.flatMap((m) => m.v.map((v) => ({ m, v })));
        $('modelBrandBadge').innerHTML = `<span class="brand-circle sm">${brandCircle(b, 'sm')}</span>
            <div><div class="font-black text-xl">${esc(bn(b.n))}</div><div class="text-sm text-slate-500">${T.models(all.length)}</div></div>`;
        const q = norm($('modelSearch').value.trim());
        const list = all.filter(({ m, v }) => !q || norm(`${m.n} ${v.y} ${v.d} ${v.o} ${yr(v.y)} ${desc(v.d)}`).includes(q));
        $('modelEmpty').classList.toggle('hidden', list.length > 0);
        $('modelGrid').innerHTML = list.map(({ m, v }) => {
            const n = variantColors(v);
            return `<button type="button" class="choice ${n ? '' : 'is-empty'}" data-model="${esc(m.n)}" data-v="${esc(v.id)}">
                <span class="font-bold text-slate-900 text-base leading-tight">${esc(m.n)}</span>
                <span class="text-sm font-semibold text-slate-700 mt-1">${esc(yr(v.y))}</span>
                ${v.d ? `<span class="text-xs text-slate-500 mt-0.5">${esc(desc(v.d))}</span>` : ''}
                <span class="badge ${n ? 'ok' : 'no'} mt-2">${n ? T.inStock : T.notInStock}</span>
            </button>`;
        }).join('');
        $('modelGrid').querySelectorAll('[data-v]').forEach((el, i) => {
            el.addEventListener('click', () => go({ model: el.dataset.model, variant: el.dataset.v }));
            // cards cascade in when the step opens, not on every keystroke of the search
            if (enter && FX()) { el.classList.add('cell-in'); el.style.setProperty('--d', Math.min(i, 16) * 20 + 'ms'); }
        });
    }

    function renderCover(b, m, v) {
        const mats = matsFor(v);
        if (!state.mat || !mats.some((x) => x.k === state.mat)) {
            const firstInStock = mats.find((x) => v.s[x.k] && v.s[x.k].length);
            state.mat = (firstInStock || mats[0]).k;
            state.color = null;
        }
        const mat = matInfo(state.mat);
        const cost = PRICES[v.l];
        const inStock = new Map((v.s[mat.k] || []).map(([ci, qty, code]) => [ci, { qty, code }]));
        // any colour can be picked: in stock -> order, not in stock -> ask for a price
        const paletteSize = mat.shared ? 1 : mat.c.length;
        if (state.color == null || mat.shared || state.color >= paletteSize) {
            state.color = inStock.size ? Math.min(...inStock.keys()) : 0;
        }

        $('coverTitle').innerHTML = `<div class="flex items-center gap-3"><span class="brand-circle sm">${brandCircle(b, 'sm')}</span>
            <div class="min-w-0"><div class="font-black text-xl leading-tight">${esc(bn(b.n))} ${esc(m.n)} <span class="text-slate-400 font-bold">· ${esc(yr(v.y))}</span></div>
            ${v.d ? `<div class="text-sm text-slate-600 truncate">${esc(desc(v.d))}</div>` : ''}</div></div>`;

        $('materialList').innerHTML = mats.map((x) => {
            const n = (v.s[x.k] || []).length;
            const sel = x.k === mat.k;
            return `<button type="button" role="radio" aria-checked="${sel}" class="mat ${sel ? 'sel' : ''}" data-mat="${x.k}">
                <span class="radio"></span>
                <span class="min-w-0 flex-1 text-left">
                    <span class="block font-bold text-slate-900 leading-tight">${esc(matName(x))}</span>
                    <span class="block text-xs ${n ? 'text-green-700' : 'text-slate-400'} mt-0.5">${n ? T.colorsInStock(n) : T.onOrder}</span>
                </span>
                <span class="price ${n && cost ? '' : 'ask'}">${n && cost ? price(cost) : T.ask}</span>
            </button>`;
        }).join('');
        $('materialList').querySelectorAll('[data-mat]').forEach((el) => el.addEventListener('click', () => {
            state.mat = el.dataset.mat; state.color = null; renderCover(b, m, v);
        }));

        // colour tiles: the whole palette of this material, in stock = colour, not in stock = grey
        let tiles;
        if (mat.shared) {
            // the feed has one photo for every colour of this material
            tiles = inStock.size ? [{ ci: Math.min(...inStock.keys()), pic: mat.c[0], ok: true }] : [{ ci: 0, pic: mat.c[0], ok: false }];
            $('colorNote').textContent = inStock.size ? T.sharedNote(inStock.size) : '';
        } else {
            // colours the supplier has on only one or two covers show up only for those cars
            const rare = new Set(mat.x || []);
            tiles = mat.c.map((pic, ci) => ({ ci, pic, ok: inStock.has(ci) })).filter((t) => t.ok || !rare.has(t.ci));
            $('colorNote').textContent = inStock.size ? '' : T.noStockNote;
        }
        // same palette as on screen: only move the selection (no flicker, the ring glides over still tiles)
        const gridKey = `${v.id}|${mat.k}|${tiles.map((t) => t.ci + (t.ok ? '+' : '-')).join(',')}`;
        if ($('colorGrid').dataset.key === gridKey) {
            $('colorGrid').querySelectorAll('.tile').forEach((el) => el.classList.toggle('sel', +el.dataset.ci === state.color));
        } else {
        $('colorGrid').dataset.key = gridKey;
        $('colorGrid').innerHTML = tiles.map((t) => {
            const sel = t.ci === state.color;
            return `<button type="button" class="tile ${t.ok ? 'ok' : 'no'} ${sel ? 'sel' : ''}" data-ci="${t.ci}"
                title="${t.ok ? T.tileOk : T.ask}" aria-label="${T.colorAria(t.ci + 1, t.ok)}">
                ${t.pic ? `<img src="${esc(thumb(t.pic))}" data-full="${esc(t.pic)}" alt="" loading="lazy" decoding="async" onerror="if(this.dataset.full&&this.src!==this.dataset.full)this.src=this.dataset.full">` : '<span class="absolute inset-0 flex items-center justify-center text-center text-[10px] leading-tight text-slate-500 px-1">' + T.noPhoto + '</span>'}
                ${t.ok ? '<span class="dot"></span>' : ''}
            </button>`;
        }).join('');
        $('colorGrid').querySelectorAll('.tile').forEach((el) => el.addEventListener('click', () => {
            state.color = +el.dataset.ci; renderCover(b, m, v);
        }));
        }
        placeRing();

        // big photo + summary
        const pick = state.color != null ? inStock.get(state.color) : null;
        const photo = mat.shared ? mat.c[0] : (state.color != null ? mat.c[state.color] : mat.c[0]);
        const img = $('bigPhoto');
        $('bigPhotoEmpty').classList.toggle('hidden', !!photo);
        const frame = img.parentElement;
        if (!photo) { img.removeAttribute('src'); img.classList.remove('loaded'); frame.classList.remove('is-loading'); }
        else if (img.getAttribute('src') !== photo) {
            img.classList.remove('loaded');
            frame.classList.add('is-loading');
            img.onload = () => { img.classList.add('loaded'); frame.classList.remove('is-loading'); };
            img.onerror = () => frame.classList.remove('is-loading');
            img.src = photo;
        }

        const car = `${bn(b.n)} ${m.n}, ${yr(v.y)}${v.d ? ' (' + desc(v.d) + ')' : ''}`;
        if (pick) {
            const msg = T.msgStock(car, matName(mat), pick.code, cost, photo);
            $('pickSummary').innerHTML = `<div class="rounded-2xl border border-slate-200 p-4">
                <div class="flex items-center justify-between gap-3">
                    <div class="min-w-0"><div class="font-bold text-slate-900">${esc(matName(mat))}</div>
                    <div class="text-sm ${pick.qty <= 2 ? 'text-amber-600' : 'text-green-700'}">${pick.qty <= 2 ? T.last : T.inStockCap}</div></div>
                    <div data-price class="${cost ? 'text-2xl' : 'text-lg'} font-black text-[#F7941E] shrink-0">${cost ? price(cost) : T.ask}</div>
                </div>
                <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" data-order
                   class="mt-4 btn-more btn-more--block btn-more--wa"><span class="btn-more__fill" aria-hidden="true"></span><span class="btn-more__label">${T.order}</span>${ARROWS}</a>
                <p class="text-xs text-slate-500 mt-3">${T.delivery}</p>
            </div>`;
        } else {
            const msg = T.msgAsk(car, matName(mat), mat.shared || !photo ? null : photo);
            $('pickSummary').innerHTML = `<div class="rounded-2xl border border-slate-200 p-4">
                <div class="flex items-center justify-between gap-3">
                    <div class="min-w-0"><div class="font-bold text-slate-900">${esc(matName(mat))}</div>
                    <div class="text-sm text-slate-500">${T.onOrderWeeks}</div></div>
                    <div data-price class="text-lg font-black text-[#F7941E] shrink-0">${T.ask}</div>
                </div>
                <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer"
                   class="mt-4 btn-more btn-more--block btn-more--wa"><span class="btn-more__fill" aria-hidden="true"></span><span class="btn-more__label">${T.askWa}</span>${ARROWS}</a>
            </div>`;
        }
        if (FX()) {
            const box = $('pickSummary');
            const p = box.querySelector('[data-price]');
            const t = p ? p.textContent.trim() : null;
            if (p && lastPrice !== null && t !== lastPrice) FX().popNumber(p, t);
            lastPrice = t;
            FX().refresh(box);
            const order = box.querySelector('[data-order]');
            if (order) order.addEventListener('click', (e) => FX().confetti(e.clientX, e.clientY, { count: 90 }));
        }
    }

    // ---------- load ----------
    async function load() {
        $('loadingState').classList.remove('hidden');
        $('errorState').classList.add('hidden');
        const slow = setTimeout(() => { const lt = $('loadingText'); (lt.querySelector('.shimmer-text') || lt).textContent = T.slow; }, 6000);
        const setLive = (t) => { const el = $('liveLabel'); if (FX()) { el.classList.remove('shimmer-text'); FX().swapText(el, t, { align: 'start' }); } else el.textContent = t; };
        try {
            const [tree, cat] = await Promise.all([
                fetch('/api/stock-tree').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
                fetch('/assets/catalog.json').then((r) => r.json()).catch(() => null),
            ]);
            data = tree;
            if (cat && cat.brands) for (const b of cat.brands) if (b.logo) logos[b.name] = abs(b.logo);
            for (const [n, f] of Object.entries(EXTRA_LOGOS)) if (!logos[n]) logos[n] = '/assets/logos/' + f;
            setLive(data.updated ? T.updated + fmtDate(data.updated) : T.realtime);
            $('loadingState').classList.add('hidden');
            readUrl();
            render();
        } catch (e) {
            console.error(e);
            $('loadingState').classList.add('hidden');
            $('errorState').classList.remove('hidden');
            setLive(T.unavailable);
        } finally { clearTimeout(slow); }
    }
    function fmtDate(s) {
        const m = s.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
        return m ? `${m[3]}.${m[2]}.${m[1]}, ${m[4]}:${m[5]}` : s;
    }

    $('retryBtn').addEventListener('click', load);
    $('brandSearch').addEventListener('input', renderBrands);
    $('modelSearch').addEventListener('input', () => { const b = findBrand(state.brand); if (b) renderModels(b, false); });
    if (FX()) {
        // search fields get an icon and a clear button whose text dissolves
        FX().enhanceSearch($('brandSearch'));
        const ms = $('modelSearch');
        FX().enhanceSearch(ms);
        ms.parentElement.classList.add('sm:ml-auto', 'w-full', 'sm:w-72');
        ms.classList.remove('sm:ml-auto', 'sm:w-72');
    }
    for (const id of ['brandSearch', 'modelSearch']) $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
    load();
})();
