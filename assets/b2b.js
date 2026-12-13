/* B2B partner request (b2b.html): validates, then opens WhatsApp with the request written out,
   or sends it by email through web3forms (same key the site already used for order emails). */
(function () {
    'use strict';
    const form = document.getElementById('b2bForm');
    if (!form) return;
    const FX = () => window.FX;
    const WHATSAPP = '37360607028';
    const DRAFT = 'ah-b2b-draft';
    const RU = /^ru/i.test(document.documentElement.lang || '');
    const W = RU ? {
        head: 'Здравствуйте! Заявка B2B с autohuse.md', dist: 'Хочу стать дистрибьютором AutoHuse.', shop: 'Хочу продавать чехлы AutoHuse в своём магазине.',
        name: 'Имя', company: 'Компания', town: 'Город', phone: 'Телефон', about: 'О компании',
        waTitle: 'Сообщение готово в WhatsApp', mailTitle: 'Заявка получена',
        waText: 'Нажмите «Отправить» в WhatsApp, и мы ответим как можно скорее. <br>Не открылось? <a class="b2b-again-wa" target="_blank" rel="noopener noreferrer">Открыть WhatsApp</a>',
        mailText: 'Скоро ответим по телефону или в WhatsApp.', sending: 'Отправляем', sendMail: 'Отправить на email',
        mailFail: 'Email не отправился. Отправьте заявку в WhatsApp.', subject: 'Заявка B2B', from: 'AutoHuse B2B (RU)', type: 'Тип',
    } : {
        head: 'Bună ziua! Cerere B2B de pe autohuse.md', dist: 'Vreau să fiu distribuitor AutoHuse.', shop: 'Vreau să vând husele AutoHuse în magazinul meu.',
        name: 'Nume', company: 'Compania', town: 'Localitate', phone: 'Telefon', about: 'Despre companie',
        waTitle: 'Mesajul e gata în WhatsApp', mailTitle: 'Am primit cererea',
        waText: 'Apasă „Trimite” în WhatsApp și îți răspundem cât de repede putem. <br>Nu s-a deschis? <a class="b2b-again-wa" target="_blank" rel="noopener noreferrer">Deschide WhatsApp</a>',
        mailText: 'Îți răspundem în curând pe telefon sau pe WhatsApp.', sending: 'Se trimite', sendMail: 'Trimite pe email',
        mailFail: 'Emailul nu a plecat. Trimite cererea pe WhatsApp.', subject: 'Cerere B2B', from: 'AutoHuse B2B', type: 'Tip',
    };
    const card = form.closest('.b2b-card');
    const fields = Array.from(form.querySelectorAll('.ff'));
    const control = (f) => f.querySelector('input, textarea');
    const digits = (v) => v.replace(/\D/g, '');
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const rules = {
        nume: (v) => v.trim().length >= 2,
        compania: (v) => v.trim().length >= 2,
        localitate: (v) => v.trim().length >= 2,
        telefon: (v) => digits(v).length >= 8 && digits(v).length <= 15,
        despre: (v) => v.trim().length >= 10,
    };
    const valid = (el) => (rules[el.name] || (() => true))(el.value);

    // a field turns green the moment it is right; the bar on top fills as the form does
    const bar = card.querySelector('.b2b-progress i');
    function sync() {
        let done = 0;
        for (const f of fields) {
            const ok = valid(control(f));
            f.classList.toggle('ok', ok);
            if (ok) { done++; f.classList.remove('err'); }
        }
        bar.style.transform = `scaleX(${done / fields.length})`;
    }

    // the description grows with the text
    const about = form.querySelector('textarea');
    const grow = () => { about.style.height = 'auto'; about.style.height = Math.min(about.scrollHeight + 2, 280) + 'px'; };

    // shop or distributor: the white pill glides to the choice
    const seg = form.querySelector('.seg');
    const syncSeg = () => seg.classList.toggle('right', form.elements.tip.value === 'Distribuitor');

    // keep what was typed if the page is left half-way (e.g. to look something up)
    function saveDraft() {
        const d = Object.fromEntries(new FormData(form));
        delete d.access_key; delete d.botcheck;
        try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { /* private mode */ }
    }
    try {
        const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null');
        if (d) for (const [k, v] of Object.entries(d)) {
            const el = form.elements[k];
            if (!el) continue;
            if (el instanceof RadioNodeList) { for (const r of el) r.checked = r.value === v; } else el.value = v;
        }
    } catch (e) { /* ignore */ }

    form.addEventListener('input', () => { sync(); saveDraft(); });
    about.addEventListener('input', grow);
    seg.addEventListener('change', () => { syncSeg(); saveDraft(); });
    sync(); syncSeg(); grow();

    function message(d) {
        const want = d.tip === 'Distribuitor' ? W.dist : W.shop;
        return [
            W.head,
            want,
            '',
            `${W.name}: ${d.nume.trim()}`,
            `${W.company}: ${d.compania.trim()}`,
            `${W.town}: ${d.localitate.trim()}`,
            `${W.phone}: ${d.telefon.trim()}`,
            `${W.about}: ${d.despre.trim()}`,
        ].join('\n');
    }

    function showDone(kind, waUrl) {
        const done = card.querySelector('.b2b-done');
        done.querySelector('[data-done-title]').textContent = kind === 'wa' ? W.waTitle : W.mailTitle;
        done.querySelector('[data-done-text]').innerHTML = kind === 'wa' ? W.waText : W.mailText;
        const again = done.querySelector('.b2b-again-wa');
        if (again) again.href = waUrl;
        card.classList.add('sent');
        // the card shrinks to the message: bring it into view so the confirmation is seen
        requestAnimationFrame(() => card.scrollIntoView({ behavior: FX() && !FX().reduce() ? 'smooth' : 'auto', block: 'center' }));
        try { sessionStorage.removeItem(DRAFT); } catch (e) { /* ignore */ }
        if (FX()) setTimeout(() => {
            const r = card.getBoundingClientRect();     // measured after the scroll
            FX().confetti(r.left + r.width / 2, clamp(r.top + r.height / 3, 80, innerHeight - 80), { count: 110 });
        }, 500);
        done.querySelector('button.b2b-again').focus({ preventScroll: true });
    }

    card.querySelector('button.b2b-again').addEventListener('click', () => {
        form.reset();
        card.classList.remove('sent');
        fields.forEach((f) => f.classList.remove('err', 'ok'));
        sync(); syncSeg(); grow();
        setTimeout(() => control(fields[0]).focus(), 300);
    });

    let via = 'wa';
    form.querySelectorAll('button[type="submit"]').forEach((b) => b.addEventListener('click', () => { via = b.value; }));
    let busy = false;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (busy) return;
        if (e.submitter && e.submitter.value) via = e.submitter.value;
        let bad = null;
        for (const f of fields) {
            const el = control(f);
            const ok = valid(el);
            f.classList.toggle('err', !ok);
            if (!ok) { if (FX()) FX().shake(f); bad = bad || el; }
        }
        if (bad) { bad.focus(); return; }
        if (form.elements.botcheck && form.elements.botcheck.checked) return;

        const d = Object.fromEntries(new FormData(form));
        const text = message(d);

        if (via === 'wa') {
            const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
            const w = window.open(url, '_blank');
            if (w) w.opener = null; else location.href = url;
            showDone('wa', url);
            return;
        }

        // email
        busy = true;
        const btn = form.querySelector('button.b2b-mail');
        const label = btn.querySelector('.b2b-mail-text');
        const buttons = form.querySelectorAll('button[type="submit"]');
        buttons.forEach((b) => { b.disabled = true; });
        if (FX()) FX().swapText(label, W.sending + ' <span class="dots"><i></i><i></i><i></i></span>', { html: true });
        try {
            const payload = {
                access_key: d.access_key,
                subject: `${W.subject}: ${d.compania.trim()} (${d.localitate.trim()})`,
                from_name: W.from,
                [W.type]: d.tip,
                [W.name]: d.nume.trim(),
                [W.company]: d.compania.trim(),
                [W.town]: d.localitate.trim(),
                [W.phone]: d.telefon.trim(),
                [W.about]: d.despre.trim(),
                message: text,
            };
            const [r] = await Promise.all([
                fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) }),
                new Promise((ok) => setTimeout(ok, 600)),
            ]);
            const j = await r.json().catch(() => ({}));
            if (!r.ok || j.success === false) throw new Error(j.message || 'HTTP ' + r.status);
            showDone('email');
        } catch (err) {
            console.error(err);
            if (FX()) {
                FX().shake(btn);
                FX().toast(W.mailFail, { type: 'error' });
            }
        } finally {
            busy = false;
            buttons.forEach((b) => { b.disabled = false; });
            if (FX()) FX().swapText(label, W.sendMail); else label.textContent = W.sendMail;
        }
    });
})();
