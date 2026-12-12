/* Homepage layout variant B (preview): depth for the dark hero.
   - nav: while the bar still sits over the dark hero it stays dark glass with white text,
     over the light sections it is the frosted white bar (fx.js adds .scrolled, we add .b-on-hero)
   - the seat set leans toward the cursor (FX.tilt from fx.js) and a soft warm light follows it
   - the stage drifts a little slower than the page while scrolling
   Transform / opacity only; with reduced motion only the nav state runs. */
(function () {
    'use strict';
    function init() {
        const hero = document.querySelector('.b-hero');
        const nav = document.querySelector('body > nav');
        if (!hero) return;
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

        const par = hero.querySelector('.b-stage__par');
        const copy = hero.querySelector('.b-hero__copy');
        let ticking = false;
        const update = () => {
            ticking = false;
            const y = scrollY;
            const r = hero.getBoundingClientRect();
            if (nav) nav.classList.toggle('b-on-hero', r.bottom > nav.offsetHeight + 4);
            if (reduce || y > r.height * 1.1 + 200) return;
            const h = r.height || innerHeight;
            const k = innerWidth < 1024 ? 0.05 : 0.16;   // on narrow screens the spec list sits right under the stage
            if (par) par.style.transform = `translate3d(0, ${(y * k).toFixed(1)}px, 0)`;
            if (copy) {
                copy.style.transform = `translate3d(0, ${(y * -0.06).toFixed(1)}px, 0)`;
                copy.style.opacity = Math.max(0, 1 - Math.max(0, y - h * 0.25) / (h * 0.75)).toFixed(3);
            }
        };
        const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
        addEventListener('scroll', queue, { passive: true });
        addEventListener('resize', queue);
        update();
        if (reduce) return;

        // the render leans toward the cursor anywhere over the hero
        const tiltEl = hero.querySelector('.b-stage__tilt');
        if (fine && tiltEl && window.FX && FX.tilt) FX.tilt(tiltEl, { max: 4.5, scale: 1, hit: hero });

        // a warm light that trails the cursor
        const light = hero.querySelector('.b-glow--cursor');
        if (fine && light) {
            let tx = 0, ty = 0, x = 0, y = 0, raf = 0, placed = false;
            const frame = () => {
                x += (tx - x) * 0.08; y += (ty - y) * 0.08;
                light.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
                raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(frame) : 0;
            };
            hero.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                const r = hero.getBoundingClientRect();
                tx = e.clientX - r.left; ty = e.clientY - r.top;
                if (!placed) { x = tx; y = ty; placed = true; }
                light.classList.add('on');
                if (!raf) raf = requestAnimationFrame(frame);
            });
            hero.addEventListener('pointerleave', () => light.classList.remove('on'));
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
