/* ==========================================================================
   VolGO Official Website - Main script
   --------------------------------------------------------------------------
   Plain JavaScript, no libraries. Every feature is its own small function,
   and each one checks that its elements exist on the page before running,
   so the same file works on all 9 pages.

   Features:
     1. Mobile menu + Divisions dropdown
     2. Header shadow + scroll progress bar + back-to-top button
     3. Scroll-reveal animations (IntersectionObserver)
     4. Hero headline word-by-word animation
     5. Hero canvas "network" animation (5 divisions connected as one team)
     6. Card 3D tilt on mouse move
     7. About timeline line that draws while you scroll
     8. Portfolio filter (Creative Studio)
     9. Contact "pick a reason" buttons + ?reason= in the URL
    10. Form validation + thank-you message (+ GA4 conversion event)
    11. Footer year
   ========================================================================== */

// Let CSS know JavaScript is running (so content is never hidden without JS)
document.documentElement.classList.add("js");

// True when the visitor asked their OS for less motion
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. MOBILE MENU + DROPDOWN ----------------------------------------------- */
function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".menu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : ""; // stop page scrolling behind menu
  });

  // Divisions dropdown opens on click (keyboard + touch friendly)
  document.querySelectorAll(".has-dropdown > button").forEach((button) => {
    button.addEventListener("click", () => {
      const parent = button.parentElement;
      const isOpen = parent.classList.toggle("is-open");
      button.setAttribute("aria-expanded", isOpen);
    });
  });

  // Close the dropdown when clicking anywhere else or pressing Escape
  document.addEventListener("click", (event) => {
    document.querySelectorAll(".has-dropdown.is-open").forEach((item) => {
      if (!item.contains(event.target)) {
        item.classList.remove("is-open");
        item.querySelector("button").setAttribute("aria-expanded", "false");
      }
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll(".has-dropdown.is-open").forEach((item) => item.classList.remove("is-open"));
  });
}

/* 2. HEADER, PROGRESS BAR, BACK-TO-TOP ------------------------------------ */
function setupScrollUI() {
  const header = document.querySelector(".site-header");
  const bar = document.querySelector(".scroll-progress");
  const toTop = document.querySelector(".to-top");

  function onScroll() {
    const scrolled = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? scrolled / maxScroll : 0;

    if (header) header.classList.toggle("is-scrolled", scrolled > 10);
    if (bar) bar.style.transform = `scaleX(${progress})`;
    if (toTop) toTop.classList.toggle("is-visible", scrolled > 600);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* 3. SCROLL-REVEAL ---------------------------------------------------------- */
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  // Give items inside a .stagger parent an increasing delay (0s, 0.1s, 0.2s...)
  document.querySelectorAll(".stagger").forEach((group) => {
    group.querySelectorAll(":scope > .reveal").forEach((child, index) => {
      child.style.setProperty("--delay", `${index * 0.1}s`);
    });
  });

  // Old browsers without IntersectionObserver: just show everything
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // animate only once
      }
    });
  }, { threshold: 0.15 });

  items.forEach((item) => observer.observe(item));
}

/* 4. HERO HEADLINE WORD ANIMATION ----------------------------------------- */
function animateHeadline() {
  const title = document.querySelector("[data-animate-words]");
  if (!title || reduceMotion) return;

  let wordIndex = 0;
  // Walk through text nodes only, so <span class="highlight"> etc. keep working
  function wrapWords(node) {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (part.trim() === "") {
            fragment.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement("span");
            span.className = "word";
            span.textContent = part;
            span.style.animationDelay = `${wordIndex * 0.08}s`;
            wordIndex++;
            fragment.appendChild(span);
          }
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        wrapWords(child);
      }
    });
  }
  wrapWords(title);
}

/* 5. HERO CANVAS NETWORK ------------------------------------------------------
   Floating dots that link up when close: a picture of "five industries,
   one team". It pauses when the hero is off-screen to save battery.       */
function setupHeroCanvas() {
  const canvas = document.querySelector(".hero-canvas");
  if (!canvas || reduceMotion) return;

  const ctx = canvas.getContext("2d");
  const colours = ["#FFC800", "#1F1F1F"];
  let dots = [];
  let running = true;
  let width, height;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Fewer dots on small screens
    const count = Math.round(Math.min(70, (width * height) / 16000));
    dots = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2.5 + 1.5,
      colour: colours[i % 5 === 0 ? 1 : 0],
    }));
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);

    dots.forEach((dot, i) => {
      // move and bounce off the edges
      dot.x += dot.vx;
      dot.y += dot.vy;
      if (dot.x < 0 || dot.x > width) dot.vx *= -1;
      if (dot.y < 0 || dot.y > height) dot.vy *= -1;

      // connect to nearby dots
      for (let j = i + 1; j < dots.length; j++) {
        const other = dots[j];
        const distance = Math.hypot(dot.x - other.x, dot.y - other.y);
        if (distance < 130) {
          ctx.strokeStyle = `rgba(31, 31, 31, ${0.12 * (1 - distance / 130)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(dot.x, dot.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = dot.colour;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  // Pause the animation when the hero scrolls out of view
  new IntersectionObserver(([entry]) => {
    const wasRunning = running;
    running = entry.isIntersecting;
    if (running && !wasRunning) draw();
  }).observe(canvas);

  window.addEventListener("resize", resize);
  resize();
  draw();
}

/* 6. CARD TILT ------------------------------------------------------------- */
function setupTilt() {
  // Only on devices with a real mouse
  if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;  // -0.5 to 0.5
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${y * -6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* 7. TIMELINE DRAW-ON-SCROLL ---------------------------------------------- */
function setupTimeline() {
  const timeline = document.querySelector(".timeline");
  if (!timeline) return;

  function update() {
    const box = timeline.getBoundingClientRect();
    const middle = window.innerHeight * 0.6;
    // 0 when the timeline top reaches 60% of the screen, 1 when its bottom does
    const progress = Math.min(Math.max((middle - box.top) / box.height, 0), 1);
    timeline.style.setProperty("--progress", progress);
    // light up each chapter once the line reaches it
    timeline.querySelectorAll(".timeline-item").forEach((item) => {
      item.classList.toggle("is-reached", item.getBoundingClientRect().top < middle);
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* 8. PORTFOLIO FILTER ------------------------------------------------------- */
function setupPortfolioFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".portfolio-item");
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((b) => {
        b.classList.toggle("is-active", b === button);
        b.setAttribute("aria-pressed", b === button);
      });
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });
}

/* 9. CONTACT REASON BUTTONS ------------------------------------------------- */
function setupReasons() {
  const select = document.querySelector("#reason");
  const buttons = document.querySelectorAll(".reason-btn");
  if (!select) return;

  function choose(value) {
    // Only accept values that exist in the <select>
    const exists = Array.from(select.options).some((option) => option.value === value);
    if (!exists) return;
    select.value = value;
    buttons.forEach((b) => b.classList.toggle("is-active", b.dataset.reason === value));
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      choose(button.dataset.reason);
      document.querySelector("#name")?.focus();
    });
  });
  select.addEventListener("change", () => choose(select.value));

  // Links like /contact/?reason=study-in-europe pre-fill the form
  const fromUrl = new URLSearchParams(window.location.search).get("reason");
  if (fromUrl) choose(fromUrl);
}

/* 10. FORMS ----------------------------------------------------------------
   Checks required fields and shows a friendly message.
   BACKEND: set each form's action="" to your form service (Formspree,
   Netlify Forms, Google Apps Script, your own API). Until then the form
   only shows the thank-you message and sends nothing.                    */
function setupForms() {
  document.querySelectorAll("form[data-validate]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      let firstInvalid = null;

      form.querySelectorAll("input, select, textarea").forEach((field) => {
        const errorBox = form.querySelector(`[data-error-for="${field.id}"]`);
        // Resume upload: only allow files up to data-max-mb megabytes
        if (field.type === "file" && field.dataset.maxMb) {
          const file = field.files[0];
          const tooBig = file && file.size > Number(field.dataset.maxMb) * 1024 * 1024;
          field.setCustomValidity(tooBig ? `Please choose a file under ${field.dataset.maxMb} MB.` : "");
        }
        const valid = field.checkValidity();
        field.classList.toggle("is-invalid", !valid);
        field.setAttribute("aria-invalid", !valid);
        if (errorBox) errorBox.textContent = valid ? "" : field.validationMessage;
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Prevent duplicate submissions with the same name and email
      const nameVal = (form.querySelector('[name="name"], [name="student_name"]')?.value || "").trim().toLowerCase();
      const emailInput = form.querySelector('[name="email"]');
      const emailVal = (emailInput?.value || "").trim().toLowerCase();
      const dedupeKey = `${form.dataset.event || "form"}:${nameVal}:${emailVal}`;
      let submitted = [];
      try {
        submitted = JSON.parse(localStorage.getItem("volgo_submitted") || "[]");
      } catch (e) {
        submitted = [];
      }
      if (nameVal && emailVal && submitted.includes(dedupeKey)) {
        const emailErr = form.querySelector('[data-error-for="email"]');
        const msg = "You have already posted with this name and email.";
        if (emailErr) emailErr.textContent = msg;
        if (emailInput) emailInput.focus();
        else alert(msg);
        return;
      }

      // Send to the backend only when an action URL has been set
      const action = form.getAttribute("action");
      if (action && action !== "#") {
        try {
          await fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        } catch (error) {
          console.error("Form could not be sent", error);
        }
      }

      if (nameVal && emailVal) {
        submitted.push(dedupeKey);
        try { localStorage.setItem("volgo_submitted", JSON.stringify(submitted)); } catch (e) {}
      }

      // Google Analytics 4 conversion (only runs if GA4 is installed)
      if (typeof window.gtag === "function") {
        window.gtag("event", form.dataset.event || "generate_lead");
      }

      form.reset();
      const success = form.querySelector(".form-success");
      if (success) {
        success.classList.add("is-visible");
        success.focus();
      }
    });
  });
}

/* 11. FOOTER YEAR ------------------------------------------------------------ */
function setYear() {
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
}

/* START EVERYTHING ------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  setupMenu();
  setupScrollUI();
  animateHeadline();
  setupReveal();
  setupHeroCanvas();
  setupTilt();
  setupTimeline();
  setupPortfolioFilter();
  setupReasons();
  setupForms();
  setYear();
});

/* ---------------------------------------------------------------
   Audience tabs on the home page ("What brings you to VolGO?")
   Click or use arrow keys to switch panels.
---------------------------------------------------------------- */
function setupAudienceTabs() {
  const tabs = document.querySelectorAll(".aud-tab");
  if (!tabs.length) return;

  function select(tab) {
    tabs.forEach(function (t) {
      const on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener("click", function () { select(tab); });
    tab.addEventListener("keydown", function (e) {
      const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
      const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
      if (!fwd && !back) return;
      e.preventDefault();
      const next = tabs[(i + (fwd ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
}
setupAudienceTabs();

/* ---------- Venture showcase: click a venture, or let them switch on their own ---------- */
function setupVentures() {
  const box = document.querySelector(".vs");
  if (!box) return;
  const tabs = Array.from(box.querySelectorAll(".vs-tab"));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0, timer = null;

  function show(i) {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, n) {
      const on = n === current;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  function play() { if (!still) { stop(); box.classList.add("is-playing"); timer = setInterval(function () { show(current + 1); }, 6000); } }
  function stop() { clearInterval(timer); box.classList.remove("is-playing"); }

  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", function () { show(i); play(); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show(current + 1); tabs[current].focus(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); tabs[current].focus(); }
    });
  });
  box.addEventListener("mouseenter", stop);
  box.addEventListener("mouseleave", play);
  box.addEventListener("focusin", stop);
  // only start moving once the section is on screen
  new IntersectionObserver(function (entries) { entries[0].isIntersecting ? play() : stop(); }, { threshold: 0.4 }).observe(box);
}
setupVentures();

/* ---------- Home: service tiles pop in, numbers count up, when they scroll into view ---------- */
function setupCompactHome() {
  const tiles = document.querySelector(".stiles");
  const counters = document.querySelectorAll("[data-count]");
  if (!tiles && !counters.length) return;
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (e.target.classList.contains("stiles")) { e.target.classList.add("is-visible"); return; }
      const end = Number(e.target.dataset.count);
      const start = end > 1000 ? end - 30 : 0;           // 2024 counts up from 1994, small numbers from 0
      const t0 = performance.now();
      (function tick(now) {
        const p = Math.min(1, (now - t0) / 1200);
        e.target.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.3 });
  if (tiles) io.observe(tiles);
  counters.forEach(function (c) { io.observe(c); });
}
setupCompactHome();

/* ---------- Why VolGO: spotlight moves across the five cards; hover picks one ---------- */
function setupWhyCards() {
  const list = document.querySelector(".wcards");
  if (!list) return;
  const cards = Array.from(list.children);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, timer = null;
  function light(n) {
    i = n % cards.length;
    cards.forEach(function (c, k) { c.classList.toggle("is-active", k === i); });
  }
  function play() { if (!still) { clearInterval(timer); list.classList.remove("is-paused"); timer = setInterval(function () { light(i + 1); }, 3500); } }
  cards.forEach(function (c, k) { c.addEventListener("mouseenter", function () { clearInterval(timer); list.classList.add("is-paused"); light(k); }); });
  list.addEventListener("mouseleave", play);
  new IntersectionObserver(function (e) { e[0].isIntersecting ? play() : clearInterval(timer); }, { threshold: 0.4 }).observe(list);
}
setupWhyCards();

/* ---------------------------------------------------------
   Hero car stop point. The car should wait in the free gap
   between the team photos and the VolGO sign. That gap moves
   with the screen size, so we measure it and hand the result
   to the CSS animation as --car-stop.
   --------------------------------------------------------- */
function setupCarStop() {
  var car = document.querySelector(".hero-scene .sc-car");
  var sign = document.querySelector(".hero--home .vt-sign");
  if (!car || !sign) return;
  function measure() {
    // the ground pod counts only when it stands left of the sign
    var crew = document.querySelector(".hero-scene .sc-pod--g:not([hidden])");
    if (!crew || crew.getBoundingClientRect().left > sign.getBoundingClientRect().left) crew = document.querySelector(".hero-scene .sc-office");
    var left = 0;
    if (crew && crew.offsetParent !== null) left = crew.getBoundingClientRect().right;
    var right = sign.getBoundingClientRect().left;
    var carW = car.getBoundingClientRect().width;
    var tagW = (car.querySelector(".sc-tag--car") || car).getBoundingClientRect().width;
    var need = Math.max(carW, tagW);
    var stop;
    if (right - left >= need + 16) {
      stop = left + (right - left - carW) / 2;           // gap left of the sign
    } else {
      // no room there: park right of the sign, before the counsellor photo
      var r0 = sign.getBoundingClientRect().right;
      var couns = document.querySelector(".hero-scene .sc-biz--couns");
      var r1 = couns && couns.offsetParent !== null ? couns.getBoundingClientRect().left : window.innerWidth;
      stop = r1 - r0 >= need + 16 ? r0 + (r1 - r0 - carW) / 2 : right - carW - 12;
    }
    car.style.setProperty("--car-stop", Math.round(stop) + "px");
  }
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", function () { setTimeout(measure, 50); });
}
setupCarStop();

/* ---------------------------------------------------------
   Team wall: place the team photos in the free space between
   the hero text panel and the tree, sized so two rows fit.
   --------------------------------------------------------- */
function setupTeams() {
  var wall = document.querySelector(".hero-scene .sc-teams");
  var scene = document.querySelector(".hero-scene");
  var office = document.querySelector(".hero-scene .sc-office");
  var copy = document.querySelector(".hero--home .hero-copy");
  var sign = document.querySelector(".hero--home .vt-sign");
  if (!wall || !scene || !office || !copy || !sign) return;
  var slides = wall.querySelectorAll(".sc-team"), dots = wall.querySelector(".sc-dots"), k = 0;
  // one dot per team
  slides.forEach(function () { dots.appendChild(document.createElement("i")); });
  function show(i) {
    slides.forEach(function (el, j) { el.classList.toggle("is-on", j === i); });
    dots.querySelectorAll("i").forEach(function (d, j) { d.classList.toggle("is-on", j === i); });
  }
  show(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(function () { k = (k + 1) % slides.length; show(k); }, 3500);
  }
  // size the frame to the free ground between the office and the VolGO sign
  function place() {
    if (window.innerWidth <= 900) return;
    var s = scene.getBoundingClientRect(), o = office.getBoundingClientRect(),
        c = copy.getBoundingClientRect(), g = sign.getBoundingClientRect();
    var left = o.right - s.left + 20, right = g.left - s.left - 20;
    var top = c.bottom - s.top + 24, bottom = s.height - 26;
    // keep clear of the tree's branch pills that hang down into this area
    document.querySelectorAll(".hero--home .vt-tag").forEach(function (p) {
      var r = p.getBoundingClientRect();
      if (r.bottom - s.top > top && r.left - s.left > left) right = Math.min(right, r.left - s.left - 16);
    });
    var h = Math.min(bottom - top, (right - left) / 1.6, 260);
    if (h < 70) { wall.hidden = true; return; }
    wall.hidden = false;
    var w = h * 1.6;
    wall.style.left = (left + (right - left - w) / 2) + "px";
    wall.style.top = "auto"; wall.style.bottom = "26px";
    wall.style.setProperty("--tile-h", Math.floor(h) + "px");
  }
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
}
setupTeams();

/* ---------------------------------------------------------
   Extra office pods: one in the free strip left of the hero
   text, one right of the tree. Each is shown only if the gap
   is wide enough, and sized to fit it.
   --------------------------------------------------------- */
function setupPods() {
  var scene = document.querySelector(".hero-scene");
  var copy = document.querySelector(".hero--home .hero-copy");
  var tree = document.querySelector(".hero--home .vtree");
  var office = document.querySelector(".hero-scene .sc-office");
  var sign = document.querySelector(".hero--home .vt-sign");
  var podL = document.querySelector(".sc-pod--l"), podR = document.querySelector(".sc-pod--r"), podG = document.querySelector(".sc-pod--g");
  if (!scene || !copy || !tree || !office || !podL || !podR || !podG) return;
  var RATIO = 10 / 16, TOTAL_H = 1.8;   // pod height incl. glass wall + label ~ 1.55 x room height
  // edge: "left"/"right" pushes the pod flush to that side, otherwise it is centred
  function fit(pod, left, right, top, bottom, maxW, edge, ground) {
    var w = Math.min(right - left - 24, (bottom - top) / (RATIO * TOTAL_H), maxW || 300);
    if (w < 150) { pod.hidden = true; return false; }
    pod.hidden = false;
    pod.style.setProperty("--pod-w", Math.floor(w) + "px");
    var x = left + (right - left - w) / 2;
    if (edge === "right") x = right - w - 4;
    if (edge === "left") x = left + 4;
    pod.style.left = x + "px";
    var h = w * RATIO;
    pod.style.top = (top + (bottom - top - h * TOTAL_H) / 2 + h * 0.8) + "px";
    if (ground) {
      // stand the pod on the grass: its floor lines up with the office pod's floor
      var gap = office.getBoundingClientRect().bottom - pod.getBoundingClientRect().bottom;
      pod.style.top = (parseFloat(pod.style.top) + gap) + "px";
    }
    return true;
  }
  // Stand a pod in the bottom-right corner at the office pod's size
  // (Karthick: "match with this size"), on the same grass line, flush to the edge.
  // On smaller screens it shrinks only as much as needed to keep the VolGO
  // sign and the branch pills visible.
  function cornerFit(pod, s) {
    // Mirror of the office pod: same width, same height from its label to the
    // floor, flush to the right edge. Label + TV sit on the right-hand side
    // (the office has its label on the left), so they clear the tree pills.
    var o = office.getBoundingClientRect(), floor = o.bottom - s.top;
    var cap = office.querySelector("figcaption");
    var total = floor - ((cap ? cap.getBoundingClientRect().top : o.top - o.height * 0.6) - s.top);
    var blocks = [];
    document.querySelectorAll(".hero--home .vt-tag, .hero--home .vt-sign").forEach(function (el) {
      var r = el.getBoundingClientRect();
      blocks.push({ l: r.left - s.left - 10, r: r.right - s.left + 10, t: r.top - s.top - 8, b: r.bottom - s.top + 8 });
    });
    function hits(x1, y1, x2, y2) { return blocks.some(function (q) { return x1 < q.r && x2 > q.l && y1 < q.b && y2 > q.t; }); }
    for (var k = 1.3; k >= 0.55; k -= 0.03) {
      var w = o.width * k, T = floor - total * k, h = total * k / 1.5, L = s.width - w - 18;
      // label + TV block (right part of the top), and the photo room
      var bad = hits(L + w * 0.45, T, L + w, floor - h) || hits(L, floor - h * 1.46, L + w * 0.45, floor - h) || hits(L, floor - h, L + w, floor);
      if (!bad) {
        pod.hidden = false;
        pod.style.setProperty("--pod-w", Math.round(w) + "px");
        pod.style.height = Math.round(h) + "px";
        pod.style.left = L + "px";
        pod.style.top = (floor - h) + "px";
        return true;
      }
    }
    pod.hidden = true; pod.style.height = ""; return false;
  }
  function place() {
    if (window.innerWidth <= 900) return;
    var s = scene.getBoundingClientRect(), c = copy.getBoundingClientRect(), o = office.getBoundingClientRect();
    // Karthick: no pod beside the text panel. One pod with all 7 teams
    // stands in the bottom-right corner at the office pod's size.
    podL.hidden = true; podR.hidden = true;
    // 24/7 support badge: centred in the free strip left of the text panel
    var sup = document.querySelector(".hero-scene .sc-support");
    if (sup) {
      sup.hidden = false; sup.classList.remove("is-compact");
      var stripW = c.left - s.left, bw = sup.offsetWidth, bh = sup.offsetHeight;
      var top0 = c.top - s.top, bot0 = o.top - s.top - o.height * 0.7;
      if (stripW >= bw + 24 && bot0 - top0 >= bh + 16) {
        sup.style.left = Math.round((stripW - bw) / 2) + "px";
        sup.style.top = Math.round(top0 + (bot0 - top0 - bh) / 2) + "px";
      } else {
        // no side strip: sit just under the text panel, above the office label
        var cap = office.querySelector("figcaption");
        var capT = (cap ? cap.getBoundingClientRect().top : o.top) - s.top, gapT = c.bottom - s.top;
        sup.classList.add("is-compact"); bh = sup.offsetHeight;
        if (capT - gapT >= bh + 10) {
          sup.style.left = Math.round(c.left - s.left) + "px";
          sup.style.top = Math.round(gapT + (capT - gapT - bh) / 2) + "px";
        } else sup.hidden = true;
      }
    }
    var g = sign.getBoundingClientRect(), gl = g.right - s.left + 14, gr = s.width, gt = c.bottom - s.top;
    document.querySelectorAll(".hero--home .vt-tag").forEach(function (p) {
      var r = p.getBoundingClientRect(); if (r.right - s.left > gl) gt = Math.max(gt, r.bottom - s.top + 8);
    });
    if (!cornerFit(podG, s)) {
      // still no room (small laptops): use the grass between the office and the sign
      var ll = o.right - s.left + 14, lr = g.left - s.left - 14;
      document.querySelectorAll(".hero--home .vt-tag").forEach(function (p) {
        var r = p.getBoundingClientRect(); if (r.left - s.left > ll && r.bottom - s.top > c.bottom - s.top) lr = Math.min(lr, r.left - s.left - 12);
      });
      podG.style.height = "";
      fit(podG, ll, lr, c.bottom - s.top + 12, s.height - 10, 300, null, true);
    }
  }
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  // crossfade the photos + labels inside every pod
  document.querySelectorAll(".sc-pod").forEach(function (pod, n) {
    var shots = pod.querySelectorAll(".sc-pod-shot"), labels = pod.querySelectorAll(".sc-pod-label b"), tvs = pod.querySelectorAll(".sc-pod-tvimg"), k = 0;
    function show(i) {
      shots.forEach(function (el, j) { el.classList.toggle("is-on", j === i); });
      labels.forEach(function (el, j) { el.classList.toggle("is-on", j === i); });
      tvs.forEach(function (el, j) { el.classList.toggle("is-on", j === i); });
    }
    show(0);
    if (shots.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTimeout(function () { setInterval(function () { k = (k + 1) % shots.length; show(k); }, 3600); }, n * 1200);
    }
  });
}
setupPods();

/* ---------------------------------------------------------
   Clients heading: "We work with ___". The word in the blank
   changes every 2.2 seconds (colleges, owners, builders ...).
   --------------------------------------------------------- */
function setupRotatingWord() {
  var words = document.querySelectorAll(".rot .rot-word");
  if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var i = 0;
  setInterval(function () {
    words[i].removeAttribute("data-on");
    i = (i + 1) % words.length;
    words[i].setAttribute("data-on", "");
  }, 2200);
}
setupRotatingWord();

/* ---------------------------------------------------------
   Careers: Full-time / Part-time / Internship filter.
   Each role row has data-type; the pressed button hides the rest.
   --------------------------------------------------------- */
function setupRoleFilter() {
  var buttons = document.querySelectorAll(".chip-filter .chip-btn");
  var roles = document.querySelectorAll("[data-roles] .role");
  if (!buttons.length) return;
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var type = b.dataset.type;
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      roles.forEach(function (r) { r.hidden = type !== "all" && r.dataset.type !== type; });
    });
  });
}
setupRoleFilter();

/* ---------------------------------------------------------
   Division bands: hovering or focusing a band opens it;
   when the mouse is away they open one by one every 4 s.
   --------------------------------------------------------- */
function setupBands() {
  var wrap = document.querySelector(".bands");
  if (!wrap) return;
  var bands = Array.prototype.slice.call(wrap.querySelectorAll(".band"));
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var i = 0, timer = null;
  function open(n) {
    i = n % bands.length;
    bands.forEach(function (b, k) { b.classList.toggle("is-open", k === i); });
  }
  function play() { clearInterval(timer); if (!still) timer = setInterval(function () { open(i + 1); }, 4000); }
  bands.forEach(function (b, k) {
    b.addEventListener("mouseenter", function () { clearInterval(timer); open(k); });
    b.addEventListener("focus", function () { clearInterval(timer); open(k); });
  });
  wrap.addEventListener("mouseleave", play);
  new IntersectionObserver(function (e) { e[0].isIntersecting ? play() : clearInterval(timer); }, { threshold: 0.3 }).observe(wrap);
}
setupBands();

/* ---------------------------------------------------------
   Home stage: photos change every 6 s like a video; the bar
   under each division name fills up while its photo shows.
   --------------------------------------------------------- */
function setupStage() {
  var slides = document.querySelectorAll(".stage-slide");
  var cards = document.querySelectorAll(".stage-card");
  var dots = document.querySelectorAll(".stage-dot");
  var num = document.querySelector(".stage-num");
  if (!slides.length) return;
  var i = 0, timer;
  // Sound button: browsers only allow sound after a click, so it starts off
  var soundOn = false;
  var soundBtn = document.querySelector(".stage-sound");
  if (soundBtn) soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.setAttribute("aria-label", soundOn ? "Turn sound off" : "Turn sound on");
    soundBtn.querySelector(".stage-sound-label").textContent = soundOn ? "Sound off" : "Sound on";
    // One calm corporate background track (piano and soft pads) plays under all the clips
    var audio = document.querySelector(".stage-audio");
    if (audio) { if (soundOn) { audio.volume = 0.5; audio.play(); } else audio.pause(); }
  });
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      s.classList.toggle("is-on", k === i);
      // Video slides: play only the visible clip, from the start
      if (s.tagName === "VIDEO") {
        if (k === i) { s.currentTime = 0; var p = s.play(); if (p && p.catch) p.catch(function () {}); }
        else s.pause();
      }
    });
    // Start loading the next clip early so it is ready when it fades in
    var nextSlide = slides[(i + 1) % slides.length];
    if (nextSlide && nextSlide.tagName === "VIDEO" && nextSlide.preload !== "auto") { nextSlide.preload = "auto"; nextSlide.load(); }
    cards.forEach(function (c, k) {
      var on = k === i;
      c.classList.toggle("is-on", on);
      c.setAttribute("aria-hidden", on ? "false" : "true");
      var link = c.querySelector("a");
      if (link) link.tabIndex = on ? 0 : -1;
    });
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
    if (num) num.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
  }
  function play() {
    clearInterval(timer);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { show(i + 1); }, 6000);
  }
  dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); play(); }); });
  var prev = document.querySelector(".stage-prev"), next = document.querySelector(".stage-next");
  if (prev) prev.addEventListener("click", function () { show(i - 1); play(); });
  if (next) next.addEventListener("click", function () { show(i + 1); play(); });
  play();
}
setupStage();
