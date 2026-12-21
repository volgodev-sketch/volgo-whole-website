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

      // Send to the backend only when an action URL has been set
      const action = form.getAttribute("action");
      if (action && action !== "#") {
        try {
          await fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        } catch (error) {
          console.error("Form could not be sent", error);
        }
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
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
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
