// Makes every page open at the top, including after a refresh.
(function () {
  // After a jump to a section, take the "#..." off the address,
  // so refreshing or sharing the page doesn't open it halfway down.
  function cleanAddress() {
    if (!location.hash) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }

  // How the visitor got here: 'navigate', 'reload' or 'back_forward'
  var nav = performance.getEntriesByType('navigation')[0];
  var type = nav ? nav.type : 'navigate';
  if (type === 'reload') cleanAddress();

  // Start at the top, except when coming back with the Back button
  // or following a link to a section, such as Contact.
  if (type !== 'back_forward' && !location.hash) {
    history.scrollRestoration = 'manual';
    // Switch it back on when leaving, so the Back button still returns to the same place.
    window.addEventListener('pagehide', function () { history.scrollRestoration = 'auto'; });

    // Some browsers go back to the old place anyway, so move up unless the visitor is already scrolling.
    var touched = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown', 'hashchange'].forEach(function (name) {
      window.addEventListener(name, function () { touched = true; }, { once: true, passive: true });
    });
    var goToTop = function () { if (!touched) window.scrollTo({ top: 0, behavior: 'instant' }); };
    document.addEventListener('DOMContentLoaded', goToTop);
    window.addEventListener('load', goToTop);
  }

  window.addEventListener('hashchange', cleanAddress);
  // Wait a moment so links from other pages can reach their section first.
  window.addEventListener('load', function () { setTimeout(cleanAddress, 300); });
})();
