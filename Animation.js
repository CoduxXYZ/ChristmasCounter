/* Present game: choose a gift → mash F (or tap Shake!) to fill the meter → it pops open. */
(function () {
    'use strict';

    // ---- Tuning ----
    const PER_PRESS = 8;        // % added per shake
    const DECAY_PER_SEC = 20;   // % lost per second while you're not shaking
    const SMOKE_MS = 1500;      // how long the smoke plays before the prize appears

    const PRIZES = [
        { e: '🧦', t: 'Fluffy Christmas Socks', d: 'Warm toes for the whole winter.' },
        { e: '🍪', t: 'Cookies & Milk', d: 'Fresh from the oven. Save one for Santa!' },
        { e: '🦌', t: 'Rudolph\'s Red Nose', d: 'Guaranteed to light up any foggy night.' },
        { e: '☕', t: 'Hot Chocolate Voucher', d: 'Extra marshmallows. Obviously.' },
        { e: '🎟️', t: 'Golden Ticket', d: 'One wish granted. Terms and conditions: be nice.' },
        { e: '🧣', t: 'Cosy Scarf', d: 'Knitted by elves, tested in the snow.' },
        { e: '🎮', t: 'Game Night', d: 'Winner picks the snacks.' },
        { e: '⛄', t: 'Snowman Kit', d: 'Carrot nose and coal buttons included.' },
        { e: '🔔', t: 'Silver Sleigh Bell', d: 'Ring it and hear the reindeer coming.' },
        { e: '🎄', t: 'Mini Christmas Tree', d: 'Fully decorated, zero needles to sweep up.' }
    ];

    const $ = (s) => document.querySelector(s);
    const stage = $('#stage'), giftsEl = $('#gifts'), hint = $('#hint');
    const shakeBtn = $('#shake-btn'), againBtn = $('#again-btn'), homeBtn = $('#home-btn');
    const slots = [...giftsEl.querySelectorAll('.slot')];

    let state = 'choose';       // choose → shake → opening → done
    let progress = 0;
    let chosen = null, ring = null;
    let lastPrize = -1;
    let lastFrame = 0;

    // ---- Draw the gift boxes as inline SVG ----
    function giftSVG(box, ribbon) {
        return '<span class="gift-inner"><svg viewBox="0 0 200 200" aria-hidden="true">' +
            '<rect x="25" y="85" width="150" height="100" rx="8" fill="' + box + '"/>' +
            '<rect x="25" y="85" width="150" height="100" rx="8" fill="url(#shade)" opacity=".25"/>' +
            '<rect x="88" y="85" width="24" height="100" fill="' + ribbon + '"/>' +
            '<rect x="15" y="62" width="170" height="36" rx="8" fill="' + box + '"/>' +
            '<rect x="15" y="62" width="170" height="36" rx="8" fill="#fff" opacity=".15"/>' +
            '<rect x="88" y="62" width="24" height="36" fill="' + ribbon + '"/>' +
            '<path d="M100 62 C 60 10, 20 30, 62 62 Z" fill="' + ribbon + '"/>' +
            '<path d="M100 62 C 140 10, 180 30, 138 62 Z" fill="' + ribbon + '"/>' +
            '<circle cx="100" cy="62" r="11" fill="' + ribbon + '" stroke="rgba(0,0,0,.2)" stroke-width="2"/>' +
            '<defs><linearGradient id="shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>' +
            '</svg></span>';
    }
    slots.forEach(function (slot) {
        const b = slot.querySelector('.gift');
        b.innerHTML = giftSVG(b.dataset.box, b.dataset.ribbon);
        b.addEventListener('click', function () { choose(slot); });
    });

    function setHint(html) { hint.innerHTML = html; }

    // ---- Step 1: choose a gift ----
    function choose(slot) {
        if (state !== 'choose') return;
        state = 'shake';
        chosen = slot;
        const btn = slot.querySelector('.gift');
        btn.classList.add('chosen');
        btn.disabled = false;

        // FLIP: fade the others out, then glide the chosen one to the middle
        const others = slots.filter(function (s) { return s !== slot; });
        const first = slot.getBoundingClientRect();
        others.forEach(function (s) {
            s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards', easing: 'linear' });
        });
        setTimeout(function () {
            others.forEach(function (s) { s.hidden = true; s.style.display = 'none'; });
            const last = slot.getBoundingClientRect();
            slot.animate(
                [{ transform: 'translate(' + (first.left - last.left) + 'px,' + (first.top - last.top) + 'px)' }, { transform: 'none' }],
                { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' }
            );
        }, 420);

        ring = document.createElement('div');
        ring.className = 'ring';
        slot.appendChild(ring);

        progress = 0;
        shakeBtn.hidden = false;
        setHint('Mash <kbd>F</kbd> (or tap <b>Shake!</b>) to fill the meter!');
        lastFrame = performance.now();
        requestAnimationFrame(loop);
    }

    // ---- Step 2: shake ----
    function shake() {
        if (state !== 'shake') return;
        progress = Math.min(100, progress + PER_PRESS);
        paint();
        const g = chosen.querySelector('.gift');
        const amp = 6 + progress * 0.14;
        g.animate(
            [
                { transform: 'translateX(0) rotate(0)' },
                { transform: 'translateX(' + (-amp) + 'px) rotate(' + (-amp * 0.5) + 'deg)' },
                { transform: 'translateX(' + amp + 'px) rotate(' + (amp * 0.5) + 'deg)' },
                { transform: 'translateX(' + (-amp * 0.6) + 'px) rotate(' + (-amp * 0.3) + 'deg)' },
                { transform: 'translateX(0) rotate(0)' }
            ],
            { duration: 260, easing: 'ease-in-out' }
        );
        if (progress >= 100) openPresent();
    }

    function paint() {
        if (ring) ring.style.setProperty('--p', progress.toFixed(1));
    }

    function loop(now) {
        if (state !== 'shake') return;
        const dt = Math.min(0.1, (now - lastFrame) / 1000);
        lastFrame = now;
        if (progress > 0) {
            progress = Math.max(0, progress - DECAY_PER_SEC * dt);
            paint();
        }
        requestAnimationFrame(loop);
    }

    document.addEventListener('keydown', function (e) {
        if ((e.key === 'f' || e.key === 'F') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            shake();
        }
    });
    shakeBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); shake(); });
    shakeBtn.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });

    // ---- Step 3: open ----
    function openPresent() {
        state = 'opening';
        shakeBtn.hidden = true;
        if (ring) { ring.remove(); ring = null; }
        setHint('Here it comes… ✨');

        const btn = chosen.querySelector('.gift');
        btn.classList.add('opened');

        const smoke = document.createElement('img');
        smoke.className = 'smoke';
        smoke.alt = '';
        smoke.src = 'smoke-10073.gif?' + Date.now();   // restart the GIF from frame 1
        chosen.appendChild(smoke);

        // gift shrinks away inside the smoke
        btn.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6)' }],
            { duration: SMOKE_MS * 0.6, delay: SMOKE_MS * 0.25, fill: 'forwards', easing: 'ease-in' });

        setTimeout(function () { reveal(smoke); }, SMOKE_MS);
    }

    function reveal(smoke) {
        smoke.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = function () { smoke.remove(); };

        let i;
        do { i = Math.floor(Math.random() * PRIZES.length); } while (i === lastPrize && PRIZES.length > 1);
        lastPrize = i;
        const p = PRIZES[i];

        const card = document.createElement('div');
        card.className = 'prize';
        card.innerHTML = '<div class="prize-emoji">' + p.e + '</div><h2></h2><p></p>';
        card.querySelector('h2').textContent = p.t;      // textContent keeps it safe even if prizes are edited later
        card.querySelector('p').textContent = p.d;
        const slot = document.createElement('div');
        slot.className = 'prize-slot';
        slot.appendChild(card);
        stage.appendChild(slot);
        chosen.style.display = 'none';

        card.animate(
            [{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(3deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0)', opacity: 1 }],
            { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }
        );
        confetti();

        state = 'done';
        setHint('You got: <b></b> 🎉');
        hint.querySelector('b').textContent = p.t;
        againBtn.hidden = false;
        homeBtn.hidden = false;
        againBtn.focus({ preventScroll: true });
    }

    function confetti() {
        const colors = ['#e63946', '#ffd166', '#3a86ff', '#2ec4b6', '#9b5de5', '#fff'];
        const cx = window.innerWidth / 2, cy = window.innerHeight * 0.4;
        for (let i = 0; i < 90; i++) {
            const c = document.createElement('div');
            c.className = 'confetti';
            c.style.background = colors[i % colors.length];
            c.style.borderRadius = Math.random() < .4 ? '50%' : '2px';
            document.body.appendChild(c);
            const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 360;
            const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 120;
            c.animate(
                [
                    { transform: 'translate(' + cx + 'px,' + cy + 'px) rotate(0)', opacity: 1 },
                    { transform: 'translate(' + (cx + dx) + 'px,' + (cy + dy) + 'px) rotate(' + (Math.random() * 720) + 'deg)', opacity: 1, offset: .45 },
                    { transform: 'translate(' + (cx + dx * 1.2) + 'px,' + (cy + dy + 420) + 'px) rotate(' + (Math.random() * 1080) + 'deg)', opacity: 0 }
                ],
                { duration: 1800 + Math.random() * 1200, easing: 'cubic-bezier(.2,.7,.4,1)' }
            ).onfinish = function () { c.remove(); };
        }
    }

    // ---- Reset ----
    againBtn.addEventListener('click', function () {
        const old = stage.querySelector('.prize-slot');
        if (old) old.remove();
        slots.forEach(function (s) {
            s.hidden = false; s.style.display = ''; s.getAnimations().forEach(function (a) { a.cancel(); });
            const b = s.querySelector('.gift');
            b.classList.remove('chosen', 'opened');
            b.getAnimations().forEach(function (a) { a.cancel(); });
            const r = s.querySelector('.ring'); if (r) r.remove();
        });
        againBtn.hidden = true; homeBtn.hidden = true;
        chosen = null; progress = 0; state = 'choose';
        setHint('Click a present to choose it 🎁');
    });
})();
