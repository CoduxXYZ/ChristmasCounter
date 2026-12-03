/* Background Christmas music with an on/off button.
   Browsers block autoplay with sound, so the music starts on the first click, tap or key press.
   The choice (on/off) and the playback position are remembered, so it carries between pages. */
(function () {
    'use strict';
    var KEY_ON = 'xmas-music-on', KEY_T = 'xmas-music-t';
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    var audio = new Audio('music.mp3');
    audio.loop = true;
    audio.volume = 0.5;
    audio.preload = 'auto';

    var want = get(KEY_ON) !== '0';
    var t = parseFloat(get(KEY_T));
    if (t > 0) audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = t % (audio.duration || t + 1); } catch (e) {} }, { once: true });

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ghost music-btn';
    document.body.appendChild(btn);

    function ui() {
        if (!want)             { btn.textContent = '🔇 Music off';  btn.setAttribute('aria-pressed', 'false'); }
        else if (audio.paused) { btn.textContent = '🎵 Play music'; btn.setAttribute('aria-pressed', 'false'); }
        else                   { btn.textContent = '🔊 Music on';   btn.setAttribute('aria-pressed', 'true'); }
        btn.title = 'Music: Epic Christmas by Maxko Music';
    }
    function play() {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { ui(); });
    }

    btn.addEventListener('click', function () {
        want = !want;
        put(KEY_ON, want ? '1' : '0');
        if (want) play(); else audio.pause();
        ui();
    });
    audio.addEventListener('play', ui);
    audio.addEventListener('pause', ui);

    function firstGesture(e) {
        if (btn.contains(e.target)) return;      // the button handles itself
        if (want && audio.paused) play();
        ['pointerdown', 'keydown', 'touchstart'].forEach(function (n) { document.removeEventListener(n, firstGesture, true); });
    }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (n) { document.addEventListener(n, firstGesture, true); });

    setInterval(function () { if (!audio.paused) put(KEY_T, audio.currentTime.toFixed(1)); }, 1000);
    window.addEventListener('pagehide', function () { put(KEY_T, audio.currentTime.toFixed(1)); });

    ui();
    if (want) play();                             // works if the browser allows autoplay
})();
