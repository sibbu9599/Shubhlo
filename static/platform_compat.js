/**
 * Shubhlo Cross-Platform Compatibility Layer
 * Enhances macOS (Safari/Chrome/Firefox), iOS (iPhone/iPad Safari & PWA),
 * and Android (Chrome/Samsung Internet) ergonomics without altering page logic.
 */
(function () {
  function syncViewportHeight() {
    var vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || window.innerHeight;
    document.documentElement.style.setProperty('--app-dvh', vh + 'px');

    // Keep open AI chat window clear of iOS/Android virtual keyboard
    var chatWin = document.getElementById('shubhlo-chat-window');
    if (chatWin && chatWin.classList.contains('active') && window.innerWidth <= 640) {
      var available = Math.max(260, vh - 104);
      chatWin.style.maxHeight = available + 'px';
    } else if (chatWin) {
      chatWin.style.maxHeight = '';
    }
  }

  function setupMobileHeaderNav() {
    var headers = document.querySelectorAll('header');
    headers.forEach(function (header, idx) {
      var nav = header.querySelector('nav');
      if (!nav || !nav.querySelector('ul')) return;

      if (!nav.id) {
        nav.id = 'shubhlo-nav-' + idx;
      }

      if (!header.querySelector('.mobile-nav-toggle')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mobile-nav-toggle';
        btn.setAttribute('aria-label', 'Toggle navigation menu');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', nav.id);
        btn.innerHTML = '<span class="hamburger-icon" aria-hidden="true">☰</span>';

        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var isOpen = header.classList.toggle('nav-open');
          btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          btn.innerHTML = isOpen
            ? '<span class="hamburger-icon" aria-hidden="true">✕</span>'
            : '<span class="hamburger-icon" aria-hidden="true">☰</span>';
        });

        header.insertBefore(btn, nav);
      }

      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          closeHeaderNav(header);
        });
      });
    });

    document.addEventListener('click', function (e) {
      document.querySelectorAll('header.nav-open').forEach(function (header) {
        if (!header.contains(e.target)) {
          closeHeaderNav(header);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('header.nav-open').forEach(closeHeaderNav);
      }
    });
  }

  function closeHeaderNav(header) {
    header.classList.remove('nav-open');
    var btn = header.querySelector('.mobile-nav-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span class="hamburger-icon" aria-hidden="true">☰</span>';
    }
  }

  function wrapTablesForMobile() {
    var tables = document.querySelectorAll('table');
    tables.forEach(function (table) {
      var parent = table.parentElement;
      if (!parent) return;
      var style = window.getComputedStyle(parent);
      if (
        parent.classList.contains('table-responsive') ||
        style.overflowX === 'auto' ||
        style.overflowX === 'scroll'
      ) {
        parent.style.webkitOverflowScrolling = 'touch';
        parent.style.overscrollBehaviorX = 'contain';
        return;
      }
      var wrapper = document.createElement('div');
      wrapper.className = 'table-responsive';
      parent.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function syncHeaderOffsets() {
    var header = document.querySelector('header');
    var ticker = document.querySelector('.ticker-bar');
    if (header && ticker && window.getComputedStyle(header).position === 'fixed') {
      ticker.style.marginTop = header.offsetHeight + 'px';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncViewportHeight();
    setupMobileHeaderNav();
    wrapTablesForMobile();
    syncHeaderOffsets();
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewportHeight);
  }
  window.addEventListener('resize', function () {
    syncViewportHeight();
    syncHeaderOffsets();
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () {
      syncViewportHeight();
      syncHeaderOffsets();
    }, 150);
  });

  // Restore clean nav state when navigating back via Safari/Chrome bfcache
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      document.querySelectorAll('header.nav-open').forEach(closeHeaderNav);
      syncViewportHeight();
    }
  });
})();
