/* Vibrotone Christmas theme. Auto-on 28 Nov to 6 Jan. Preview any time with ?xmas=1, hide with ?xmas=0 */
(function () {
  "use strict";
  var now = new Date(), m = now.getMonth() + 1, d = now.getDate();
  var inSeason = (m === 11 && d >= 19) || m === 12 || (m === 1 && d <= 3);
  if (/[?&]xmas=0/.test(location.search) || !(inSeason || /[?&]xmas=1/.test(location.search))) return;

  document.documentElement.classList.add("xmas");

  function ready(fn) {
    if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    var font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap";
    document.head.appendChild(font);

    /* Greetings */
    var h1 = document.querySelector("header.masthead h1");
    var heroText = document.querySelector("header.masthead .col-lg-8.align-self-baseline") || (h1 && h1.parentNode);
    if (heroText) heroText.insertAdjacentHTML("afterbegin", '<div class="xmas-greeting xmas-greeting-hero"><span class="xmas-star">&#9733;</span> Merry Christmas <span class="xmas-star">&#9733;</span></div>');
    var find = document.querySelector("#contact h2");
    if (find) find.insertAdjacentHTML("beforebegin", '<div class="xmas-greeting xmas-greeting-dark">Happy Christmas from all at Vibrotone</div>');

    /* Hero height: the hero is a fixed 125vh tall, so on shorter windows its content (images, button)
       can spill out of the bottom. Grow it just enough that everything sits above the snow drift. */
    var hero = document.querySelector("header.masthead");
    var heroLast = hero && hero.querySelector(".col-lg-8.align-self-baseline");
    function fitHero() {
      if (!hero || !heroLast) return;
      hero.style.height = "";
      if (window.innerWidth < 992) return; // on phones the hero already grows with its content
      function overflow() { // positive = content (plus the drift's room) sticks out of the bottom
        return heroLast.getBoundingClientRect().bottom - hero.getBoundingClientRect().top + 96 - hero.offsetHeight;
      }
      var h0 = hero.offsetHeight, o0 = overflow();
      if (o0 <= 0) return;
      var h1 = h0 + o0;
      hero.style.height = h1 + "px";
      var o1 = overflow();
      // The content moves as the hero grows, so home in on the right height (secant steps).
      for (var i = 0; i < 5 && (o1 > 0 || o1 < -30); i++) {
        var slope = (o1 - o0) / (h1 - h0);
        if (!isFinite(slope) || slope >= 0) break;
        var h2 = h1 - o1 / slope;
        h0 = h1; o0 = o1; h1 = h2;
        hero.style.height = h1 + "px";
        o1 = overflow();
      }
    }
    if (hero) {
      fitHero();
      window.addEventListener("load", fitHero);
      window.addEventListener("resize", fitHero);
      [].forEach.call(hero.querySelectorAll("img"), function (im) { im.addEventListener("load", fitHero); });
      if (window.ResizeObserver) new ResizeObserver(fitHero).observe(heroLast); // e.g. the booking form resizing itself
    }

    /* Ribbon */
    var dismissed = false;
    try { dismissed = sessionStorage.getItem("xmasRibbon") === "off"; } catch (e) {}
    var nav = document.getElementById("mainNav");

    if (!dismissed) {
      var ribbon = document.createElement("div");
      ribbon.className = "xmas-ribbon";
      ribbon.setAttribute("role", "note");
      ribbon.innerHTML =
        '<span class="xmas-script">Merry Christmas</span> from all at Vibrotone.' +
        (/booking\.html$/.test(location.pathname) ? "" : ' <a href="booking.html">Book a pre-Christmas appointment</a>') +
        '<button type="button" aria-label="Close Christmas message">&times;</button>';
      document.body.insertBefore(ribbon, document.body.firstChild);

      // The navbar is position:fixed. Keep it just below the ribbon, sliding up to the top as the page scrolls.
      var active = true;
      var place = function () {
        if (!active || !nav) return;
        nav.style.top = Math.max(0, ribbon.offsetHeight - window.scrollY) + "px";
      };
      place();
      window.addEventListener("scroll", place, { passive: true });
      window.addEventListener("resize", place);
      window.addEventListener("load", place);

      ribbon.querySelector("button").addEventListener("click", function () {
        active = false;
        ribbon.remove();
        if (nav) nav.style.top = "";
        try { sessionStorage.setItem("xmasRibbon", "off"); } catch (e) {}
      });
    }

    /* Navbar tone: transparent over the hero photo, frosted once past it */
    function navTone() {
      if (!nav || !hero) return;
      nav.classList.toggle("xmas-nav-clear", hero.getBoundingClientRect().bottom > nav.offsetHeight + 40);
    }
    navTone();
    window.addEventListener("scroll", navTone, { passive: true });
    window.addEventListener("resize", navTone);
    window.addEventListener("load", navTone);

    /* Snow */
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var canvas = document.createElement("canvas");
    canvas.id = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d"), w, h, flakes = [], running = true;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      var n = Math.min(90, Math.round(w / 16));
      flakes = [];
      for (var i = 0; i < n; i++) {
        flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6, s: 0.4 + Math.random(), p: Math.random() * 6.28 });
      }
    }
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(tick);
    });

    function tick(t) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.shadowBlur = 2;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s;
        f.x += Math.sin(t / 1500 + f.p) * 0.35;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})();