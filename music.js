/* Song previews on the Personal Projects page.
   Each .track has a play button with data-src pointing at a short MP3 preview.
   Only one preview plays at a time, and each fades in and out gently. */
(function () {
  var FADE = 1.2; // seconds
  var current = null;

  function setVolume(audio) {
    var t = audio.currentTime;
    var d = audio.duration || 30;
    var v = Math.min(1, t / FADE, (d - t) / FADE);
    audio.volume = Math.max(0, Math.min(1, v));
  }

  function stop(track) {
    track.audio.pause();
    track.el.classList.remove('is-playing');
    track.button.setAttribute('aria-label', 'Play a preview of ' + track.title);
    if (track.video) track.video.pause();
    if (current === track) current = null;
  }

  function play(track) {
    if (current && current !== track) stop(current);
    current = track;
    if (track.audio.ended) track.audio.currentTime = 0;
    setVolume(track.audio);
    track.audio.play().catch(function () { stop(track); });
    track.el.classList.add('is-playing', 'has-played');
    track.button.setAttribute('aria-label', 'Pause the preview of ' + track.title);
    if (track.video) track.video.play().catch(function () {});
  }

  document.querySelectorAll('.track').forEach(function (el) {
    var button = el.querySelector('.track-play');
    var bar = el.querySelector('.track-progress span');
    var track = {
      el: el,
      button: button,
      title: el.querySelector('figcaption strong').textContent,
      audio: new Audio(),
      video: el.querySelector('.track-video')
    };
    track.audio.preload = 'none';
    track.audio.src = button.getAttribute('data-src');

    // Update the fade and progress bar every frame while playing, so both move smoothly
    function tick() {
      setVolume(track.audio);
      if (track.audio.duration) bar.style.width = (track.audio.currentTime / track.audio.duration) * 100 + '%';
      if (!track.audio.paused) requestAnimationFrame(tick);
    }
    track.audio.addEventListener('playing', tick);
    track.audio.addEventListener('ended', function () {
      stop(track);
      bar.style.width = '0';
      el.classList.remove('has-played');
    });

    button.addEventListener('click', function () {
      if (el.classList.contains('is-playing')) stop(track); else play(track);
    });
  });
})();
