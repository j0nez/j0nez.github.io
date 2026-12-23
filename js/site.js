// Portfolio v3: the only script. Everything works without it; it adds the theme toggle, the phone menu button, the
// mark on the section you are reading, the screenshot lightbox, the scroll-in of the project cards, the modelbench
// bars and the dot grid that follows the mouse.
// No tracking, no third-party code.
(() => {
  const de = document.documentElement.lang === "de";
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- theme toggle (light by default; a click is remembered on this device) ----
  const head = document.querySelector(".site-head .wrap");
  if (head) {
    const btn = document.createElement("button");
    btn.className = "theme-btn";
    btn.type = "button";
    btn.textContent = "◐";
    btn.setAttribute("aria-label", de ? "Hell/Dunkel umschalten" : "Toggle light/dark");
    btn.addEventListener("click", () => {
      const dark = root.dataset.theme === "dark";
      root.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) { /* storage blocked: toggle still works */ }
    });
    head.appendChild(btn);

    // ---- phones: the three header links fold into a "Menü" button (CSS shows it only on narrow screens) ----
    const nav = head.querySelector(".nav");
    if (nav) {
      const bar = head.parentElement;
      const menu = document.createElement("button");
      menu.className = "menu-btn";
      menu.type = "button";
      menu.textContent = de ? "Menü" : "Menu";
      menu.setAttribute("aria-controls", nav.id);
      menu.setAttribute("aria-expanded", "false");
      const open = on => { bar.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
      menu.addEventListener("click", () => open(!bar.classList.contains("open")));
      nav.addEventListener("click", e => { if (e.target.closest("a")) open(false); });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && bar.classList.contains("open")) { open(false); menu.focus(); } });
      document.addEventListener("click", e => { if (!bar.contains(e.target)) open(false); });
      head.appendChild(menu);
    }
  }

  // ---- where am I: the link of the section on screen is marked (home header links, case-page section bar) ----
  const spy = [...document.querySelectorAll('.nav a[href^="#"], .toc a')]
    .map(a => ({ a, s: document.getElementById(a.hash.slice(1)) })).filter(x => x.s);
  if (spy.length && window.IntersectionObserver) {
    const toc = document.querySelector(".toc");
    const mark = sec => spy.forEach(({ a, s }) => {
      if (s !== sec) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "location");
      if (toc && a.parentElement === toc) toc.scrollTo({ left: a.offsetLeft - toc.clientWidth / 3, behavior: still ? "auto" : "smooth" });
    });
    // a section counts as "on screen" while it crosses a line about a third down the viewport
    const seen = new Set();
    const watch = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      const first = spy.find(x => seen.has(x.s));
      mark(first ? first.s : null);
    }, { rootMargin: "-30% 0px -60% 0px" });
    spy.forEach(x => watch.observe(x.s));
  }

  // ---- lightbox: a screenshot link opens its large version in a dialog (Esc, ✕ or a click outside closes it) ----
  const zooms = document.querySelectorAll("a.zoom");
  if (zooms.length && window.HTMLDialogElement) {
    const lb = document.createElement("dialog");
    lb.className = "lb";
    lb.setAttribute("aria-label", de ? "Bild groß" : "Large image");
    lb.innerHTML = `<form method="dialog"><button aria-label="${de ? "Schließen" : "Close"}">✕</button></form><img alt=""><p></p>`;
    document.body.appendChild(lb);
    const big = lb.querySelector("img"), cap = lb.querySelector("p");
    zooms.forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      big.src = a.href;
      big.className = a.hasAttribute("data-px") ? "px" : "";
      big.alt = cap.textContent = a.dataset.cap || "";
      lb.showModal();
    }));
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  }

  if (still) return;

  // ---- film strip: runs only while it is on screen ----
  const strip = document.querySelector(".strip");
  if (strip) new IntersectionObserver(es => strip.classList.toggle("still", !es[0].isIntersecting)).observe(strip);

  // ---- cards rise in as they scroll into view; the modelbench bars draw and their numbers count up ----
  root.classList.add("rv-on");
  const count = el => {
    const n = +el.dataset.n, t0 = performance.now(), dur = 1300;
    const frame = now => {
      const k = Math.min(1, Math.max(0, (now - t0 - 250) / dur));
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
    e.target.querySelectorAll("[data-n]").forEach(count);
  }), { threshold: .2 });
  document.querySelectorAll(".rv, .cmp").forEach(el => io.observe(el));

  // ---- the dot grid behind the first screen lights up around the mouse (mouse and pen only) ----
  const intro = document.querySelector(".intro"), spot = intro && intro.querySelector(".spot");
  if (spot && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    intro.addEventListener("pointermove", e => {
      const r = intro.getBoundingClientRect();
      spot.style.setProperty("--mx", (e.clientX - r.left) + "px");
      spot.style.setProperty("--my", (e.clientY - r.top) + "px");
      intro.classList.add("lit");
    });
    intro.addEventListener("pointerleave", () => intro.classList.remove("lit"));
  }
})();
