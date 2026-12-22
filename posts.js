// Opens a drama's top post in a pop-up player.
// Each link works without this script too: it simply opens the original post.
(function () {
  const box = document.getElementById('post-player');
  if (!box || !box.showModal) return;

  const frameWrap = box.querySelector('.player-frame');
  const title = box.querySelector('.player-title');
  const original = box.querySelector('.player-original');
  const stat = box.querySelector('.player-stat');
  let frame = null;

  // Each platform's own embed address
  const platforms = {
    TikTok: function (url) { return 'https://www.tiktok.com/player/v1/' + url.split('/video/')[1]; },
    Instagram: function (url) { return url + 'embed/'; },
    Facebook: function (url) { return 'https://www.facebook.com/plugins/video.php?show_text=false&width=360&height=640&href=' + encodeURIComponent(url); }
  };

  // Removing the frame also stops the video
  function clear() {
    if (frame) frame.remove();
    frame = null;
  }

  function open(link) {
    clear();
    const name = Object.keys(platforms).find(function (p) { return link.hostname.endsWith(p.toLowerCase() + '.com'); });
    stat.textContent = link.dataset.stat;
    title.textContent = link.dataset.title;
    original.href = link.href;
    original.textContent = 'Open on ' + name;

    // Nothing is loaded from the platforms until this moment
    frame = document.createElement('iframe');
    frame.src = platforms[name](link.href);
    frame.title = link.dataset.title;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    if (name === 'Instagram') frame.setAttribute('scrolling', 'no');
    else frame.className = 'is-portrait';
    frameWrap.classList.remove('is-blocked');
    frameWrap.append(frame);
    box.showModal();
  }

  document.querySelectorAll('a[data-post]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      open(link);
    });
  });

  // Close on the button or a click outside
  box.addEventListener('click', function (event) {
    if (event.target === box || event.target.closest('.player-close')) box.close();
  });
  box.addEventListener('close', function () {
    if (!box.open) clear();
  });

  // Instagram reports how tall its post is
  window.addEventListener('message', function (event) {
    if (!frame || event.source !== frame.contentWindow || event.origin !== 'https://www.instagram.com') return;
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (data.type === 'MEASURE' && data.details.height > 200) frame.style.height = data.details.height + 'px';
    } catch (error) { /* not a size message */ }
  });

  // Some places block outside videos: show the message behind the frame instead
  document.addEventListener('securitypolicyviolation', function (event) {
    if (frame && /frame-src|child-src|default-src/.test(event.effectiveDirective)) {
      frame.remove();
      frame = null;
      frameWrap.classList.add('is-blocked');
    }
  });
})();
