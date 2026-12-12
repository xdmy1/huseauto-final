/* Homepage variant A (preview): the seat-cover set in the hero.
   Entrance once the picture is decoded, a gentle lift while the page scrolls (the ground shadow shrinks),
   and a spring-smoothed pointer parallax on desktop. Transform only; plain JS, no libraries. */
(function () {
    'use strict';
    var doc = document;
    var visual = doc.querySelector('.a-hero-visual');
    if (!visual) return;
    var img = visual.querySelector('.a-seats');
    var par = visual.querySelector('.a-par');
    var shadow = visual.querySelector('.a-shadow');
    var glow = visual.querySelector('.a-hero-glow');
    var panel = doc.querySelector('.a-hero-panel');
    var tire = doc.querySelector('.a-hero-tire');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)');
    var fine = matchMedia('(hover: hover) and (pointer: fine)');
    var now = function () { return doc.timeline ? doc.timeline.currentTime : performance.now(); };

    /* ---------------------------------------------------------------- entrance
       The CSS shows the picture by itself at 2.8 s (failsafe), so only play the entrance before that. */
    var entered = false;
    function enter() {
        if (entered) return;
        entered = true;
        if (now() > 2500) return;
        visual.classList.add('a-in');
    }
    var start = now();
    var ready = img && img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    ready.then(function () { setTimeout(enter, Math.max(0, 380 - (now() - start))); });
    setTimeout(enter, 2200);

    if (!par || reduce.matches) return;

    /* ---------------------------------------------------------------- one place that writes the transforms */
    var x = 0, y = 0;          // pointer offset, -1..1 (spring-smoothed)
    var lift = 0;              // scroll lift in px
    function render() {
        par.style.transform = 'translate3d(' + (x * 18).toFixed(2) + 'px,' + (y * 12 - lift).toFixed(2) + 'px,0) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 8).toFixed(2) + 'deg)';
        if (shadow) {
            shadow.style.translate = (x * 9).toFixed(2) + 'px ' + (y * 3).toFixed(2) + 'px';
            shadow.style.scale = String((1 - lift / 240).toFixed(3));
        }
        if (glow) glow.style.transform = 'translate3d(' + (x * -26).toFixed(2) + 'px,' + (y * -18 + lift * 0.35).toFixed(2) + 'px,0)';
        if (tire) tire.style.transform = 'translate3d(' + (x * -12).toFixed(2) + 'px,' + (y * -8).toFixed(2) + 'px,0)';
    }

    /* ---------------------------------------------------------------- scroll lift (every device)
       Beside the copy (desktop) the set can rise freely; stacked under the buttons (phone, tablet) only a little. */
    var wide = matchMedia('(min-width: 1024px)');
    var sraf = 0;
    function onScroll() {
        var max = wide.matches ? 44 : 20;
        var next = Math.min(max, scrollY * (wide.matches ? 0.07 : 0.045));
        if (next === lift) return;
        lift = next;
        if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; render(); });
    }
    addEventListener('scroll', onScroll, { passive: true });
    wide.addEventListener('change', onScroll);
    onScroll();

    /* ---------------------------------------------------------------- pointer parallax (desktop, spring) */
    if (!panel || !fine.matches) return;
    var tx = 0, ty = 0, vx = 0, vy = 0, raf = 0, rect = null;
    function frame() {
        vx = (vx + (tx - x) * 0.065) * 0.8;
        vy = (vy + (ty - y) * 0.065) * 0.8;
        x += vx; y += vy;
        render();
        var moving = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 0.0006;
        raf = moving ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    panel.addEventListener('pointerenter', function () { rect = panel.getBoundingClientRect(); });
    panel.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (!rect) rect = panel.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        kick();
    });
    panel.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    addEventListener('scroll', function () { rect = null; }, { passive: true });
    addEventListener('resize', function () { rect = null; });
})();

/* The contact button (built by fx.js) has the same ink as the footer: while the footer is behind it,
   .a-on-dark switches its bubbles to a lighter slate so the opened menu still reads. */
(function () {
    'use strict';
    function init() {
        var fab = document.querySelector('.fab');
        var footer = document.querySelector('footer.a-footer');
        if (!fab || !footer || !('IntersectionObserver' in window)) return;
        // "behind it" = the footer has reached the button's middle, about 54 px above the bottom edge
        new IntersectionObserver(function (entries) {
            fab.classList.toggle('a-on-dark', entries[entries.length - 1].isIntersecting);
        }, { rootMargin: '0px 0px -54px 0px' }).observe(footer);
    }
    // fx.js builds the button on DOMContentLoaded; this listener is added after its own, so it runs later
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
