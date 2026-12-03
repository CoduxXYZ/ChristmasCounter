/* Shared decorations for every page: bauble garland, snowfall, flying Santa, video fallback.
   No external libraries – everything uses CSS and the Web Animations API, so it works offline. */
(function () {
    'use strict';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----- Festive letters: colour each letter of .festive headings ----- */
    document.querySelectorAll('.festive').forEach(function (el) {
        var text = el.textContent, i = 0;
        el.setAttribute('aria-label', text);
        el.textContent = '';
        var word = null;
        Array.from(text).forEach(function (chr) {
            if (chr === ' ') { el.appendChild(document.createTextNode(' ')); word = null; return; }
            if (!word) { word = document.createElement('span'); word.className = 'word'; el.appendChild(word); }
            var sp = document.createElement('span');
            sp.className = 'ch c' + (i % 4);
            sp.style.setProperty('--i', i);
            sp.setAttribute('aria-hidden', 'true');
            sp.textContent = chr;
            word.appendChild(sp);
            i++;
        });
    });

    /* ----- Garland with baubles that drop in and bounce ----- */
    const garland = document.querySelector('.garland');
    if (garland) {
        const colors = ['#e63946', '#ffd166', '#3a86ff', '#9b5de5', '#2ec4b6', '#ff7b00', '#d90429'];
        const count = window.innerWidth < 640 ? 5 : 8;
        for (let i = 0; i < count; i++) {
            const size = 26 + Math.round(Math.random() * 26);
            const string = 18 + Math.round(Math.random() * 60);
            const wrap = document.createElement('div');
            wrap.className = 'bauble-wrap';
            wrap.style.left = ((i + 0.5) / count * 100) + '%';
            wrap.style.marginLeft = (-size / 2) + 'px';
            wrap.style.animationDelay = (-Math.random() * 3) + 's';
            wrap.style.animationDuration = (3 + Math.random() * 2) + 's';
            wrap.innerHTML =
                '<div class="bauble-string" style="height:' + string + 'px"></div>' +
                '<div class="bauble" style="width:' + size + 'px;height:' + size + 'px;' +
                'background:radial-gradient(circle at 35% 30%, #fff8 0, ' + colors[i % colors.length] + ' 45%, #0006 130%)"></div>';
            garland.appendChild(wrap);
            if (!reduced && wrap.animate) {
                wrap.animate(
                    [
                        { transform: 'translateY(-120vh)', offset: 0 },
                        { transform: 'translateY(0)', offset: 0.55, easing: 'ease-in' },
                        { transform: 'translateY(-40px)', offset: 0.72, easing: 'ease-out' },
                        { transform: 'translateY(0)', offset: 0.86, easing: 'ease-in' },
                        { transform: 'translateY(-10px)', offset: 0.93, easing: 'ease-out' },
                        { transform: 'translateY(0)', offset: 1 }
                    ],
                    { duration: 1700, delay: i * 180, fill: 'backwards' }
                );
            }
        }
    }

    /* ----- Snow ----- */
    if (!reduced) {
        const n = window.innerWidth < 640 ? 70 : 140;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < n; i++) {
            const f = document.createElement('div');
            const s = 3 + Math.random() * 7;
            f.className = 'snowflake';
            f.style.width = f.style.height = s + 'px';
            f.style.left = (Math.random() * 100) + 'vw';
            f.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
            f.style.setProperty('--o', (0.4 + Math.random() * 0.5).toFixed(2));
            f.style.animationDuration = (7 + Math.random() * 8) + 's';
            f.style.animationDelay = (-Math.random() * 15) + 's';
            f.style.filter = 'blur(' + (s > 7 ? 1 : 0) + 'px)';
            frag.appendChild(f);
        }
        document.body.appendChild(frag);
    }

    /* ----- Santa flying across the sky ----- */
    const santa = document.getElementById('santa');
    if (santa && !reduced && santa.animate) {
        const fly = () => {
            const w = santa.offsetWidth || 300;
            santa.style.top = (10 + Math.random() * 18) + '%';
            const a = santa.animate(
                [{ transform: 'translateX(-' + w + 'px)' }, { transform: 'translateX(' + (window.innerWidth + 40) + 'px)' }],
                { duration: 12000 + Math.random() * 4000, easing: 'linear' }
            );
            a.onfinish = () => setTimeout(fly, 1500);
        };
        fly();
        const bob = santa.firstElementChild;
        if (bob && bob.animate) {
            bob.animate(
                [
                    { transform: 'translateY(30px) rotate(-8deg)' },
                    { transform: 'translateY(-30px) rotate(8deg)' }
                ],
                { duration: 2400, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }
            );
        }
    }

    /* ----- Video: make sure it plays; fall back to the green backdrop if it can't ----- */
    const vid = document.getElementById('video-bg');
    if (vid) {
        vid.muted = true;
        const p = vid.play();
        if (p && p.catch) p.catch(() => { vid.style.display = 'none'; });
        vid.addEventListener('error', () => { vid.style.display = 'none'; }, true);
    }
})();
