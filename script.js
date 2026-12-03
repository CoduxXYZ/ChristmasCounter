/* Countdown logic for index.html
   - Counts down to 00:00 on 25 December (your local time) and rolls over to next year automatically.
   - Change CHRISTMAS_HOUR / CHRISTMAS_MINUTE (or the day) below to count to a different moment,
     e.g. 18:00 on Christmas Eve = day 24, hour 18.
   - For testing, open index.html?now=2026-12-24T23:59:50 to pretend it is that time. */
(function () {
    'use strict';

    const TARGET_MONTH  = 11;  // 0 = Jan … 11 = Dec
    const TARGET_DAY    = 25;
    const TARGET_HOUR   = 0;
    const TARGET_MINUTE = 0;

    const els = {
        days: document.getElementById('days'),
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds'),
        subtitle: document.getElementById('subtitle')
    };

    // Optional fake "now" for testing
    const fake = new URLSearchParams(location.search).get('now');
    const fakeStart = fake ? new Date(fake).getTime() : NaN;
    const loadedAt = Date.now();
    function currentTime() {
        return isNaN(fakeStart) ? Date.now() : fakeStart + (Date.now() - loadedAt);
    }

    function targetFor(now) {
        const d = new Date(now);
        const y = d.getFullYear();
        const t = new Date(y, TARGET_MONTH, TARGET_DAY, TARGET_HOUR, TARGET_MINUTE, 0).getTime();
        const endOfDay = new Date(y, TARGET_MONTH, TARGET_DAY + 1).getTime();
        if (now < t) return { time: t, christmas: false };
        if (now < endOfDay) return { time: t, christmas: true };            // it IS Christmas Day
        return { time: new Date(y + 1, TARGET_MONTH, TARGET_DAY, TARGET_HOUR, TARGET_MINUTE, 0).getTime(), christmas: false };
    }

    const last = {};
    function setValue(key, value) {
        const text = key === 'days' ? String(value) : String(value).padStart(2, '0');
        if (last[key] === text) return;
        const first = last[key] === undefined;
        last[key] = text;
        els[key].textContent = text;
        if (!first && els[key].animate) {
            els[key].animate(
                [{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
                { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }
            );
        }
    }

    function tick() {
        const now = currentTime();
        const { time, christmas } = targetFor(now);
        document.body.classList.toggle('is-christmas', christmas);

        if (christmas) {
            els.subtitle.textContent = 'It\'s Christmas Day! 🎅';
            ['days', 'hours', 'minutes', 'seconds'].forEach(k => setValue(k, 0));
            return;
        }

        const dist = Math.max(0, time - now);
        setValue('days',    Math.floor(dist / 86400000));
        setValue('hours',   Math.floor(dist % 86400000 / 3600000));
        setValue('minutes', Math.floor(dist % 3600000 / 60000));
        setValue('seconds', Math.floor(dist % 60000 / 1000));
        els.subtitle.textContent = 'Until Christmas ' + (TARGET_HOUR === 0 && TARGET_MINUTE === 0 ? 'morning' : 'time');
    }

    tick();
    setInterval(tick, 250);   // fires often so the seconds never lag or skip
})();
