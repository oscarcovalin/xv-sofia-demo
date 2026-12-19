(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

  // Fallback seguro si no hay GSAP o el usuario prefiere menos movimiento
  if (prefersReducedMotion || !hasGsap) {
    if (prefersReducedMotion) {
      console.info(
        "[XVMotion] prefers-reduced-motion: reduce está activo en tu sistema o navegador; las animaciones de desplazamiento se desactivaron."
      );
    }
    window.XVMotion = {
      playHero() {},
      resetHero() {},
      refresh() {},
    };
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  document.documentElement.classList.add("gsap-motion");

  /**
   * Divide un elemento de texto en palabras (.motion-word) y caracteres (.motion-char)
   * conservando un clon .sr-only para lectores de pantalla.
   * En tipografía cursiva (script) solo divide por palabras para respetar ligaduras.
   */
  function splitTextElement(el, mode) {
    if (!el || el.dataset.motionSplit === "1") return [];
    const rawText = el.textContent;
    if (!rawText || !rawText.trim()) return [];
    // No dividir elementos que ya contienen nodos hijos complejos (ej. <span> cursivo dentro de <h2>)
    if (el.children.length > 0 && mode === "chars") return [];

    el.dataset.motionSplit = "1";
    const visual = document.createElement("span");
    visual.className = "motion-visual";
    visual.setAttribute("aria-hidden", "true");

    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = rawText.trim();

    const units = [];
    const tokens = rawText.trim().split(/(\s+)/);

    tokens.forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        visual.appendChild(document.createTextNode(" "));
        return;
      }

      const wordWrap = document.createElement("span");
      wordWrap.className = "motion-word";

      if (mode === "words") {
        wordWrap.textContent = token;
        units.push(wordWrap);
      } else {
        Array.from(token).forEach((ch) => {
          const chSpan = document.createElement("span");
          chSpan.className = "motion-char";
          chSpan.textContent = ch;
          wordWrap.appendChild(chSpan);
          units.push(chSpan);
        });
      }
      visual.appendChild(wordWrap);
    });

    el.replaceChildren(sr, visual);
    return units;
  }

  const isEnvelopeLocked = () =>
    document.body.classList.contains("envelope-locked");

  // Helper para registrar animaciones que se reproducen al entrar en vista (nunca detrás del sobre)
  function bindReveal(target, vars, startPos) {
    if (!target) return null;
    const tween = gsap.from(target, {
      ...vars,
      paused: true,
    });
    ScrollTrigger.create({
      trigger: target,
      start: startPos || "top 82%",
      fastScrollEnd: true,
      onEnter: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
      onEnterBack: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
    });
    return { target, tween };
  }

  const tracked = [];

  // -------------------------------------------------------
  // 1. HERO: coreografía al abrir el sobre + escritura cursiva
  // -------------------------------------------------------
  const heroTop = document.querySelector(".hero__top");
  const heroEyebrow = document.querySelector(".hero__eyebrow");
  const heroTitle = document.querySelector(".hero__title");
  const heroDate = document.querySelector(".hero__date");
  const heroScroll = document.querySelector(".hero__scroll");

  let heroTl = null;

  function buildHeroTimeline() {
    if (heroTl) heroTl.kill();
    if (heroTitle) {
      heroTitle.classList.remove("is-write-done");
      heroTitle.classList.add("is-write-ready");
      gsap.set(heroTitle, { "--write-progress": "0%" });
    }
    const riseItems = [heroTop, heroEyebrow].filter(Boolean);
    gsap.set(riseItems, { autoAlpha: 0, y: 20 });
    if (heroDate) gsap.set(heroDate, { autoAlpha: 0, y: 18 });
    if (heroScroll) gsap.set(heroScroll, { autoAlpha: 0, y: 16 });

    heroTl = gsap.timeline({ paused: true });

    if (riseItems.length) {
      heroTl.to(
        riseItems,
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.16,
          ease: "power2.out",
          clearProps: "transform",
        },
        0
      );
    }

    if (heroTitle) {
      heroTl.to(
        heroTitle,
        {
          "--write-progress": "116%",
          duration: 2.2,
          ease: "sine.inOut",
          onComplete: () => {
            heroTitle.classList.remove("is-write-ready");
            heroTitle.classList.add("is-write-done");
          },
        },
        0.15
      );
    }

    if (heroDate) {
      heroTl.to(
        heroDate,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
          clearProps: "transform",
        },
        1.55
      );
    }

    if (heroScroll) {
      heroTl.to(
        heroScroll,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          clearProps: "transform",
        },
        1.95
      );
    }
  }

  buildHeroTimeline();

  // -------------------------------------------------------
  // 2. TÍTULOS, EYEBROWS, CURSIVAS Y PIE DE FOTOS
  // -------------------------------------------------------
  function setupTextAnimations() {
    // Eyebrows y encabezados no cursivos (por carácter)
    const charSelectors = [
      "main section .eyebrow",
      "main section h2",
      "main section h3",
      ".date-banner",
      ".social__tag",
      ".ending__date",
    ].join(", ");

    document.querySelectorAll(charSelectors).forEach((el) => {
      if (
        el.closest(".timeline__item") ||
        el.closest(".pass-result") ||
        el.classList.contains("rsvp-card__guest")
      ) {
        return;
      }
      // Si un h2 contiene un <span class="script-accent">, animar cada tramo por separado
      const scriptChild = el.querySelector(".script-accent");
      if (scriptChild) {
        const textOnlyNodes = [];
        Array.from(el.childNodes).forEach((node) => {
          if (node.nodeType === 3 && node.textContent.trim()) {
            const raw = node.textContent;
            const hasLeading = /^\s/.test(raw);
            const hasTrailing = /\s$/.test(raw);
            const frag = document.createDocumentFragment();
            if (hasLeading) frag.appendChild(document.createTextNode(" "));
            const wrap = document.createElement("span");
            wrap.textContent = raw.trim();
            frag.appendChild(wrap);
            if (hasTrailing) frag.appendChild(document.createTextNode(" "));
            el.replaceChild(frag, node);
            textOnlyNodes.push(wrap);
          }
        });
        textOnlyNodes.forEach((span) => {
          const chars = splitTextElement(span, "chars");
          if (chars.length) animateCharDrop(el, chars);
        });
        const words = splitTextElement(scriptChild, "words");
        if (words.length) animateWordDrop(scriptChild, words, 0.22);
        return;
      }

      const chars = splitTextElement(el, "chars");
      if (chars.length) {
        animateCharDrop(el, chars);
      }
    });

    // Tipografía cursiva de una sola palabra con trazo caligráfico izquierda -> derecha
    [".opening__signature strong", ".dress__style", ".ending__name"].forEach(
      (sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          el.classList.add("script-write-ready");
          gsap.set(el, { "--write-progress": "0%" });
          const tween = gsap.to(el, {
            "--write-progress": "116%",
            duration: 1.5,
            ease: "sine.inOut",
            paused: true,
            onComplete: () => {
              el.classList.remove("script-write-ready");
              el.classList.add("script-write-done");
            },
          });
          ScrollTrigger.create({
            trigger: el,
            start: "top 84%",
            fastScrollEnd: true,
            onEnter: () => {
              if (!isEnvelopeLocked()) tween.play();
            },
            onEnterBack: () => {
              if (!isEnvelopeLocked()) tween.play();
            },
          });
          tracked.push({ target: el, tween });
        });
      }
    );

    // Resto de cursivas y captions (por palabra para mantener ligaduras continuas)
    const wordSelectors = [
      ".ending__quote",
      ".photo-frame__caption",
      ".rsvp-card__guest",
    ].join(", ");

    document.querySelectorAll(wordSelectors).forEach((el) => {
      if (el.dataset.motionSplit === "1") return;
      const words = splitTextElement(el, "words");
      if (words.length) animateWordDrop(el, words, 0);
    });
  }

  function animateCharDrop(triggerEl, chars) {
    const tween = gsap.from(chars, {
      y: -26,
      rotation: 4,
      autoAlpha: 0,
      duration: 0.95,
      stagger: { amount: Math.min(0.76, chars.length * 0.032) },
      ease: "power3.out",
      clearProps: "transform,opacity,visibility",
      paused: true,
    });
    ScrollTrigger.create({
      trigger: triggerEl,
      start: "top 82%",
      fastScrollEnd: true,
      onEnter: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
      onEnterBack: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
    });
    tracked.push({ target: triggerEl, tween });
  }

  function animateWordDrop(triggerEl, words, delay) {
    const tween = gsap.from(words, {
      y: -20,
      rotation: 3,
      autoAlpha: 0,
      duration: 1.0,
      delay,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "transform,opacity,visibility",
      paused: true,
    });
    ScrollTrigger.create({
      trigger: triggerEl,
      start: "top 84%",
      fastScrollEnd: true,
      onEnter: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
      onEnterBack: () => {
        if (!isEnvelopeLocked()) tween.play();
      },
    });
    tracked.push({ target: triggerEl, tween });
  }

  // -------------------------------------------------------
  // 3. PÁRRAFOS, BOTONES, ORNAMENTOS Y CONTENEDORES
  // -------------------------------------------------------
  function setupSupportingElements() {
    // Fade limpio en textos de apoyo y controles
    const fadeSelectors = [
      "main section .body-copy",
      "main section .opening__signature",
      "main section .family__name",
      "main section .venue-card__kind",
      "main section .venue-card__time",
      "main section .venue-card__address",
      "main section .dress__primary",
      "main section .dress__note",
      "main section .gift-block__meta",
      "main section .info-list li",
      "main section .field",
      "main section .rsvp-fieldset",
      "main section .rsvp-count-wrap",
      "main section .rsvp-card__eyebrow",
      "main section .rsvp-card__for",
      "main section .rsvp-card__pass-pill",
      "main section .rsvp-deadline",
      "main section .form-note",
      "main section .album-caption",
      "main section .album-hint",
      "main section .btn-pill",
      ".album-controls",
      ".site-footer__brand",
      ".site-footer__actions",
    ].join(", ");

    document.querySelectorAll(fadeSelectors).forEach((el) => {
      if (
        el.closest(".pass-result") ||
        el.closest(".bank-card") ||
        el.closest("#hero") ||
        el.closest(".hero")
      ) {
        return;
      }
      const item = bindReveal(
        el,
        {
          autoAlpha: 0,
          duration: 0.95,
          ease: "sine.out",
          clearProps: "opacity,visibility",
        },
        "clamp(top 91%)"
      );
      if (item) tracked.push(item);
    });

    // Elementos visuales con ligera elevación (ornamentos, marcos de foto, arcos)
    document
      .querySelectorAll(
        "main .ornament, main .ending__heart, .venue-card__arch, .photo-frame, .album-viewport"
      )
      .forEach((el) => {
        const item = bindReveal(
          el,
          {
            y: 18,
            scale: 0.96,
            autoAlpha: 0,
            duration: 1.05,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          "clamp(top 89%)"
        );
        if (item) tracked.push(item);
      });

    // Esquinas y sprays florales decorativos en overlay
    document.querySelectorAll(".floral-accent").forEach((el) => {
      const fromLeft =
        el.classList.contains("floral-accent--bl") ||
        el.classList.contains("floral-accent--tl") ||
        el.classList.contains("floral-accent--edge-left");
      const tween = gsap.from(el, {
        x: fromLeft ? -26 : 26,
        y: 26,
        scale: 0.7,
        autoAlpha: 0,
        duration: 1.45,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility",
        paused: true,
        onComplete: () => el.classList.add("is-swaying"),
      });
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        fastScrollEnd: true,
        onEnter: () => {
          if (!isEnvelopeLocked()) tween.play();
        },
        onEnterBack: () => {
          if (!isEnvelopeLocked()) tween.play();
        },
      });
      tracked.push({ target: el, tween });
    });

    // Bouquet central del cierre
    const bouquet = document.querySelector(".ending__bouquet");
    if (bouquet) {
      const bItem = bindReveal(
        bouquet,
        {
          scale: 0.84,
          y: 20,
          autoAlpha: 0,
          duration: 1.35,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        },
        "top 88%"
      );
      if (bItem) tracked.push(bItem);
    }

    // Fecha editorial dividida (SÁBADO | 20 | MARZO + 2027)
    const fechaSplit = document.querySelector(".fecha-split");
    if (fechaSplit) {
      const num = fechaSplit.querySelector(".fecha-split__num");
      const sides = fechaSplit.querySelectorAll(".fecha-split__side");
      const yr = document.querySelector(".fecha-split__year");
      const fTl = gsap.timeline({ paused: true });
      if (num) {
        fTl.from(num, {
          y: 24,
          scale: 0.8,
          autoAlpha: 0,
          duration: 0.85,
          ease: "back.out(1.35)",
          clearProps: "transform,opacity,visibility",
        });
      }
      if (sides.length) {
        fTl.from(
          sides,
          {
            x: (i) => (i === 0 ? -32 : 32),
            autoAlpha: 0,
            duration: 0.78,
            stagger: 0.14,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0.16
        );
      }
      if (yr) {
        fTl.from(
          yr,
          {
            y: 10,
            autoAlpha: 0,
            duration: 0.65,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0.32
        );
      }
      ScrollTrigger.create({
        trigger: fechaSplit,
        start: "top 82%",
        fastScrollEnd: true,
        onEnter: () => {
          if (!isEnvelopeLocked()) fTl.play();
        },
        onEnterBack: () => {
          if (!isEnvelopeLocked()) fTl.play();
        },
      });
      tracked.push({ target: fechaSplit, tween: fTl });
    }

    // Swatches de paleta en vestimenta
    const swatchesWrap = document.getElementById("vest-tonos");
    if (swatchesWrap && swatchesWrap.children.length) {
      const tween = gsap.from(Array.from(swatchesWrap.children), {
        y: 14,
        scale: 0.85,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "back.out(1.3)",
        clearProps: "transform,opacity,visibility",
        paused: true,
      });
      ScrollTrigger.create({
        trigger: swatchesWrap,
        start: "top 84%",
        fastScrollEnd: true,
        onEnter: () => {
          if (!isEnvelopeLocked()) tween.play();
        },
        onEnterBack: () => {
          if (!isEnvelopeLocked()) tween.play();
        },
      });
      tracked.push({ target: swatchesWrap, tween });
    }
  }

  // -------------------------------------------------------
  // 4. CALENDARIO EN CASCADA + POP DEL DÍA DEL EVENTO
  // -------------------------------------------------------
  function setupCalendarChoreography() {
    const card = document.querySelector(".calendar-card");
    if (!card) return;

    const head = card.querySelector(".calendar-card__head");
    const dows = card.querySelectorAll(".calendar-grid__dow");
    const days = card.querySelectorAll(".calendar-grid__day:not(.calendar-grid__day--empty)");
    const activeDay = card.querySelector(".calendar-grid__day--active");

    const tl = gsap.timeline({ paused: true });

    tl.from(card, {
      y: 20,
      scale: 0.96,
      autoAlpha: 0,
      duration: 0.7,
      ease: "power2.out",
      clearProps: "transform,opacity,visibility",
    });

    if (head) {
      tl.from(
        head,
        {
          scaleX: 0.85,
          autoAlpha: 0,
          duration: 0.5,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        },
        0.12
      );
    }

    if (dows.length) {
      tl.from(
        dows,
        {
          y: -10,
          autoAlpha: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        },
        0.22
      );
    }

    if (days.length) {
      tl.from(
        days,
        {
          y: -22,
          scale: 0.76,
          rotation: (i) => (i % 2 ? 6 : -6),
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.025,
          ease: "back.out(1.25)",
          clearProps: "transform,opacity,visibility",
        },
        0.34
      );
    }

    if (activeDay) {
      gsap.set(activeDay, {
        "--mark-scale": 0,
        "--ring-opacity": 0,
        "--ring-scale": 0.75,
      });
      tl.to(
        activeDay,
        {
          "--mark-scale": 1,
          duration: 0.55,
          ease: "back.out(1.8)",
        },
        ">-0.05"
      ).to(
        activeDay,
        {
          keyframes: [
            { "--ring-opacity": 0.7, "--ring-scale": 0.85, duration: 0.01 },
            { "--ring-opacity": 0, "--ring-scale": 1.45, duration: 0.9, ease: "power2.out" },
          ],
        },
        "<0.05"
      );
    }

    ScrollTrigger.create({
      trigger: card,
      start: "top 78%",
      fastScrollEnd: true,
      onEnter: () => {
        if (!isEnvelopeLocked()) tl.play();
      },
      onEnterBack: () => {
        if (!isEnvelopeLocked()) tl.play();
      },
    });
    tracked.push({ target: card, tween: tl });
  }

  // -------------------------------------------------------
  // 5. CUENTA REGRESIVA (STAGGER DE CAJAS + CONTEO 00 -> VALOR REAL)
  // -------------------------------------------------------
  function setupCountdown() {
    const grid = document.getElementById("countdown-grid");
    if (!grid) return;
    const cells = Array.from(grid.children);
    let playedCountUp = false;

    const tl = gsap.timeline({ paused: true });
    tl.from(cells, {
      y: 34,
      scale: 0.84,
      autoAlpha: 0,
      duration: 0.85,
      stagger: 0.14,
      ease: "back.out(1.25)",
      clearProps: "transform,opacity,visibility",
    });

    function runCountUp() {
      if (playedCountUp || !window.XVCountdown) return;
      playedCountUp = true;
      const target = window.XVCountdown.computeRemaining();
      if (!target) return;

      const state = { d: 0, h: 0, m: 0, s: 0 };
      window.XVCountdown.setCountUpActive(true);
      window.XVCountdown.setValues(0, 0, 0, 0);

      gsap.to(state, {
        d: target.days,
        h: target.hours,
        m: target.minutes,
        s: target.seconds,
        duration: 1.35,
        ease: "power2.out",
        onUpdate: () => {
          window.XVCountdown.setValues(
            Math.round(state.d),
            Math.round(state.h),
            Math.round(state.m),
            Math.round(state.s)
          );
        },
        onComplete: () => {
          window.XVCountdown.setCountUpActive(false);
          const fresh = window.XVCountdown.computeRemaining();
          if (fresh) {
            window.XVCountdown.setValues(
              fresh.days,
              fresh.hours,
              fresh.minutes,
              fresh.seconds
            );
          }
        },
      });
    }

    ScrollTrigger.create({
      trigger: grid,
      start: "top 84%",
      fastScrollEnd: true,
      onEnter: () => {
        if (isEnvelopeLocked()) return;
        tl.play();
        runCountUp();
      },
      onEnterBack: () => {
        if (isEnvelopeLocked()) return;
        tl.play();
        runCountUp();
      },
    });
    tracked.push({ target: grid, tween: tl });
  }

  // -------------------------------------------------------
  // 6. ITINERARIO: ESPINA VERTICAL + 3 PASOS POR FILA
  // -------------------------------------------------------
  function setupTimeline() {
    const list = document.getElementById("timeline-list");
    if (!list) return;

    gsap.set(list, { "--timeline-progress": 0 });
    gsap.to(list, {
      "--timeline-progress": 1,
      ease: "none",
      scrollTrigger: {
        trigger: list,
        start: "top 75%",
        end: "bottom 65%",
        scrub: 0.6,
      },
    });

    const poses = [
      { scale: 0.4, rotation: -28 },
      { x: -30, rotation: -12 },
      { y: -28, rotation: 12 },
      { y: 22, scale: 0.65 },
      { rotation: -45, scale: 0.72 },
      { scale: 0.35, y: 14 },
    ];

    list.querySelectorAll(".timeline__item").forEach((item, i) => {
      const node = item.querySelector(".timeline__node");
      const time = item.querySelector(".timeline__time");
      const title = item.querySelector(".timeline__title");
      const chars = title ? splitTextElement(title, "chars") : [];

      const rowTl = gsap.timeline({ paused: true });
      if (node) {
        rowTl.from(node, {
          ...poses[i % poses.length],
          autoAlpha: 0,
          duration: 0.85,
          ease: "back.out(1.4)",
          clearProps: "transform,opacity,visibility",
        });
      }
      if (time) {
        rowTl.from(
          time,
          {
            x: i % 2 ? 16 : -16,
            autoAlpha: 0,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0.16
        );
      }
      if (chars.length) {
        rowTl.from(
          chars,
          {
            y: -14,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.024,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0.26
        );
      }

      ScrollTrigger.create({
        trigger: item,
        start: "top 84%",
        fastScrollEnd: true,
        onEnter: () => {
          if (!isEnvelopeLocked()) rowTl.play();
        },
        onEnterBack: () => {
          if (!isEnvelopeLocked()) rowTl.play();
        },
      });
      tracked.push({ target: item, tween: rowTl });
    });
  }

  // -------------------------------------------------------
  // 7. TRAZO DEL VESTIDO DE GALA Y TIARA EN SVG
  // -------------------------------------------------------
  function setupDressDrawing() {
    const svg = document.querySelector(".dress__svg");
    if (!svg) return;
    const strokes = Array.from(svg.querySelectorAll("path"));
    const dot = svg.querySelector("circle");
    if (!strokes.length) return;

    strokes.forEach((shape) => {
      if (typeof shape.getTotalLength !== "function") return;
      const len = shape.getTotalLength();
      shape.style.strokeDasharray = `${len}`;
      shape.style.strokeDashoffset = `${len}`;
    });

    const tl = gsap.timeline({ paused: true });
    tl.to(strokes, {
      strokeDashoffset: 0,
      duration: 1.45,
      stagger: 0.09,
      ease: "power2.inOut",
    });
    if (dot) {
      tl.from(
        dot,
        {
          scale: 0.7,
          autoAlpha: 0,
          transformOrigin: "center center",
          duration: 0.45,
          ease: "back.out(1.6)",
        },
        0.35
      );
    }

    ScrollTrigger.create({
      trigger: svg,
      start: "top 82%",
      fastScrollEnd: true,
      onEnter: () => {
        if (!isEnvelopeLocked()) tl.play();
      },
      onEnterBack: () => {
        if (!isEnvelopeLocked()) tl.play();
      },
    });
    tracked.push({ target: svg, tween: tl });
  }

  // -------------------------------------------------------
  // 8. PARALLAX SUAVE EN HERO, FONDO SATINADO E INTERLUDIOS
  // -------------------------------------------------------
  function setupParallax() {
    gsap.to("#hero-img", {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: "#inicio",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to("#satin-bg", {
      yPercent: -6,
      ease: "none",
      scrollTrigger: {
        trigger: "#contenido-principal",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
  }

  // Red de seguridad: si el usuario hace scroll muy rápido (con el sobre ya abierto), ningún texto queda oculto
  function settleVisibleAndAbove() {
    if (isEnvelopeLocked()) return;
    const reach = window.innerHeight * 0.86;
    tracked.forEach(({ target, tween }) => {
      if (!target || !tween) return;
      const rect = target.getBoundingClientRect();
      if (rect.top < 0 && tween.progress() < 1) {
        tween.progress(1);
      } else if (rect.top < reach && tween.paused() && tween.progress() === 0) {
        tween.play();
      }
    });
  }

  // Exponer API pública para app.js (al abrir/repetir el sobre)
  window.XVMotion = {
    playHero() {
      if (heroTl) heroTl.restart(true);
    },
    resetHero() {
      buildHeroTimeline();
    },
    refresh() {
      ScrollTrigger.refresh();
      settleVisibleAndAbove();
    },
  };

  // Inicialización ordenada después de que app.js hidrate el DOM
  setupTextAnimations();
  setupSupportingElements();
  setupCalendarChoreography();
  setupCountdown();
  setupTimeline();
  setupDressDrawing();
  setupParallax();

  ScrollTrigger.addEventListener("scrollEnd", settleVisibleAndAbove);
  ScrollTrigger.addEventListener("refresh", settleVisibleAndAbove);

  // Asegurar refresco al cargar fuentes para que las posiciones de ScrollTrigger sean exactas
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.setTimeout(() => ScrollTrigger.refresh(), 300);
})();
