/* AutoHuse — motion layer (styles in fx.css). Plain JS, no libraries.
   Loaded on every page before app.js; exposes window.FX for the stock picker. */
(function () {
    'use strict';
    const doc = document;
    const root = doc.documentElement;
    const $ = (s, el = doc) => el.querySelector(s);
    const $$ = (s, el = doc) => Array.from(el.querySelectorAll(s));
    const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
    const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = () => mqReduce.matches;
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    root.classList.add('fx');
    // interface words: Romanian by default, Russian on the /ru/ pages
    const RU = /^ru/i.test(root.lang || '');
    const W = RU ? {
        menu: 'Меню', toasts: 'Уведомления', phone: 'Телефон', contact: 'Связаться с нами', liked: 'Вам нравится', like: 'Нравится',
        copyFail: 'Не удалось скопировать. Скопируйте вручную.', copied: 'Скопировано', clear: 'Очистить поиск',
        sending: 'Отправляем', send: 'Отправить', sent: 'Отправлено', notSent: 'Не отправлено',
        thanks: 'Спасибо! Скоро ответим.', failed: 'Сообщение не отправилось. Напишите нам в WhatsApp.', hello: 'Здравствуйте! ', question: 'Здравствуйте! У меня вопрос.',
    } : {
        menu: 'Meniu', toasts: 'Notificări', phone: 'Telefon', contact: 'Contactează-ne', liked: 'Îți place', like: 'Îmi place',
        copyFail: 'Nu am putut copia. Încearcă manual.', copied: 'Copiat', clear: 'Șterge căutarea',
        sending: 'Se trimite', send: 'Trimite', sent: 'Trimis', notSent: 'Nu s-a trimis',
        thanks: 'Mulțumim! Îți răspundem în curând.', failed: 'Mesajul nu a plecat. Scrie-ne direct pe WhatsApp.', hello: 'Bună ziua! ', question: 'Bună ziua! Am o întrebare.',
    };

    const PHONE = '+37360607028';
    const ICON = {
        arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path pathLength="1" d="M12 6.5v7M12 17.5v.01"/></svg>',
        copy: '<svg class="i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>',
        copied: '<svg class="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        search: '<svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
        chat: '<svg class="i-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.4a8.4 8.4 0 1 1 15.6-4.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.8"/></svg>',
        close: '<svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
        phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16.4v2.9a1.9 1.9 0 0 1-2.1 1.9 18.9 18.9 0 0 1-8.2-2.9 18.6 18.6 0 0 1-5.7-5.7 18.9 18.9 0 0 1-2.9-8.3A1.9 1.9 0 0 1 4 2.2h2.9a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L7.8 9.7a15.2 15.2 0 0 0 5.7 5.7l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.3 1.8.6 2.7.7a1.9 1.9 0 0 1 1.6 1.9z"/></svg>',
        wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>',
        ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r=".9" fill="currentColor" stroke="none"/></svg>',
        tt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
        heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4s-7.6-4.6-9.4-9.3C1.4 8 3.3 4.4 6.9 4.4c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.6 0 5.5 3.6 4.3 6.7-1.8 4.7-9.4 9.3-9.4 9.3z"/></svg>',
    };

    /* ---------------------------------------------------------------- shared scroll loop */
    const scrollFns = [];
    let ticking = false;
    const onScroll = (fn) => { scrollFns.push(fn); fn(scrollY); };
    addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; const y = scrollY; for (const f of scrollFns) f(y); });
    }, { passive: true });

    /* ---------------------------------------------------------------- reveal on scroll */
    const io = 'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            for (const e of entries) {
                if (!e.isIntersecting) continue;
                e.target.classList.add('in');
                io.unobserve(e.target);
            }
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0 })
        : null;
    const watch = (el) => { if (io) io.observe(el); else el.classList.add('in'); };

    // words rise out of a mask; returns false when the heading holds markup we should not touch
    function split(el) {
        if (el.dataset.splitDone) return true;
        if (el.children.length) return false;
        const text = el.textContent.replace(/\s+/g, ' ').trim();
        if (!text) return false;
        el.dataset.splitDone = '1';
        el.innerHTML = text.split(' ').map((w, i) =>
            `<span class="split-w"><span style="--d:${i * 55}ms">${esc(w)}</span></span>`).join(' ');
        return true;
    }

    function setupReveal() {
        // Measure everything first, then change the DOM once. Things already on screen when this runs
        // (slow connections paint before fx.js) are left visible, so nothing blinks out and back in.
        const vh = innerHeight;
        const below = (el) => el.getBoundingClientRect().top > vh * 0.9;
        const sections = $$('main > section').filter((s, i) => i > 0 && !s.hasAttribute('data-noreveal') && !s.hasAttribute('data-reveal'))
            .map((s) => [s, below(s)]);
        const groups = $$('[data-stagger]').map((g) => [g, below(g) || !!g.closest('[data-reveal]')]);
        const heads = $$('main h1, main h2').filter((h) => !h.closest('[data-hero], .step, [data-nosplit]'))
            .map((h) => [h, below(h) || !!h.closest('[data-reveal]')]);
        sections.forEach(([s, later]) => { if (later) s.setAttribute('data-reveal', ''); });
        groups.forEach(([g, later]) => {
            if (later) Array.from(g.children).forEach((c, i) => { c.setAttribute('data-reveal', ''); c.style.setProperty('--d', i * 90 + 'ms'); });
        });
        $$('[data-reveal]').forEach(watch);
        heads.forEach(([h, later]) => {
            if (!split(h)) return;
            if (later) { h.setAttribute('data-split', ''); watch(h); }
        });
        $$('.checks').forEach((c) => {
            Array.from(c.children).forEach((item, i) => item.style.setProperty('--d', i * 140 + 'ms'));
            watch(c);
        });
    }

    /* ---------------------------------------------------------------- hero entrance */
    function setupHero() {
        const hero = $('[data-hero]');
        if (!hero) return;
        const h1 = $('h1', hero);
        if (h1 && split(h1)) h1.setAttribute('data-split', '');
        const go = () => { hero.classList.add('hero-in'); h1 && h1.classList.add('in'); };
        const fonts = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
        Promise.race([fonts, sleep(300)]).then(() => requestAnimationFrame(go));

        const tire = $('.hero-tire');
        if (tire && !reduce()) onScroll((y) => { if (y < innerHeight * 1.2) tire.style.transform = `translate3d(0, ${y * 0.14}px, 0) rotate(${y * 0.012}deg)`; });
    }

    /* ---------------------------------------------------------------- nav: glass, progress, gliding pill, ringing phone */
    function setupNav() {
        const nav = $('body > nav');
        if (!nav) return;
        nav.classList.add('fx-nav');
        const bar = doc.createElement('div');
        bar.className = 'fx-progress';
        nav.appendChild(bar);
        onScroll((y) => {
            nav.classList.toggle('scrolled', y > 8);
            const max = root.scrollHeight - innerHeight;
            bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
        });

        const links = $('.md\\:flex.items-center.gap-8', nav);
        if (links) {
            links.classList.add('fx-links');
            const pill = doc.createElement('span');
            pill.className = 'fx-pill';
            links.prepend(pill);
            let shown = false;
            const here = (u) => u.replace(/index\.html$/, '').replace(/\.html$/, '');
            const page = here(location.pathname);
            $$(':scope > a', links).forEach((a) => {
                const url = new URL(a.getAttribute('href') || '', location.href);
                if (!url.hash && url.origin === location.origin && here(url.pathname) === page) a.classList.add('is-here');
                a.addEventListener('mouseenter', () => {
                    if (!shown) pill.classList.add('instant');
                    pill.style.width = a.offsetWidth + 'px';
                    pill.style.transform = `translateX(${a.offsetLeft}px)`;
                    pill.classList.add('on');
                    if (!shown) { void pill.offsetWidth; pill.classList.remove('instant'); shown = true; }
                });
            });
            links.addEventListener('mouseleave', () => { pill.classList.remove('on'); shown = false; });
        }
        const phone = $('a[href^="tel:"].md\\:flex', nav);
        if (phone) { phone.classList.add('fx-phone'); const ico = $('svg', phone); ico && ico.classList.add('fx-ring'); }
    }

    /* ---------------------------------------------------------------- mobile menu morph + burger */
    function setupMenu() {
        const btn = $('#mobileMenuBtn');
        const menu = $('#mobileMenu');
        if (!btn || !menu) return;
        const nav = btn.closest('nav') || doc.body;
        btn.innerHTML = '<span class="burger" aria-hidden="true"><i></i><i></i><i></i></span>';
        btn.setAttribute('aria-label', W.menu);
        btn.setAttribute('aria-controls', 'mobileMenu');
        btn.setAttribute('aria-expanded', 'false');
        menu.classList.remove('hidden', 'border-t');
        menu.classList.add('fx-menu');
        $$('.space-y-2 > *', menu).forEach((el, i) => el.style.setProperty('--d', 70 + i * 45 + 'ms'));
        const scrim = doc.createElement('div');
        scrim.className = 'fx-scrim';
        doc.body.appendChild(scrim);
        const set = (open) => {
            nav.dataset.menu = open ? 'open' : 'closed';
            btn.setAttribute('aria-expanded', String(open));
            scrim.classList.toggle('on', open);
        };
        btn.addEventListener('click', (e) => { e.stopPropagation(); set(nav.dataset.menu !== 'open'); });
        scrim.addEventListener('click', () => set(false));
        menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
        addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
        matchMedia('(min-width: 768px)').addEventListener('change', (m) => { if (m.matches) set(false); });
        FX.closeMenu = () => set(false);
    }

    /* ---------------------------------------------------------------- toasts */
    let toastWrap = null;
    let expanded = false;
    const toasts = [];
    function layoutToasts() {
        let offset = 0;
        toasts.forEach((t, i) => {
            const s = t.el.style;
            if (expanded) { s.setProperty('--y', offset + 'px'); s.setProperty('--s', 1); s.setProperty('--o', 1); offset += t.el.offsetHeight + 10; }
            else { s.setProperty('--y', i * 11 + 'px'); s.setProperty('--s', 1 - i * 0.05); s.setProperty('--o', i > 2 ? 0 : 1); }
            s.zIndex = 100 - i;
        });
    }
    function startTimer(t) { clearTimeout(t.timer); t.start = Date.now(); t.timer = setTimeout(() => dismissToast(t), t.remaining); }
    function pauseTimer(t) { clearTimeout(t.timer); t.remaining = Math.max(800, t.remaining - (Date.now() - t.start)); }
    function dismissToast(t) {
        const i = toasts.indexOf(t);
        if (i < 0) return;
        toasts.splice(i, 1);
        clearTimeout(t.timer);
        t.el.dataset.state = 'exit';
        setTimeout(() => t.el.remove(), 320);
        layoutToasts();
    }
    function toast(message, opts = {}) {
        if (typeof opts === 'string') opts = { type: opts };
        const type = opts.type || 'success';
        if (!toastWrap) {
            toastWrap = doc.createElement('section');
            toastWrap.className = 'fx-toasts';
            toastWrap.setAttribute('aria-label', W.toasts);
            toastWrap.setAttribute('aria-live', 'polite');
            doc.body.appendChild(toastWrap);
            toastWrap.addEventListener('mouseenter', () => { expanded = true; layoutToasts(); toasts.forEach(pauseTimer); });
            toastWrap.addEventListener('mouseleave', () => { expanded = false; layoutToasts(); toasts.forEach(startTimer); });
            doc.addEventListener('visibilitychange', () => toasts.forEach(doc.hidden ? pauseTimer : startTimer));
        }
        const el = doc.createElement('div');
        el.className = 'fx-toast';
        el.dataset.type = type;
        el.dataset.state = 'enter';
        el.setAttribute('role', type === 'error' ? 'alert' : 'status');
        const ico = type === 'error' ? ICON.alert : type === 'info' ? ICON.copied.replace('class="i-check" ', '').replace('<path ', '<path pathLength="1" ') : ICON.check;
        el.innerHTML = `<span class="t-ico">${ico}</span><span class="t-msg">${esc(message)}</span>` +
            (opts.action ? `<a class="t-act" href="${esc(opts.action.href)}" target="_blank" rel="noopener noreferrer">${esc(opts.action.label)}</a>` : '');
        toastWrap.prepend(el);
        const t = { el, remaining: opts.duration || (type === 'error' ? 6000 : 3800), start: 0, timer: 0 };
        toasts.unshift(t);
        layoutToasts();
        requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.state = 'shown'; }));
        if (!expanded) startTimer(t);
        if (toasts.length > 4) dismissToast(toasts[toasts.length - 1]);

        // swipe up to dismiss; a quick flick is enough
        let y0 = 0, t0 = 0, dragging = false, dy = 0;
        el.addEventListener('pointerdown', (e) => {
            if (e.target.closest('a') || dragging) return;
            dragging = true; dy = 0; y0 = e.clientY; t0 = Date.now();
            el.setPointerCapture(e.pointerId);
            el.style.transition = 'none';
        });
        el.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            dy = e.clientY - y0;
            const d = dy < 0 ? dy : dy * 0.2;
            el.style.transform = `translateY(calc(var(--y, 0px) + ${d}px)) scale(var(--s, 1))`;
        });
        const end = () => {
            if (!dragging) return;
            dragging = false;
            el.style.transition = '';
            el.style.transform = '';
            const v = Math.abs(dy) / Math.max(1, Date.now() - t0);
            if (dy < -28 || (dy < -6 && v > 0.11)) dismissToast(t);
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', end);
        return t;
    }

    /* ---------------------------------------------------------------- gooey contact button */
    function setupFab() {
        const old = $('#socialFloat');
        const pick = (label, fallback) => (old && old.querySelector(`a[aria-label="${label}"]`)?.getAttribute('href')) || fallback;
        const items = [
            { href: pick('WhatsApp', 'https://wa.me/37360607028'), label: 'WhatsApp', icon: `<span class="wa">${ICON.wa}</span>`, ext: true },
            { href: 'tel:' + PHONE, label: W.phone, icon: ICON.phone },
            { href: pick('Instagram', 'https://www.instagram.com/autohusemd/'), label: 'Instagram', icon: ICON.ig, ext: true },
            { href: pick('TikTok', 'https://www.tiktok.com/@autohusemd'), label: 'TikTok', icon: ICON.tt, ext: true },
        ];
        if (old) old.remove();
        const fab = doc.createElement('div');
        fab.className = 'fab';
        fab.dataset.open = 'false';
        try { if (sessionStorage.getItem('ah-fab-seen')) fab.classList.add('seen'); } catch (e) { /* private mode */ }
        fab.innerHTML = `
            <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
                <filter id="fx-goo" x="-50%" y="-20%" width="200%" height="140%" color-interpolation-filters="sRGB">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>
                    <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/>
                    <feComposite in="SourceGraphic" in2="g" operator="atop"/>
                </filter></defs></svg>
            <div class="fab-goo" aria-hidden="true"><span></span>${items.map((_, i) => `<span class="sm" style="--i:${i + 1}"></span>`).join('')}</div>
            <div id="fabItems">${items.map((it, i) => `<a class="fab-item" style="--i:${i + 1}" href="${esc(it.href)}" tabindex="-1" aria-label="${esc(it.label)}"${it.ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${it.icon}<span class="fab-label" aria-hidden="true">${esc(it.label)}</span></a>`).join('')}</div>
            <button class="fab-main" type="button" aria-expanded="false" aria-controls="fabItems" aria-label="${W.contact}">${ICON.chat}${ICON.close}<span class="fab-dot" aria-hidden="true"></span></button>`;
        doc.body.appendChild(fab);
        const main = $('.fab-main', fab);
        const set = (open) => {
            fab.dataset.open = String(open);
            main.setAttribute('aria-expanded', String(open));
            $$('.fab-item', fab).forEach((a) => a.tabIndex = open ? 0 : -1);
            if (open) { fab.classList.add('seen'); try { sessionStorage.setItem('ah-fab-seen', '1'); } catch (e) { /* ignore */ } }
        };
        main.addEventListener('click', () => set(fab.dataset.open !== 'true'));
        doc.addEventListener('pointerdown', (e) => { if (fab.dataset.open === 'true' && !fab.contains(e.target)) set(false); });
        addEventListener('keydown', (e) => { if (e.key === 'Escape' && fab.dataset.open === 'true') { set(false); main.focus(); } });
        $$('.fab-item', fab).forEach((a) => a.addEventListener('click', () => setTimeout(() => set(false), 150)));
    }

    /* ---------------------------------------------------------------- text state swap */
    function swapText(el, text, opts = {}) {
        if (!el) return;
        const html = opts.html ? text : esc(text);
        const cur = el.dataset.swapKey ?? el.innerHTML;
        if (cur === html) return;
        el.dataset.swapKey = html;
        if (reduce() || !el.isConnected || !el.offsetParent) { el.innerHTML = html; return; }
        let wrap = el.querySelector(':scope > .swap');
        if (!wrap) {
            wrap = doc.createElement('span');
            wrap.className = 'swap' + (opts.align === 'start' ? ' swap-start' : '');
            wrap.innerHTML = `<span>${el.innerHTML}</span>`;
            el.innerHTML = '';
            el.appendChild(wrap);
        }
        $$('.swap-out', wrap).forEach((n) => n.remove());
        const prev = wrap.lastElementChild;
        if (prev) {
            prev.className = 'swap-out';
            prev.setAttribute('aria-hidden', 'true');
            prev.addEventListener('animationend', () => prev.remove(), { once: true });
        }
        const next = doc.createElement('span');
        next.className = 'swap-in';
        next.innerHTML = html;
        wrap.appendChild(next);
        if (opts.widthOf) {
            const box = opts.widthOf;
            const w0 = box.offsetWidth;
            requestAnimationFrame(() => {
                const w1 = box.offsetWidth;
                if (Math.abs(w1 - w0) > 1) box.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
            });
        }
    }

    /* ---------------------------------------------------------------- numbers */
    function popNumber(el, text) {
        if (!el) return;
        if (reduce()) { el.textContent = text; return; }
        el.innerHTML = `<span class="pop-num">${Array.from(text).map((ch, i) => `<span style="--d:${i * 28}ms">${esc(ch)}</span>`).join('')}</span>`;
    }

    // odometer: digits roll into place, the suffix pops in when they land
    function odometer(el) {
        const val = (el.dataset.odo || el.textContent).trim();
        if (reduce()) { el.textContent = val; return () => {}; }
        const chars = Array.from(val);
        const nDigits = chars.filter((c) => /\d/.test(c)).length;
        let di = 0;
        el.innerHTML = `<span class="fx-sr">${esc(val)}</span><span class="odo" aria-hidden="true">${chars.map((c) => {
            if (/\d/.test(c)) {
                const i = di++;
                return `<span class="odo-d"><span class="odo-s" style="--n:${10 + Number(c)};--t:${1300 + i * 280}ms"></span></span>`;
            }
            if (c === '.' || c === ',') return `<span class="odo-sep" data-c="${c}"></span>`;
            return `<span class="odo-x" data-c="${esc(c)}" style="--d:${1150 + nDigits * 220}ms"></span>`;
        }).join('')}</span>`;
        return () => el.querySelector('.odo').classList.add('go');
    }

    /* ---------------------------------------------------------------- 3D tilt (spring-smoothed) */
    function tilt(el, opts = {}) {
        if (!el || el._tilt || !mqFine.matches || reduce()) return;
        el._tilt = true;
        const { max = 10, scale = 1.03, glare = false, hit = el, shadow = false } = opts;
        let rect = null, active = false, raf = 0;
        let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, s = 1, vs = 0;
        const frame = () => {
            const ts = active ? scale : 1;
            vx = (vx + (tx - x) * 0.1) * 0.74; vy = (vy + (ty - y) * 0.1) * 0.74; vs = (vs + (ts - s) * 0.12) * 0.7;
            x += vx; y += vy; s += vs;
            el.style.transform = `perspective(800px) rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg) scale(${s.toFixed(4)})`;
            if (shadow) el.style.boxShadow = `${(-x * 0.9).toFixed(1)}px ${(10 + y * 0.9).toFixed(1)}px 24px -10px rgb(15 23 42 / .28), 0 0 0 2px var(--accent)`;
            const moving = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) + Math.abs(ts - s) > 0.02;
            if (moving || active) raf = requestAnimationFrame(frame);
            else { raf = 0; el.style.transform = ''; el.style.boxShadow = ''; el.classList.remove('tilting'); }
        };
        hit.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse') return;
            active = true; rect = el.getBoundingClientRect(); el.classList.add('tilting');
            if (!raf) raf = requestAnimationFrame(frame);
        });
        hit.addEventListener('pointermove', (e) => {
            if (!active) return;
            const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
            const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
            tx = (px - 0.5) * 2 * max; ty = -(py - 0.5) * 2 * max;
            if (glare) { el.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (py * 100).toFixed(1) + '%'); }
        });
        hit.addEventListener('pointerleave', () => { active = false; tx = ty = 0; if (!raf) raf = requestAnimationFrame(frame); });
    }

    /* ---------------------------------------------------------------- stats: alive panel */
    function setupStats() {
        const s = $('#stats');
        if (!s) return;
        const starters = $$('[data-odo]', s).map(odometer);
        $$('.stat', s).forEach((c, i) => { c.style.setProperty('--d', i * 90 + 'ms'); tilt(c, { max: 8, scale: 1.03, glare: true }); });
        $$('.av', s).forEach((a, i) => a.style.setProperty('--d', 450 + i * 70 + 'ms'));
        const run = () => { s.classList.add('in'); setTimeout(() => { s.classList.add('go'); starters.forEach((f) => f()); }, 380); };
        if (io) {
            const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { run(); o.disconnect(); } }, { threshold: 0.3 });
            o.observe(s);
        } else run();

        // the soft light follows the cursor across the panel
        const light = $('.b4', s);
        if (light && mqFine.matches && !reduce()) {
            let tx = 0.3, ty = 0.2, x = tx, y = ty, raf = 0;
            const place = () => { light.style.transform = `translate(${(x * s.clientWidth).toFixed(1)}px, ${(y * s.clientHeight).toFixed(1)}px) translate(-50%, -50%)`; };
            const frame = () => { x += (tx - x) * 0.06; y += (ty - y) * 0.06; place(); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(frame) : 0; };
            place();
            s.addEventListener('pointermove', (e) => { const r = s.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; if (!raf) raf = requestAnimationFrame(frame); });
            s.addEventListener('pointerleave', () => { tx = 0.3; ty = 0.2; if (!raf) raf = requestAnimationFrame(frame); });
        }
        const tire = $('.stats-tire', s);
        if (tire && !reduce()) onScroll(() => {
            const r = s.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight) return;
            const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
            tire.style.transform = `translate3d(${(p * -60).toFixed(1)}px, ${(p * 40).toFixed(1)}px, 0) rotate(${(p * -6).toFixed(2)}deg)`;
        });
    }

    /* ---------------------------------------------------------------- works card stack */
    function setupStack() {
        const stack = $('#workStack');
        if (!stack) return;
        const cards = $$('.stack-card', stack);
        const dots = $$('#stackDots button');
        const n = cards.length;
        let order = cards.map((_, i) => i);
        let busy = false;
        let hovering = false;
        let inView = false;
        let likes = [];
        try { likes = JSON.parse(localStorage.getItem('ah-likes') || '[]'); } catch (e) { likes = []; }

        const layout = () => {
            order.forEach((ci, pos) => {
                const c = cards[ci];
                c.dataset.pos = String(Math.min(pos, 3));
                c.style.zIndex = String(n - pos);
                c.setAttribute('aria-hidden', pos ? 'true' : 'false');
                c.inert = pos !== 0;
            });
            dots.forEach((d, i) => { d.classList.toggle('on', i === order[0]); d.setAttribute('aria-current', i === order[0] ? 'true' : 'false'); });
        };
        layout();

        // entrance: cards deal in once the section shows up
        cards.forEach((c, i) => c.style.setProperty('--d', (n - 1 - i) * 90 + 'ms'));
        if (io) {
            const o = new IntersectionObserver((es) => {
                es.forEach((e) => { inView = e.isIntersecting; if (inView && !stack.classList.contains('in')) { stack.classList.add('in'); setTimeout(() => cards.forEach((c) => c.style.setProperty('--d', '0ms')), 1400); } });
            }, { threshold: 0.25 });
            o.observe(stack);
        } else stack.classList.add('in');

        const W = () => stack.clientWidth;
        // the top card leaves to one side, then slides in behind the others
        function next(dir = -1, from) {
            if (busy) return;
            busy = true;
            const top = cards[order[0]];
            top.style.zIndex = String(n + 1);
            top.style.transition = reduce() ? 'opacity .3s ease' : 'transform .42s cubic-bezier(.23,1,.32,1), opacity .42s ease';
            if (from) top.style.transform = from;
            requestAnimationFrame(() => {
                top.style.transform = reduce() ? '' : `translateX(${dir * W() * 1.15}px) translateY(${-W() * 0.04}px) rotate(${dir * 16}deg)`;
                order.push(order.shift());
                layout();
                top.style.zIndex = String(n + 1);
                setTimeout(() => {
                    top.style.zIndex = '1';
                    top.style.transition = '';
                    top.style.transform = '';
                    busy = false;
                }, reduce() ? 50 : 300);
            });
        }
        // the last card comes back to the top from the side
        function prev() {
            if (busy) return;
            busy = true;
            const ci = order.pop();
            order.unshift(ci);
            const c = cards[ci];
            c.style.transition = 'none';
            c.style.zIndex = String(n + 1);
            c.style.opacity = '1';
            if (!reduce()) c.style.transform = `translateX(${-W() * 1.15}px) rotate(-16deg)`;
            void c.offsetWidth;
            c.style.transition = '';
            c.style.transform = '';
            c.style.opacity = '';
            layout();
            setTimeout(() => { busy = false; }, 320);
        }
        const go = (to) => { const cur = order[0]; if (to === cur) return; const steps = (to - cur + n) % n; for (let k = 0; k < steps; k++) order.push(order.shift()); layout(); };

        $$('[data-go]').forEach((b) => b.addEventListener('click', () => (b.dataset.go === 'next' ? next(-1) : prev())));
        dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
        stack.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); next(-1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
        });

        // likes
        const burst = Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg;--c:${i % 2 ? '#F7941E' : '#ef4444'}"></i>`).join('');
        const setLike = (btn, on, src) => {
            btn.setAttribute('aria-pressed', String(on));
            btn.setAttribute('aria-label', on ? W.liked : W.like);
            btn.classList.remove('pop');
            if (on) { void btn.offsetWidth; btn.classList.add('pop'); }
            likes = likes.filter((x) => x !== src);
            if (on) likes.push(src);
            try { localStorage.setItem('ah-likes', JSON.stringify(likes)); } catch (e) { /* ignore */ }
        };
        cards.forEach((c) => {
            const src = c.querySelector('img').getAttribute('src');
            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'like';
            btn.innerHTML = ICON.heart + `<span class="burst" aria-hidden="true">${burst}</span>`;
            btn.setAttribute('aria-pressed', String(likes.includes(src)));
            btn.setAttribute('aria-label', likes.includes(src) ? W.liked : W.like);
            btn.addEventListener('click', (e) => { e.stopPropagation(); setLike(btn, btn.getAttribute('aria-pressed') !== 'true', src); });
            btn.addEventListener('pointerdown', (e) => e.stopPropagation());
            c.appendChild(btn);
            c._like = () => {
                if (btn.getAttribute('aria-pressed') !== 'true') setLike(btn, true, src);
                if (reduce()) return;
                const h = doc.createElement('span');
                h.className = 'big-heart';
                h.innerHTML = ICON.heart;
                c.appendChild(h);
                h.addEventListener('animationend', () => h.remove(), { once: true });
            };
        });

        // drag the top card; a flick sends it away
        let drag = null;
        let lastTap = 0;
        stack.addEventListener('pointerdown', (e) => {
            const c = e.target.closest('.stack-card');
            if (!c || c !== cards[order[0]] || drag || busy || e.button > 0) return;
            drag = { c, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), dx: 0, dy: 0, moved: false };
            c.setPointerCapture(e.pointerId);
        });
        stack.addEventListener('pointermove', (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            drag.dx = e.clientX - drag.x0; drag.dy = e.clientY - drag.y0;
            if (!drag.moved && Math.hypot(drag.dx, drag.dy) < 6) return;
            if (!drag.moved) { drag.moved = true; drag.c.style.transition = 'none'; }
            drag.c.style.transform = `translate(${drag.dx}px, ${drag.dy * 0.18}px) rotate(${drag.dx * 0.05}deg)`;
        });
        const release = (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            const d = drag; drag = null;
            if (!d.moved) {
                const now = performance.now();
                if (e.type === 'pointerup' && now - lastTap < 320) { lastTap = 0; d.c._like && d.c._like(); }
                else lastTap = now;
                return;
            }
            const v = Math.abs(d.dx) / Math.max(1, performance.now() - d.t0);
            if (e.type === 'pointerup' && (Math.abs(d.dx) > W() * 0.25 || (v > 0.11 && Math.abs(d.dx) > 24))) {
                next(Math.sign(d.dx), d.c.style.transform);
            } else {
                d.c.style.transition = '';
                d.c.style.transform = '';
            }
        };
        stack.addEventListener('pointerup', release);
        stack.addEventListener('pointercancel', release);

        // autoplay on desktop while it is on screen and nobody is touching it
        stack.addEventListener('mouseenter', () => { hovering = true; });
        stack.addEventListener('mouseleave', () => { hovering = false; });
        if (!reduce() && mqFine.matches) setInterval(() => { if (inView && !hovering && !drag && !doc.hidden && !stack.contains(doc.activeElement)) next(-1); }, 4800);
    }

    /* ---------------------------------------------------------------- learn-more buttons: fill grows from the cursor */
    function setupMoreButtons(scope = doc) {
        $$('.btn-more', scope).forEach((b) => {
            if (b._more) return;
            b._more = true;
            const at = (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); };
            b.addEventListener('pointerenter', at);
            b.addEventListener('pointerleave', at);
        });
    }

    /* ---------------------------------------------------------------- feature cards spotlight */
    function setupSpotlight() {
        if (!mqFine.matches) return;
        $$('.feat').forEach((c) => c.addEventListener('pointermove', (e) => {
            const r = c.getBoundingClientRect();
            c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
            c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
        }));
    }

    /* ---------------------------------------------------------------- FAQ */
    function setupFaq() {
        const items = $$('.faq-item');
        items.forEach((it) => {
            const q = $('.faq-q', it);
            if (!q) return;
            q.addEventListener('click', () => {
                const open = !it.classList.contains('open');
                items.forEach((o) => {
                    const on = o === it && open;
                    o.classList.toggle('open', on);
                    $('.faq-q', o).setAttribute('aria-expanded', String(on));
                });
            });
        });
    }

    /* ---------------------------------------------------------------- copy buttons */
    async function copyText(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch (e) {
            const ta = doc.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
            doc.body.appendChild(ta); ta.select();
            let ok = false;
            try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
            ta.remove();
            return ok;
        }
    }
    function setupCopy() {
        $$('[data-copy]').forEach((b) => {
            if (!b.querySelector('svg')) b.innerHTML = ICON.copy + ICON.copied;
            b.addEventListener('click', async () => {
                const ok = await copyText(b.dataset.copy);
                if (!ok) { toast(W.copyFail, { type: 'error' }); return; }
                b.classList.add('copied');
                clearTimeout(b._t);
                b._t = setTimeout(() => b.classList.remove('copied'), 1700);
                toast(b.dataset.copyMsg || W.copied, { type: 'info', duration: 2600 });
            });
        });
    }

    /* ---------------------------------------------------------------- confetti */
    function confetti(x, y, opts = {}) {
        if (reduce()) return;
        const { count = 110, spread = 65, power = 1 } = opts;
        const c = doc.createElement('canvas');
        const dpr = Math.min(2, devicePixelRatio || 1);
        c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:90';
        c.width = innerWidth * dpr; c.height = innerHeight * dpr;
        doc.body.appendChild(c);
        const ctx = c.getContext('2d');
        ctx.scale(dpr, dpr);
        const colors = ['#F7941E', '#FFB347', '#0f172a', '#ffffff', '#FFD08A', '#E37A00', '#22c55e'];
        const ps = Array.from({ length: count }, () => {
            const a = (-90 + (Math.random() - 0.5) * spread * 2) * Math.PI / 180;
            const v = (8 + Math.random() * 9) * power;
            return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.4,
                t: Math.random() * 6.3, vt: 0.08 + Math.random() * 0.14, color: colors[(Math.random() * colors.length) | 0], round: Math.random() < 0.25, life: 0, max: 100 + Math.random() * 60 };
        });
        let last = performance.now();
        const step = (now) => {
            const dt = clamp((now - last) / 16.67, 0.5, 3);
            last = now;
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            let alive = 0;
            for (const p of ps) {
                if (p.life > p.max || p.y > innerHeight + 40) continue;
                alive++;
                p.life += dt;
                p.vx *= Math.pow(0.985, dt); p.vy = p.vy * Math.pow(0.985, dt) + 0.32 * dt;
                p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.t += p.vt * dt;
                ctx.globalAlpha = clamp((p.max - p.life) / 30, 0, 1);
                ctx.fillStyle = p.color;
                ctx.save();
                ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.t));
                if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.6, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            }
            if (alive) requestAnimationFrame(step); else c.remove();
        };
        requestAnimationFrame(step);
    }

    /* ---------------------------------------------------------------- text that dissolves when a field is cleared */
    function dissolve(input) {
        const text = input.value;
        if (!text || reduce()) return Promise.resolve();
        const parent = input.parentElement;
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
        const cs = getComputedStyle(input);
        const layer = doc.createElement('div');
        layer.className = 'dissolve-layer';
        Object.assign(layer.style, {
            left: input.offsetLeft + 'px', top: input.offsetTop + 'px', width: input.offsetWidth + 'px', height: input.offsetHeight + 'px',
            paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight,
            letterSpacing: cs.letterSpacing, color: cs.color, borderLeft: `${cs.borderLeftWidth} solid transparent`,
        });
        const inner = doc.createElement('div');
        inner.style.transform = `translateX(${-input.scrollLeft}px)`;
        const chars = Array.from(text);
        inner.innerHTML = chars.map((ch) => `<span>${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
        layer.appendChild(inner);
        parent.appendChild(layer);
        const prevColor = input.style.color;
        input.style.color = 'transparent';
        const stepMs = Math.min(18, 260 / chars.length);
        const spans = Array.from(inner.children);
        const anims = spans.map((s, i) => s.animate([
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
            { opacity: 0, transform: `translate(${(Math.random() * 14 - 4).toFixed(1)}px, ${(-6 - Math.random() * 12).toFixed(1)}px) rotate(${(Math.random() * 40 - 20).toFixed(0)}deg) scale(.6)`, filter: 'blur(4px)' },
        ], { duration: 460, delay: (spans.length - 1 - i) * stepMs, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }));
        return Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
            layer.remove();
            input.style.color = prevColor;
        });
    }

    /* ---------------------------------------------------------------- search fields: icon, clear button with dissolve */
    function enhanceSearch(input) {
        if (!input || input._search) return;
        input._search = true;
        const wrap = doc.createElement('div');
        wrap.className = 'search';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);
        wrap.insertAdjacentHTML('afterbegin', ICON.search);
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'search-clear';
        btn.setAttribute('aria-label', W.clear);
        btn.innerHTML = ICON.x;
        wrap.appendChild(btn);
        const sync = () => wrap.classList.toggle('has-text', input.value.length > 0);
        input.addEventListener('input', sync);
        sync();
        const fire = () => input.dispatchEvent(new Event('input', { bubbles: true }));
        btn.addEventListener('click', async () => {
            await dissolve(input);
            input.value = '';
            fire();
            input.focus({ preventScroll: true });
        });
        input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; fire(); } });
    }

    /* ---------------------------------------------------------------- FLIP for lists that filter */
    function flip(els, mutate, opts = {}) {
        if (reduce()) { mutate(); return; }
        const { duration = 480 } = opts;
        const first = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
        mutate();
        for (const el of els) {
            if (el.hidden) continue;
            const a = first.get(el);
            const b = el.getBoundingClientRect();
            if (!a || (!a.width && !a.height)) {
                el.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.23,1,.32,1)' });
                continue;
            }
            const dx = a.left - b.left, dy = a.top - b.top;
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
            el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration, easing: 'cubic-bezier(.23,1,.32,1)' });
        }
    }

    /* ---------------------------------------------------------------- selection ring that glides between tiles */
    function ring(ringEl, target, instant) {
        if (!ringEl) return;
        if (!target || !target.offsetParent) { ringEl.classList.remove('on'); return; }
        const snap = instant || !ringEl.classList.contains('on');
        if (snap) ringEl.classList.add('instant');
        ringEl.style.width = target.offsetWidth + 'px';
        ringEl.style.height = target.offsetHeight + 'px';
        ringEl.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
        ringEl.classList.add('on');
        if (snap) { void ringEl.offsetWidth; ringEl.classList.remove('instant'); }
    }

    /* ---------------------------------------------------------------- question form */
    function shake(el) {
        if (reduce()) return;
        el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-6px)' },
            { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 440, easing: 'ease-out' });
    }
    function setupForm(form) {
        const btn = $('.send-btn', form);
        const label = $('.send-label', btn);
        if (!btn || !label) return;
        const rules = {
            question: (v) => v.trim().length >= 3,
            contact: (v) => /^\+?[\d\s()-]{6,}$/.test(v.trim()) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        };
        const fields = $$('.field', form);
        fields.forEach((f) => {
            const inp = $('input', f);
            inp.addEventListener('input', () => { if (f.classList.contains('err') && (rules[inp.name] || (() => true))(inp.value)) f.classList.remove('err'); });
        });
        let busy = false;
        const setLabel = (html) => swapText(label, html, { html: true, widthOf: btn });
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (busy) return;
            let bad = null;
            for (const f of fields) {
                const inp = $('input', f);
                const ok = (rules[inp.name] || (() => true))(inp.value);
                f.classList.toggle('err', !ok);
                if (!ok) { shake(f); bad = bad || inp; }
            }
            if (bad) { bad.focus({ preventScroll: true }); return; }
            if (form.querySelector('[name="botcheck"]')?.checked) return;

            busy = true;
            btn.disabled = true;
            const w0 = btn.offsetWidth;
            setLabel(W.sending + ' <span class="dots"><i></i><i></i><i></i></span>');
            const data = Object.fromEntries(new FormData(form));
            delete data.botcheck;
            try {
                const [r] = await Promise.all([
                    fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }),
                    sleep(600), // let the sending state read as a state
                ]);
                const j = await r.json().catch(() => ({}));
                if (!r.ok || j.success === false) throw new Error(j.message || 'HTTP ' + r.status);

                // success: the button folds into a check, the text dissolves, confetti
                btn.style.width = btn.offsetWidth + 'px';
                void btn.offsetWidth;
                btn.classList.add('done');
                btn.style.width = btn.offsetHeight + 'px';
                btn.setAttribute('aria-label', W.sent);
                setTimeout(() => { const r2 = btn.getBoundingClientRect(); confetti(r2.left + r2.width / 2, r2.top + r2.height / 2, { count: 120 }); }, 320);
                await Promise.all($$('input[type="text"], input[type="email"], input[type="tel"]', form).map((i) => dissolve(i)));
                form.reset();
                toast(W.thanks, { type: 'success' });
                await sleep(2600);
                btn.classList.remove('done');
                btn.style.width = w0 + 'px';
                setLabel(W.send);
                await sleep(560);
                btn.style.width = '';
                btn.removeAttribute('aria-label');
            } catch (err) {
                console.error(err);
                shake(btn);
                setLabel(W.notSent);
                const q = (data.question || '').trim();
                toast(W.failed, {
                    type: 'error',
                    action: { label: 'WhatsApp', href: 'https://wa.me/37360607028?text=' + encodeURIComponent(q ? W.hello + q : W.question) },
                });
                await sleep(2400);
                setLabel(W.send);
            } finally {
                busy = false;
                btn.disabled = false;
            }
        });
    }

    /* ---------------------------------------------------------------- footer year */
    function setupYear() { $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); }); }

    const FX = window.FX = {
        reduce, toast, swapText, popNumber, odometer, tilt, confetti, dissolve, enhanceSearch, flip, ring, shake, closeMenu() {},
        refresh: setupMoreButtons,
    };

    function init() {
        setupHero();
        setupReveal();
        setupNav();
        setupMenu();
        setupFab();
        setupStats();
        setupStack();
        setupMoreButtons();
        setupSpotlight();
        setupFaq();
        setupCopy();
        $$('form[data-fx-form]').forEach(setupForm);
        setupYear();
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
    else init();
})();
