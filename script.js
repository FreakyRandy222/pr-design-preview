(function () {
  var video = document.getElementById('heroVideo');
  var pauseBtn = document.getElementById('pauseBtn');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');

  if (video && pauseBtn) {
    // Video: honour "reduce motion", and let visitors pause it.
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { video.removeAttribute('autoplay'); video.pause(); setPaused(true); }

    function setPaused(p) {
      pauseBtn.classList.toggle('paused', p);
      pauseBtn.setAttribute('aria-label', p ? 'Play background video' : 'Pause background video');
    }
    pauseBtn.addEventListener('click', function () {
      if (video.paused) { video.play(); setPaused(false); } else { video.pause(); setPaused(true); }
    });
  }

  // Header shrinks to one slim row once you scroll
  var header = document.getElementById('siteHeader');
  // The header is fixed, so measure it (un-shrunk) and push the video down by exactly that much.
  function setOffset() {
    var was = header.classList.contains('scrolled');
    header.classList.add('measuring');
    header.classList.remove('scrolled');
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
    if (was) header.classList.add('scrolled');
    header.classList.remove('measuring');
  }
  setOffset();
  window.addEventListener('resize', setOffset);
  window.addEventListener('load', setOffset);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setOffset);
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone menu: open and close the sub-pages
  document.querySelectorAll('.sub-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.parentNode, o = li.classList.toggle('open');
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });

  // Phone menu
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.textContent = open ? 'Close' : 'Menu';
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Healing page: one shared audio player, one topic open at a time
  var audio = document.getElementById('sessionAudio');
  if (audio) {
    var player = document.getElementById('player');
    var now = document.getElementById('nowPlaying');
    var tracks = Array.prototype.slice.call(document.querySelectorAll('.track'));
    var current = null;
    // Leave room under the footer for the player bar, so it never covers the bottom of the page
    function padForPlayer() { document.body.style.paddingBottom = player.hidden ? '' : player.offsetHeight + 'px'; }
    window.addEventListener('resize', padForPlayer);
    function playTrack(btn) {
      current = btn;
      tracks.forEach(function (t) { t.classList.toggle('playing', t === btn); });
      audio.src = btn.getAttribute('data-src');
      now.textContent = btn.getAttribute('data-title');
      player.hidden = false;
      padForPlayer();
      audio.play();
    }
    tracks.forEach(function (b) { b.addEventListener('click', function () { playTrack(b); }); });
    audio.addEventListener('ended', function () {
      var list = Array.prototype.slice.call(current.closest('.tracks').querySelectorAll('.track'));
      var next = list[list.indexOf(current) + 1];
      if (next) playTrack(next);
    });
    document.getElementById('playerClose').addEventListener('click', function () {
      audio.pause(); player.hidden = true; padForPlayer();
      tracks.forEach(function (t) { t.classList.remove('playing'); });
    });
    var groups = document.querySelectorAll('.session-group');
    groups.forEach(function (g) {
      g.addEventListener('toggle', function () {
        if (g.open) groups.forEach(function (o) { if (o !== g) o.open = false; });
      });
    });
  }
})();

// Photo popup (lightbox) for linked pictures on the History page: close, next, previous, captions.
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.history-page a[href$=".jpg"]'));
  if (!links.length) return;

  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.hidden = true;
  box.innerHTML =
    '<button class="lb-close" type="button" aria-label="Close photo">Close &times;</button>' +
    '<button class="lb-nav lb-prev" type="button" aria-label="Previous photo">&#8249;</button>' +
    '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap"></figcaption></figure>' +
    '<button class="lb-nav lb-next" type="button" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(box);

  var img = box.querySelector('.lb-img');
  var cap = box.querySelector('.lb-cap');
  var index = 0, opener = null;

  function show(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    var thumb = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = (a.getAttribute('title') || '') + '  (' + (index + 1) + ' of ' + links.length + ')';
  }
  function open(i, from) {
    opener = from;
    show(i);
    box.hidden = false;
    document.body.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove('lb-open');
    if (opener) opener.focus();
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(i, a); });
  });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
  });

  // swipe on phones
  var startX = null;
  box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
