(function () {
  'use strict';

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Image fallback — if a photo fails to load (e.g. offline,
     blocked hotlink, bad connection), swap in a branded solid
     placeholder instead of a broken-image icon.
  --------------------------------------------------------- */
  var PLACEHOLDER_COLORS = ['#0B1E2D', '#1B7A6E', '#142E42', '#14574E'];

  function placeholderSVG(label, color) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">' +
      '<rect width="100%" height="100%" fill="' + color + '"/>' +
      '<text x="50%" y="50%" fill="#F2E8D5" font-family="Arial, sans-serif" ' +
      'font-size="26" text-anchor="middle" dominant-baseline="middle" opacity="0.85">' +
      label + '</text></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    img.addEventListener('error', function () {
      var color = PLACEHOLDER_COLORS[Math.floor(Math.random() * PLACEHOLDER_COLORS.length)];
      var label = img.alt ? img.alt.split(' ').slice(0, 3).join(' ') : 'Miami Strong';
      img.src = placeholderSVG(label, color);
      img.style.objectFit = 'cover';
    }, { once: true });
  });

  // Guard the strip-card background images (set via CSS custom property)
  // by preloading each and swapping --card-img on failure.
  document.querySelectorAll('.strip-card').forEach(function (card) {
    var bg = getComputedStyle(card).getPropertyValue('--card-img');
    var match = bg.match(/url\((['"]?)(.*?)\1\)/);
    if (!match) return;
    var url = match[2];
    var tester = new Image();
    tester.onerror = function () {
      var titleEl = card.querySelector('h3');
      var label = titleEl ? titleEl.textContent : 'Miami Strong';
      var color = PLACEHOLDER_COLORS[Math.floor(Math.random() * PLACEHOLDER_COLORS.length)];
      card.style.setProperty('--card-img', 'url("' + placeholderSVG(label, color) + '")');
    };
    tester.src = url;
  });

  /* ---------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------------------------------------------------------
     Sticky nav shadow on scroll
  --------------------------------------------------------- */
  var nav = document.getElementById('siteNav');
  var toTopBtn = document.getElementById('toTop');

  function onScroll() {
    var scrolled = window.scrollY > 20;
    if (nav) nav.classList.toggle('is-scrolled', scrolled);
    if (toTopBtn) toTopBtn.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTopBtn) {
    toTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------
     Amenities strip — progress bar synced to horizontal scroll
  --------------------------------------------------------- */
  var strip = document.getElementById('amenityStrip');
  var progressBar = document.getElementById('stripProgressBar');

  if (strip && progressBar) {
    function updateStripProgress() {
      var maxScroll = strip.scrollWidth - strip.clientWidth;
      var pct = maxScroll > 0 ? (strip.scrollLeft / maxScroll) * 100 : 100;
      // Keep a minimum visible width so the bar never disappears
      progressBar.style.width = Math.max(pct, 12) + '%';
    }
    strip.addEventListener('scroll', updateStripProgress, { passive: true });
    window.addEventListener('resize', updateStripProgress);
    updateStripProgress();

    // Allow vertical wheel input to scroll the strip horizontally on desktop
    strip.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        strip.scrollLeft += e.deltaY;
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     Scroll reveal for sections
  --------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    '.strip-card, .gallery-item, .access-card, .pay-group, .grid-col'
  );

  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: just show everything
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------
     Active nav link highlighting based on scroll position
  --------------------------------------------------------- */
  var sections = ['amenities', 'gallery', 'access', 'payments', 'location']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var navAnchors = navLinks ? navLinks.querySelectorAll('a') : [];

  function updateActiveLink() {
    var scrollPos = window.scrollY + (nav ? nav.offsetHeight : 0) + 60;
    var currentId = null;

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    navAnchors.forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '#' + currentId) {
        a.style.color = 'var(--ink)';
      } else {
        a.style.color = '';
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
})();
