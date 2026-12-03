(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Load state triggers the headline + shutter
  requestAnimationFrame(function () {
    document.documentElement.classList.add("is-loaded");
  });
  // Unclip the headline lines once they have slid in, so the Kino glow is not cut into a box
  setTimeout(function () { document.documentElement.classList.add("is-settled"); }, reduced ? 0 : 1500);

  // Nav turns solid once the page scrolls (the logo is white only)
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Hero: soft crossfade through the stills, paused when off screen.
  // The outgoing still stays visible under the incoming one until the fade is done (1.6s in style.css).
  var reel = document.querySelector("[data-reel]");
  if (reel && !reduced) {
    var frames = reel.querySelectorAll(".frame__stage img");
    var i = 0, timer = null, visible = true;

    function cut() {
      var prev = frames[i];
      prev.classList.add("is-leaving");
      prev.classList.remove("is-on");
      setTimeout(function () { prev.classList.remove("is-leaving"); }, 1700);
      i = (i + 1) % frames.length;
      frames[i].classList.add("is-on");
    }
    function start() { if (!timer && visible && !document.hidden) timer = setInterval(cut, 4500); }
    function stop() { clearInterval(timer); timer = null; }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(reel);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    setTimeout(start, 600);
  }

  // Scroll reveals
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Produktionen: category filter, buttons built from the cards' data-category
  var filters = document.querySelector("[data-filters]");
  var cards = document.querySelectorAll("[data-prod-grid] [data-category]");
  if (filters && cards.length) {
    var cats = [];
    cards.forEach(function (c) { var k = c.dataset.category; if (cats.indexOf(k) < 0) cats.push(k); });
    ["Alle"].concat(cats).forEach(function (k, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = k;
      b.setAttribute("aria-pressed", n === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        filters.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        cards.forEach(function (c) { c.hidden = !(n === 0 || c.dataset.category === k); });
      });
      filters.appendChild(b);
    });
  }

  // Film strip: pinned sideways scroll on desktop, native swipe everywhere else
  var pin = document.querySelector("[data-reel-pin]");
  var strip = document.querySelector("[data-filmstrip]");
  var bar = document.querySelector("[data-filmstrip-bar]");
  var root = document.documentElement;
  var desktop = window.matchMedia("(min-width: 900px) and (hover: hover) and (prefers-reduced-motion: no-preference)");
  var dist = 0, ticking = false;

  function pinLayout() {
    root.classList.toggle("has-pin", desktop.matches);
    if (!desktop.matches) { pin.style.height = ""; strip.style.transform = ""; return; }
    dist = Math.max(0, strip.offsetWidth - window.innerWidth);
    pin.style.height = dist + window.innerHeight + "px";
    pinUpdate();
  }
  function pinUpdate() {
    ticking = false;
    if (!desktop.matches) return;
    var p = dist ? Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / dist)) : 0;
    strip.style.transform = "translate3d(" + (-p * dist) + "px,0,0)";
    bar.style.setProperty("--p", p);
  }
  if (pin && strip) {
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(pinUpdate); }
    }, { passive: true });
    window.addEventListener("resize", pinLayout);
    desktop.addEventListener("change", pinLayout);
    pinLayout();
  }
})();
