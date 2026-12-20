// Portfolio interactions: typing effect, scroll reveal, nav, counters, filters, tilt, particles.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Typing effect ---------- */
  const words = [
    "scalable Django & FastAPI backends.",
    "real-time apps with WebSockets.",
    "clean React interfaces.",
    "RAG pipelines with LangGraph.",
  ];
  const typed = $("#typed");
  if (reduceMotion) {
    typed.textContent = words[0];
  } else {
    let w = 0, c = 0, deleting = false;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (!deleting && c < word.length) { c++; setTimeout(tick, 55); }
      else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
      else if (c > 0) { c--; setTimeout(tick, 28); }
      else { deleting = false; w = (w + 1) % words.length; setTimeout(tick, 300); }
    };
    tick();
  }

  /* ---------- Split hero name into animated letters ---------- */
  const nameEl = $(".name");
  const nameText = nameEl.firstChild.textContent.trim();
  nameEl.setAttribute("aria-label", nameText);
  let ci = 0;
  const frag = document.createDocumentFragment();
  nameText.split(" ").forEach((word, wi, arr) => {
    const w = document.createElement("span");
    w.className = "word";
    w.setAttribute("aria-hidden", "true");
    [...word].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch;
      s.style.setProperty("--i", ci++);
      w.append(s);
    });
    frag.append(w);
    if (wi < arr.length - 1) frag.append(" ");
  });
  nameEl.firstChild.replaceWith(frag);
  const nameDot = $(".dot", nameEl);
  nameDot.classList.add("ch");
  nameDot.setAttribute("aria-hidden", "true");
  nameDot.style.setProperty("--i", ci);

  /* ---------- Text scramble ---------- */
  const glyphs = "!<>-_\\/[]{}=+*^?#01";
  const scramble = (el, finalText, dur = 700) => {
    if (reduceMotion) return;
    const t0 = performance.now();
    cancelAnimationFrame(el._scr);
    const frame = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const done = Math.floor(p * finalText.length);
      let out = finalText.slice(0, done);
      for (let i = done; i < finalText.length; i++) {
        out += finalText[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (p < 1) el._scr = requestAnimationFrame(frame);
    };
    el._scr = requestAnimationFrame(frame);
  };
  $$(".section-title").forEach((h) => {
    const node = [...h.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const span = document.createElement("span");
    span.className = "title-text";
    span.textContent = span.dataset.text = node.textContent.trim();
    node.replaceWith(" ", span);
  });

  /* ---------- Reveal on scroll (with stagger) ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = $$(".reveal", el.parentElement);
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 90}ms`;
      el.classList.add("visible");
      if (el.classList.contains("section-title")) {
        const t = $(".title-text", el);
        if (t) setTimeout(() => scramble(t, t.dataset.text, 900), 150);
      }
      revealObserver.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  /* ---------- Preloader ---------- */
  const loader = $("#loader");
  const startPage = () => {
    document.body.classList.remove("loading");
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  };
  if (reduceMotion || !loader) {
    if (loader) loader.remove();
    startPage();
  } else {
    const count = $("#loaderCount"), bar = $(".loader-bar span");
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const v = Math.round(100 * (1 - Math.pow(1 - p, 2)));
      count.textContent = `${v}%`;
      bar.style.transform = `scaleX(${v / 100})`;
      if (p < 1) return requestAnimationFrame(step);
      finish();
    };
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      loader.classList.add("done");
      setTimeout(startPage, 300);
      setTimeout(() => loader.remove(), 1300);
    };
    setTimeout(finish, 2500); // safety net if animation frames are throttled
    requestAnimationFrame(step);
  }

  /* ---------- Count-up stats ---------- */
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = +el.dataset.count;
      if (reduceMotion) { el.textContent = target; return; }
      const start = performance.now(), dur = 1200;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObserver.observe(el));

  /* ---------- Nav: shadow, hide on scroll down, progress, active link ---------- */
  const nav = $("#nav"), progress = $(".progress"), toTop = $("#toTop");
  const heroInner = $(".hero-inner"), timeline = $(".timeline");
  if (reduceMotion) timeline.style.setProperty("--p", "1");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 20);
    nav.classList.toggle("hide", y > lastY && y > 400 && !document.body.classList.contains("menu-open"));
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    toTop.classList.toggle("show", y > 600);
    if (!reduceMotion) {
      if (y < window.innerHeight) {
        heroInner.style.transform = `translateY(${y * 0.25}px)`;
        heroInner.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.85)));
      }
      const r = timeline.getBoundingClientRect();
      const tp = Math.min(Math.max((window.innerHeight * 0.75 - r.top) / r.height, 0), 1);
      timeline.style.setProperty("--p", tp.toFixed(3));
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

  const links = $$(".nav-links a[href^='#']");
  links.forEach((a) => {
    const t = a.textContent;
    a.addEventListener("mouseenter", () => scramble(a, t, 380));
  });
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
  const setMenu = (open) => {
    menuBtn.classList.toggle("open", open);
    navLinks.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Project filters ---------- */
  const filters = $$(".filter"), projects = $$(".project");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.toggle("active", b === btn));
    const f = btn.dataset.filter;
    projects.forEach((p) => {
      const show = f === "all" || p.dataset.tags.split(" ").includes(f);
      p.classList.toggle("hidden", !show);
      if (show) p.classList.add("visible");
    });
  }));

  /* ---------- 3D tilt + glow on cards (desktop only) ---------- */
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover && !reduceMotion) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg) translateY(-4px)`;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- Seamless marquee ---------- */
  $$(".marquee-track").forEach((t) => { t.innerHTML += t.innerHTML; });

  if (canHover && !reduceMotion) {
    /* ---------- Custom cursor ---------- */
    const dot = $(".cursor-dot"), ring = $(".cursor-ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.body.classList.add("has-cursor");
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      dot.classList.remove("out"); ring.classList.remove("out");
    });
    const follow = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener("mouseover", (e) => {
      ring.classList.toggle("hover", !!e.target.closest("a, button, .chips li, .name .ch, .tech"));
    });
    document.addEventListener("mousedown", () => ring.classList.add("down"));
    document.addEventListener("mouseup", () => ring.classList.remove("down"));
    document.documentElement.addEventListener("mouseleave", () => { dot.classList.add("out"); ring.classList.add("out"); });

    /* ---------- Magnetic buttons ---------- */
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.45}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    /* ---------- Hero visual parallax ---------- */
    const hv = $(".hero-visual"), cards = $$(".float-card");
    window.addEventListener("mousemove", (e) => {
      if (window.scrollY > window.innerHeight) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      hv.style.translate = `${x * -20}px ${y * -20}px`;
      cards.forEach((c, i) => { c.style.translate = `${x * (30 + i * 12)}px ${y * (30 + i * 12)}px`; });
    });
  }

  /* ---------- 3D tech globe ---------- */
  const globe = $("#globe");
  if (globe) {
    const TECH = [
      ["Python", "python"], ["Django", "django"], ["Django REST Framework", "drf"], ["FastAPI", "fastapi"], ["React", "react"],
      ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["PostgreSQL", "postgresql"],
      ["Redis", "redis"], ["Docker", "docker"], ["Celery", "celery"], ["LangChain", "langchain"],
      ["LangGraph", "langgraph"], ["Anthropic", "anthropic"], ["Tailwind CSS", "tailwindcss"],
      ["MongoDB", "mongodb"], ["GitHub Actions", "githubactions"], ["Git", "git"], ["Redux", "redux"],
      ["Firebase", "firebase"], ["TanStack Query", "tanstack.png"], ["Swagger", "swagger"],
    ];
    const wire = document.createElement("canvas");
    wire.className = "globe-wire";
    globe.append(wire);
    const wctx = wire.getContext("2d");
    const hint = document.createElement("span");
    hint.className = "globe-hint";
    hint.textContent = "drag to spin";
    globe.append(hint);

    // Spread the logos evenly over a sphere (Fibonacci lattice)
    const nodes = TECH.map(([name, file], i, arr) => {
      const el = document.createElement("div");
      el.className = "tech";
      el.dataset.name = name;
      el.innerHTML = `<img src="images/tech/${file.includes(".") ? file : `${file}.svg`}" alt="" draggable="false">`;
      globe.append(el);
      const y = 1 - ((i + 0.5) * 2) / arr.length, r = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
      return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r };
    });

    let S = 0, R = 0;
    const sizeGlobe = () => {
      S = globe.offsetWidth; R = S * 0.4;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      wire.width = wire.height = S * d;
      wctx.setTransform(d, 0, 0, d, 0, 0);
    };
    sizeGlobe();

    let ax = -0.35, ay = 0, vx = 0, vy = 0.004, hovering = false, drag = null, running = false, graf = null;
    const rotate = (x, y, z) => {
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
    };
    const project = ([x, y, z]) => { const f = 2.6 / (2.6 - z); return [S / 2 + x * R * f, S / 2 + y * R * f, z]; };

    // Latitude and longitude lines, brighter at the front
    const drawWire = () => {
      wctx.clearRect(0, 0, S, S);
      wctx.lineWidth = 1;
      const seg = 40, TAU = Math.PI * 2;
      const circle = (pt) => {
        let prev = project(rotate(...pt(0)));
        for (let k = 1; k <= seg; k++) {
          const cur = project(rotate(...pt(k / seg)));
          const depth = ((prev[2] + cur[2]) / 2 + 1) / 2;
          wctx.strokeStyle = `rgba(96, 165, 250, ${0.04 + 0.22 * depth})`;
          wctx.beginPath(); wctx.moveTo(prev[0], prev[1]); wctx.lineTo(cur[0], cur[1]); wctx.stroke();
          prev = cur;
        }
      };
      [-60, -30, 0, 30, 60].forEach((deg) => {
        const p = (deg * Math.PI) / 180, c = Math.cos(p), s = Math.sin(p);
        circle((t) => [c * Math.cos(TAU * t), s, c * Math.sin(TAU * t)]);
      });
      for (let m = 0; m < 6; m++) {
        const l = (m * Math.PI) / 6, cl = Math.cos(l), sl = Math.sin(l);
        circle((t) => [Math.cos(TAU * t) * cl, Math.sin(TAU * t), Math.cos(TAU * t) * sl]);
      }
    };

    const render = () => {
      nodes.forEach((p) => {
        const [x, y, z] = rotate(p.x, p.y, p.z);
        const f = 2.6 / (2.6 - z), depth = (z + 1) / 2;
        p.el.style.transform = `translate(-50%, -50%) translate3d(${x * R * f}px, ${y * R * f}px, 0) scale(${0.5 + 0.6 * depth})`;
        p.el.style.opacity = (0.2 + 0.8 * depth).toFixed(3);
        p.el.style.zIndex = String(Math.round(depth * 100));
        p.el.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 5).toFixed(2)}px)` : "";
      });
      drawWire();
    };
    window.addEventListener("resize", () => { sizeGlobe(); render(); });

    const loop = () => {
      if (!drag) {
        const base = hovering ? 0.0012 : 0.004;
        vy += (base - vy) * 0.03;
        vx += (0 - vx) * 0.03;
      }
      ay += vy;
      ax = Math.max(-1.2, Math.min(1.2, ax + vx));
      render();
      graf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running && !reduceMotion) { running = true; loop(); } };
    const stop = () => { running = false; cancelAnimationFrame(graf); };

    globe.addEventListener("mouseenter", () => { hovering = true; });
    globe.addEventListener("mouseleave", () => { hovering = false; });
    globe.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY };
      globe.classList.add("dragging");
      hint.style.opacity = "0";
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      vy = (e.clientX - drag.x) * 0.006;
      vx = -(e.clientY - drag.y) * 0.006;
      drag = { x: e.clientX, y: e.clientY };
    });
    const endDrag = () => { drag = null; globe.classList.remove("dragging"); };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    render();
    // Only animate while the hero is on screen
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(globe);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }

  /* ---------- Copy email ---------- */
  const toast = $("#toast");
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove("show"), 2000);
  };
  $("#copyEmail").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast("Email copied!"); }
    catch { showToast(email); }
  });

  /* ---------- Background particle network ---------- */
  const canvas = $("#bg"), ctx = canvas.getContext("2d");
  let pts = [], W = 0, H = 0, raf = null;
  const mouse = { x: -9999, y: -9999 };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(70, (W * H) / 18000));
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = "rgba(59,158,255,0.55)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(59,158,255,${0.14 * (1 - d / 130)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 170) {
        ctx.strokeStyle = `rgba(34,211,238,${0.35 * (1 - md / 170)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    raf = requestAnimationFrame(draw);
  };
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  if (reduceMotion) { draw(); cancelAnimationFrame(raf); }
  else {
    draw();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf); else draw();
    });
  }
})();
