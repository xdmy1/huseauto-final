/* Temporary: a bar to compare homepage layouts (Actual / A / B / C) so the owner can pick one.
   Shown to every visitor on the homepage and its variants. Remove together with index-a/b/c.html
   (and the X-Robots-Tag rule in vercel.json) once a layout is chosen. */
(function () {
    var pages = [['Actual', '/', 'index.html'], ['A', '/index-a.html', 'index-a.html'], ['B', '/index-b.html', 'index-b.html'], ['C', '/index-c.html', 'index-c.html']];
    var cur = location.pathname.split('/').pop() || 'index.html';
    function mount() {
        var bar = document.createElement('nav');
        bar.setAttribute('aria-label', 'Variante de design');
        bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:3px;padding:4px;border-radius:999px;background:rgba(15,23,42,.92);box-shadow:0 12px 32px -10px rgba(0,0,0,.55);font:700 13px/1 system-ui,-apple-system,sans-serif;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)';
        pages.forEach(function (p) {
            var a = document.createElement('a');
            var on = p[2] === cur;
            a.href = p[1];
            a.textContent = p[0];
            if (on) a.setAttribute('aria-current', 'page');
            a.style.cssText = 'padding:9px 15px;border-radius:999px;text-decoration:none;color:' + (on ? '#0f172a' : '#fff') + ';background:' + (on ? '#fff' : 'transparent');
            bar.appendChild(a);
        });
        document.body.appendChild(bar);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
