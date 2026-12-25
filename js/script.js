/* ==========================================================
   PORTFOLIO – IGUERRAJ Meriam
   Chaque fonctionnalité est isolée dans sa propre fonction.
   ========================================================== */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;
  const INTRO = reduceMotion ? 0 : 1400; // durée de l'écran d'accueil (ms)

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* ---------- 1. Thème sombre / clair ---------- */
  function initTheme() {
    const root = document.documentElement;
    const button = $("#theme-toggle");
    const meta = $('meta[name="theme-color"]');

    function apply(theme) {
      root.dataset.theme = theme;
      button.setAttribute("aria-pressed", String(theme === "light"));
      button.setAttribute("aria-label", theme === "light" ? "Passer en mode sombre" : "Passer en mode clair");
      if (meta) meta.setAttribute("content", theme === "light" ? "#f5f0e7" : "#121a15");
      window.dispatchEvent(new Event("themechange")); // la sphère relit ses couleurs
    }

    apply(root.dataset.theme === "light" ? "light" : "dark");

    button.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* stockage indisponible */ }
    });
  }

  /* ---------- 2. Nom lettre par lettre ---------- */
  function initSplitTitle() {
    $$("[data-split]").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      let index = 0;
      words.forEach((word) => {
        const wordSpan = document.createElement("span");
        wordSpan.className = "word";
        [...word].forEach((letter) => {
          const span = document.createElement("span");
          span.className = "char";
          span.textContent = letter;
          span.style.setProperty("--i", index++);
          wordSpan.append(span);
        });
        el.append(wordSpan, " ");
      });
    });
  }

  /* ---------- 3. Effet machine à écrire ---------- */
  function initTyping() {
    const target = $("#typed");
    if (!target || reduceMotion) return;

    const words = ["Génie Digital", "Intelligence Artificielle", "Santé numérique", "Data Science"];
    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    function tick() {
      const word = words[wordIndex];
      charIndex += deleting ? -1 : 1;
      target.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 85;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 350;
      }
      setTimeout(tick, delay);
    }
    setTimeout(tick, INTRO + 2200);
  }

  /* ---------- 4. Apparition au défilement ---------- */
  function initReveal() {
    const items = $$(".reveal");
    const timelines = $$(".timeline");

    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach((el) => el.classList.add("is-visible"));
      timelines.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0) + (el.closest(".hero") ? INTRO : 0);
          el.style.transitionDelay = `${delay}ms`;
          el.classList.add("is-visible");
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ---------- 5. Bandeau défilant ---------- */
  function initMarquee() {
    const track = $("#marquee");
    if (!track || reduceMotion) return;
    $$("li", track).forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.append(clone);
    });
    track.classList.add("is-animated");
  }

  /* ---------- 6. Navigation : progression, lien actif, bouton haut ---------- */
  function initScrollUI() {
    const nav = $("#nav");
    const progress = $("#progress");
    const toTop = $("#to-top");
    const links = $$("[data-link]");
    const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);
    const blobs = $$(".blob");

    let ticking = false;
    function update() {
      const scrollTop = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollTop / max : 0})`;
      nav.classList.toggle("is-scrolled", scrollTop > 20);
      toTop.classList.toggle("is-visible", scrollTop > window.innerHeight * 0.6);
      if (!reduceMotion && scrollTop < window.innerHeight * 1.2) {
        blobs.forEach((blob, i) => (blob.style.translate = `0 ${scrollTop * (0.08 + i * 0.05)}px`)); // parallaxe
      }
      ticking = false;
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();

    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) =>
              link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`)
            );
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach((section) => spy.observe(section));
    }
  }

  /* ---------- 7. Menu mobile ---------- */
  function initMenu() {
    const burger = $("#burger");
    const menu = $("#menu");

    function setOpen(open) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      menu.classList.toggle("is-open", open);
    }
    burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  /* ---------- 8. Halo qui suit la souris (page de garde) ---------- */
  function initGlow() {
    const hero = $(".hero");
    if (!hero || reduceMotion) return;
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      hero.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  }

  /* ---------- 9. Effet 3D des cartes de projets ---------- */
  function initTilt() {
    if (reduceMotion || !canHover) return;
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- 10. Boutons « magnétiques » ---------- */
  function initMagnetic() {
    if (reduceMotion || !canHover) return;
    $$(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty("--tx", `${((event.clientX - rect.left) / rect.width - 0.5) * 10}px`);
        btn.style.setProperty("--ty", `${((event.clientY - rect.top) / rect.height - 0.5) * 8}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--tx", "0px");
        btn.style.setProperty("--ty", "0px");
      });
    });
  }

  /* ---------- 11. Filtre des projets ---------- */
  function initFilters() {
    const buttons = $$(".filter");
    const cards = $$(".project");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        buttons.forEach((b) => {
          const active = b === button;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        cards.forEach((card) => {
          const match = filter === "all" || card.dataset.category.split(" ").includes(filter);
          if (match) {
            card.hidden = false;
            requestAnimationFrame(() => card.classList.remove("is-out"));
          } else {
            card.classList.add("is-out");
            setTimeout(() => {
              if (card.classList.contains("is-out")) card.hidden = true;
            }, 300);
          }
        });
      });
    });
  }

  /* ---------- 12. Formulaire de contact (validation + mailto) ---------- */
  function initForm() {
    const form = $("#contact-form");
    if (!form) return;
    const status = $("#form-status");

    const rules = {
      nom: (v) => (v.trim().length >= 2 ? "" : "Veuillez saisir votre nom."),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Veuillez saisir un email valide."),
      message: (v) => (v.trim().length >= 10 ? "" : "Votre message doit contenir au moins 10 caractères."),
    };

    function validate(field) {
      const error = rules[field.name](field.value);
      field.closest(".field").classList.toggle("has-error", Boolean(error));
      field.setAttribute("aria-invalid", String(Boolean(error)));
      $(`#e-${field.name}`).textContent = error;
      return !error;
    }

    const fields = $$("input, textarea", form);
    fields.forEach((field) => field.addEventListener("blur", () => validate(field)));

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      status.textContent = "";
      const allValid = fields.map(validate).every(Boolean);
      if (!allValid) {
        fields.find((f) => f.getAttribute("aria-invalid") === "true").focus();
        return;
      }
      const { nom, email, message } = Object.fromEntries(new FormData(form));
      const subject = encodeURIComponent(`Contact depuis le portfolio – ${nom}`);
      const body = encodeURIComponent(`${message}\n\n— ${nom} (${email})`);
      window.location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
      status.textContent = "Votre application de messagerie va s'ouvrir pour envoyer le message.";
      form.reset();
    });
  }

  /* ---------- 13. Année du pied de page ---------- */
  function initYear() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ==========================================================
     14. SPHÈRE 3D : des milliers de points reliés par des lignes
         - projection 3D calculée à la main (rotation + perspective)
         - deux ondes de données roses qui parcourent la sphère
         - battement de cœur (la sphère « respire » au rythme d'un pouls)
         - la souris oriente la sphère ; pause hors écran
     ========================================================== */
  function initSphere() {
    const canvas = $("#sphere");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");

    const small = window.matchMedia("(max-width: 640px)").matches;
    const N = small ? 700 : 1200;             // nombre de points
    const MAX_LINK = small ? 0.2 : 0.15;      // distance max d'une liaison

    /* 1) Points répartis régulièrement sur la sphère (spirale de Fibonacci) */
    const X = new Float32Array(N);
    const Y = new Float32Array(N);
    const Z = new Float32Array(N);
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = GOLDEN * i;
      X[i] = Math.cos(theta) * r;
      Y[i] = y;
      Z[i] = Math.sin(theta) * r;
    }

    /* 2) Lignes : chaque point est relié à ses 3 voisins les plus proches */
    const links = [];
    const seen = new Set();
    const maxD2 = MAX_LINK * MAX_LINK;
    for (let i = 0; i < N; i++) {
      const near = [];
      for (let j = 0; j < N; j++) {
        if (j === i) continue;
        const dx = X[i] - X[j], dy = Y[i] - Y[j], dz = Z[i] - Z[j];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < maxD2) near.push([d2, j]);
      }
      near.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < Math.min(3, near.length); k++) {
        const j = near[k][1];
        const a = Math.min(i, j), b = Math.max(i, j);
        const key = a * N + b;
        if (!seen.has(key)) { seen.add(key); links.push(a, b); }
      }
    }

    /* 3) Couleurs lues dans le CSS (changent avec le thème) */
    let C = { a: [181, 154, 104], b: [166, 111, 104], c: [245, 240, 231] };
    const hexToRgb = (hex) => {
      const h = hex.trim().replace("#", "");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    };
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    function readColors() {
      const s = getComputedStyle(document.documentElement);
      const read = (name, fallback) => (s.getPropertyValue(name).trim() ? hexToRgb(s.getPropertyValue(name)) : fallback);
      C = { a: read("--sphere-1", C.a), b: read("--sphere-2", C.b), c: read("--sphere-3", C.c) };
    }
    readColors();

    /* 4) Taille nette sur écrans haute densité */
    let W = 0, H = 0, R = 0;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * 0.4;
    }
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);

    /* 5) Interaction souris : la sphère suit doucement le pointeur */
    let targetX = 0, targetY = 0, curX = 0, curY = 0;
    if (canHover && !reduceMotion) {
      canvas.addEventListener("pointermove", (event) => {
        const rect = canvas.getBoundingClientRect();
        targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 1.6;
        targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.9;
      });
      canvas.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });
    }

    /* 6) Dessin d'une image */
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const pz = new Float32Array(N);
    const glow = new Float32Array(N);

    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      curX += (targetX - curX) * 0.05;
      curY += (targetY - curY) * 0.05;

      const ay = t * 0.00018 + curY;          // rotation autour de l'axe vertical
      const ax = 0.38 + curX;                 // inclinaison
      const cosY = Math.cos(ay), sinY = Math.sin(ay);
      const cosX = Math.cos(ax), sinX = Math.sin(ax);

      // Battement de cœur : deux « bosses » par cycle (comme un vrai pouls)
      const phase = (t % 1700) / 1700;
      const beat = Math.exp(-(((phase - 0.12) / 0.045) ** 2)) + 0.55 * Math.exp(-(((phase - 0.3) / 0.06) ** 2));
      const radius = R * (1 + 0.03 * beat);

      // Deux ondes de données roses qui se croisent (montante et descendante)
      const wave = ((t * 0.00045) % 2.6) - 1.3;
      const wave2 = 1.3 - ((t * 0.00032 + 1.1) % 2.6);
      const cx = W / 2, cy = H / 2;

      for (let i = 0; i < N; i++) {
        const x1 = X[i] * cosY + Z[i] * sinY;      // rotation Y
        const z1 = -X[i] * sinY + Z[i] * cosY;
        const y2 = Y[i] * cosX - z1 * sinX;        // rotation X
        const z2 = Y[i] * sinX + z1 * cosX;
        const scale = 1 + z2 * 0.22;               // perspective : près = plus grand
        px[i] = cx + x1 * radius * scale;
        py[i] = cy + y2 * radius * scale;
        pz[i] = z2;
        const d = Y[i] - wave;
        const d2 = Y[i] - wave2;
        glow[i] = Math.max(Math.exp(-(d * d) / 0.014), Math.exp(-(d2 * d2) / 0.014));
      }

      // Lignes, groupées par profondeur (3 niveaux) pour limiter les appels de dessin
      const back = new Path2D(), mid = new Path2D(), front = new Path2D(), flow = new Path2D();
      for (let k = 0; k < links.length; k += 2) {
        const a = links[k], b = links[k + 1];
        const z = (pz[a] + pz[b]) * 0.5;
        const g = (glow[a] + glow[b]) * 0.5;
        const path = g > 0.35 ? flow : z < -0.25 ? back : z < 0.25 ? mid : front;
        path.moveTo(px[a], py[a]);
        path.lineTo(px[b], py[b]);
      }
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = rgba(C.a, 0.1);  ctx.stroke(back);
      ctx.strokeStyle = rgba(C.a, 0.26); ctx.stroke(mid);
      ctx.strokeStyle = rgba(C.a, 0.55); ctx.stroke(front);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = rgba(C.b, 0.9);  ctx.stroke(flow);

      // Points, par profondeur : plus près = plus gros et plus lumineux
      const alphas = [0.25, 0.6, 1];
      const sizes = [1.1, 1.7, 2.3];
      for (let level = 0; level < 3; level++) {
        ctx.fillStyle = rgba(C.c, alphas[level]);
        const s = sizes[level];
        for (let i = 0; i < N; i++) {
          if (glow[i] > 0.35) continue;
          const z = pz[i];
          const lv = z < -0.25 ? 0 : z < 0.25 ? 1 : 2;
          if (lv === level) ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
        }
      }
      ctx.fillStyle = rgba(C.b, 0.95);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (glow[i] > 0.35) { ctx.moveTo(px[i] + 2.8, py[i]); ctx.arc(px[i], py[i], 2.8, 0, Math.PI * 2); }
      }
      ctx.fill();

      // Onde de choc du battement de cœur
      if (phase > 0.1 && phase < 0.75) {
        const p = (phase - 0.1) / 0.65;
        ctx.strokeStyle = rgba(C.b, (1 - p) * 0.35);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (1.02 + p * 0.3), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    /* 7) Boucle d'animation (en pause hors écran ou onglet masqué) */
    let visible = true, rafId = 0, running = false;
    function loop(t) { frame(t); rafId = requestAnimationFrame(loop); }
    function start() { if (!running && visible && !document.hidden && !reduceMotion) { running = true; rafId = requestAnimationFrame(loop); } }
    function stop() { running = false; cancelAnimationFrame(rafId); }

    if (reduceMotion) {
      frame(2200); // une seule image fixe
      window.addEventListener("themechange", () => { readColors(); frame(2200); });
      window.addEventListener("resize", () => { resize(); frame(2200); });
    } else {
      window.addEventListener("themechange", readColors);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          visible ? start() : stop();
        }).observe(canvas);
      }
      start();
    }
  }

  /* ---------- Lancement ---------- */
  initTheme();
  initSplitTitle();
  initTyping();
  initReveal();
  initMarquee();
  initScrollUI();
  initMenu();
  initGlow();
  initTilt();
  initMagnetic();
  initFilters();
  initForm();
  initYear();
  initSphere();
})();