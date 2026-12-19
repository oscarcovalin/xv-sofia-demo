(() => {
  "use strict";

  const cfg = window.INVITACION_CONFIG;
  if (!cfg) return;

  const root = document.documentElement;
  root.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const $ = (id) => document.getElementById(id);

  // Íconos SVG de trazo fino para el itinerario (creados para XV años)
  const TIMELINE_ICONS = {
    iglesia:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M10 5h4"/><path d="M6 21V11l6-4 6 4v10H6Z"/><path d="M10 21v-4a2 2 0 1 1 4 0v4"/></svg>',
    recepcion:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4"/><path d="M7 4h10l-1 8a4 4 0 0 1-8 0L7 4Z"/></svg>',
    coctel:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14l-7 8-7-8Z"/><path d="M12 13v7M8 20h8M15 5l2-2"/></svg>',
    cena:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 4v6a2 2 0 0 0 4 0V4M8 4v16"/><path d="M17 4v16M17 4c2 0 2.5 3.5 2.5 6H17"/></svg>',
    vals:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M4 17h16l-1.5-8L14 13l-2-6-2 6-4.5-4L4 17Z"/><path d="M5 20h14"/></svg>',
    baile:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    fin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c-1.5 2.5-1.5 5 0 7.5 1.5-2.5 1.5-5 0-7.5Z"/><path d="M12 10.5c-4 1-7 4.2-7 8.5h14c0-4.3-3-7.5-7-8.5Z"/></svg>',
  };

  // Parámetros URL para pases personalizados (?invitado=Nombre&pases=6&mesa=Mesa+04)
  const params = new URLSearchParams(window.location.search);
  const guestName = (params.get("invitado") || cfg.rsvp.invitadoPorDefecto)
    .trim()
    .slice(0, 72);
  const rawPasses = parseInt(params.get("pases") || "", 10);
  const guestPasses = Number.isFinite(rawPasses)
    ? Math.min(20, Math.max(1, rawPasses))
    : cfg.rsvp.pasesPorDefecto;
  const guestTable = (params.get("mesa") || cfg.rsvp.mesaPorDefecto)
    .trim()
    .slice(0, 24);

  const storageKey = `xv_rsvp_demo_${guestName.toLowerCase().replace(/\s+/g, "_")}`;

  // Toast de retroalimentación accesible
  let toastTimer = null;
  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-shown");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2800);
  }

  // Utilidad segura para copiar texto al portapapeles
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("clipboard api unavailable");
      }
      showToast(successMsg);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("No se pudo copiar automáticamente.");
      }
      document.body.removeChild(area);
    }
  }

  // 1. HIDRATACIÓN DE DATOS DESDE config.js
  function hydrateContent() {
    document.title = `${cfg.evento.nombre} · Mis XV años`;
    $("env-tipo").textContent = cfg.evento.tipo;
    $("env-nombre").textContent = cfg.evento.nombre;
    $("env-fecha").textContent = cfg.evento.etiquetaFechaCorta;
    $("env-invitado").textContent = `Para: ${guestName}`;

    const heroImg = $("hero-img");
    heroImg.src = cfg.fotos.hero.src;
    heroImg.alt = cfg.fotos.hero.alt;
    heroImg.style.objectPosition = cfg.fotos.hero.objectPosition;

    $("hero-frase").textContent = cfg.evento.fraseHero;
    $("hero-tipo").textContent = cfg.evento.tipo;
    $("hero-nombre").textContent = cfg.evento.nombre;
    $("hero-fecha").textContent = cfg.evento.etiquetaFechaCorta;

    $("bienvenida-etiqueta").textContent = cfg.bienvenida.etiqueta;
    $("bienvenida-titulo").textContent = cfg.bienvenida.titulo;
    $("bienvenida-parrafo").textContent = cfg.bienvenida.parrafo;
    $("bienvenida-firma").textContent = cfg.bienvenida.firma;

    // Interludios
    const i1 = $("foto-interludio-1");
    i1.src = cfg.fotos.interludioCaballoCola.src;
    i1.alt = cfg.fotos.interludioCaballoCola.alt;
    i1.style.objectPosition = cfg.fotos.interludioCaballoCola.objectPosition;
    $("caption-interludio-1").textContent = cfg.fotos.interludioCaballoCola.caption;

    const i2 = $("foto-interludio-2");
    i2.src = cfg.fotos.interludioHumoAmbar.src;
    i2.alt = cfg.fotos.interludioHumoAmbar.alt;
    i2.style.objectPosition = cfg.fotos.interludioHumoAmbar.objectPosition;

    const i3 = $("foto-interludio-3");
    i3.src = cfg.fotos.interludioCaballoLago.src;
    i3.alt = cfg.fotos.interludioCaballoLago.alt;
    i3.style.objectPosition = cfg.fotos.interludioCaballoLago.objectPosition;

    const i4 = $("foto-interludio-4");
    i4.src = cfg.fotos.interludioHumoDorado.src;
    i4.alt = cfg.fotos.interludioHumoDorado.alt;
    i4.style.objectPosition = cfg.fotos.interludioHumoDorado.objectPosition;
    $("caption-interludio-4").textContent = cfg.fotos.interludioHumoDorado.caption;

    const i5 = $("foto-interludio-5");
    i5.src = cfg.fotos.interludioCaballoCerca.src;
    i5.alt = cfg.fotos.interludioCaballoCerca.alt;
    i5.style.objectPosition = cfg.fotos.interludioCaballoCerca.objectPosition;

    // Familia
    $("familia-etiqueta").textContent = cfg.familia.etiqueta;
    $("familia-titulo").textContent = cfg.familia.titulo;
    const renderNames = (hostId, list) => {
      const host = $(hostId);
      host.replaceChildren();
      list.forEach((fullName) => {
        const p = document.createElement("p");
        p.className = "family__name";
        p.textContent = fullName;
        host.appendChild(p);
      });
    };
    renderNames("lista-padres", cfg.familia.padres);
    renderNames("lista-padrinos", cfg.familia.padrinos);

    // Calendario y fecha
    $("calendario-etiqueta").textContent = cfg.calendario.etiqueta;
    $("calendario-titulo").textContent = cfg.calendario.titulo;
    const evDate = new Date(cfg.evento.fechaISO);
    const dowLong = new Intl.DateTimeFormat("es-MX", { weekday: "long" }).format(evDate);
    const monLong = new Intl.DateTimeFormat("es-MX", { month: "long" }).format(evDate);
    $("fecha-dow").textContent = dowLong.toUpperCase();
    $("fecha-num").textContent = String(evDate.getDate());
    $("fecha-mes").textContent = monLong.toUpperCase();
    $("fecha-anio").textContent = String(evDate.getFullYear());
    $("calendario-desc").textContent = cfg.calendario.descripcion;

    // Ubicaciones
    const venuesStack = $("venues-stack");
    venuesStack.replaceChildren();
    cfg.ubicaciones.forEach((venue) => {
      const card = document.createElement("article");
      card.className = "venue-card reveal";

      const arch = document.createElement("div");
      arch.className = "venue-card__arch";
      const img = document.createElement("img");
      img.className = "venue-card__img";
      img.src = venue.imagen;
      img.alt = venue.alt;
      img.width = 800;
      img.height = 1000;
      img.loading = "lazy";
      img.style.objectPosition = venue.objectPosition || "50% 30%";
      arch.appendChild(img);

      const kind = document.createElement("p");
      kind.className = "venue-card__kind";
      kind.textContent = venue.tipo;

      const name = document.createElement("h3");
      name.className = "venue-card__name";
      name.textContent = venue.nombre;

      const time = document.createElement("p");
      time.className = "venue-card__time";
      time.textContent = venue.hora;

      const addr = document.createElement("p");
      addr.className = "venue-card__address";
      addr.textContent = venue.direccion;

      const link = document.createElement("a");
      link.className = "btn-pill btn-pill--cream";
      link.href = venue.mapsUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Cómo llegar";

      card.append(arch, kind, name, time, addr, link);
      venuesStack.appendChild(card);
    });

    // Itinerario
    const timeline = $("timeline-list");
    timeline.replaceChildren();
    cfg.itinerario.forEach((item) => {
      const li = document.createElement("li");
      li.className = "timeline__item reveal";

      const node = document.createElement("div");
      node.className = "timeline__node";
      node.innerHTML = TIMELINE_ICONS[item.icono] || TIMELINE_ICONS.vals;

      const copy = document.createElement("div");
      const time = document.createElement("span");
      time.className = "timeline__time";
      time.textContent = item.hora;
      const title = document.createElement("h3");
      title.className = "timeline__title";
      title.textContent = item.titulo;
      copy.append(time, title);

      li.append(node, copy);
      timeline.appendChild(li);
    });

    // Vestimenta
    $("vest-etiqueta").textContent = cfg.vestimenta.etiqueta;
    $("vest-titulo").textContent = cfg.vestimenta.titulo;
    $("vest-estilo").textContent = cfg.vestimenta.estilo;
    $("vest-principal").textContent = cfg.vestimenta.notaPrincipal;
    $("vest-secundaria").textContent = cfg.vestimenta.notaSecundaria;

    const swatches = $("vest-tonos");
    swatches.replaceChildren();
    cfg.vestimenta.tonosSugeridos.forEach((tone) => {
      const item = document.createElement("div");
      item.className = "swatch";
      const dot = document.createElement("span");
      dot.className = "swatch__dot";
      dot.style.backgroundColor = tone.color;
      dot.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "swatch__name";
      label.textContent = tone.nombre;
      item.append(dot, label);
      swatches.appendChild(item);
    });

    // Regalos
    $("regalos-etiqueta").textContent = cfg.regalos.etiqueta;
    $("regalos-titulo").textContent = cfg.regalos.titulo;
    $("regalos-subtitulo").textContent = cfg.regalos.subtitulo;
    $("regalo-mesa-meta").textContent = `${cfg.regalos.mesa.tienda} · Evento ${cfg.regalos.mesa.numeroEvento}`;
    $("regalo-mesa-link").href = cfg.regalos.mesa.url;
    $("regalo-sobres").textContent = cfg.regalos.lluviaSobres;
    $("bank-banco").textContent = cfg.regalos.transferencia.banco;
    $("bank-titular").textContent = cfg.regalos.transferencia.titular;
    $("bank-label").textContent = cfg.regalos.transferencia.clabeLabel;
    $("bank-numero").textContent = cfg.regalos.transferencia.numero;

    // Hashtag
    $("social-tag").textContent = cfg.evento.hashtag;
    $("social-link").href = cfg.evento.instagramUrl;

    // Información importante
    $("info-etiqueta").textContent = cfg.infoImportante.etiqueta;
    $("info-titulo").textContent = cfg.infoImportante.titulo;
    const infoList = $("info-list");
    infoList.replaceChildren();
    cfg.infoImportante.puntos.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      infoList.appendChild(li);
    });

    // Cierre y footer
    $("ending-nombre").textContent = cfg.evento.nombre;
    const eventDate = new Date(cfg.evento.fechaISO);
    const dd = String(eventDate.getDate()).padStart(2, "0");
    const mm = String(eventDate.getMonth() + 1).padStart(2, "0");
    const yyyy = eventDate.getFullYear();
    $("ending-fecha").textContent = `${dd} · ${mm} · ${yyyy}`;
    $("footer-brand").textContent = cfg.evento.pieEstudio;

    // RSVP datos iniciales
    $("rsvp-guest").textContent = guestName;
    $("rsvp-pass-pill").textContent =
      guestPasses === 1
        ? "Pase personal · 1 persona"
        : `Pase para ${guestPasses} personas`;
    $("rsvp-deadline").textContent = `Favor de confirmar antes del ${cfg.rsvp.fechaLimite} (demo).`;

    const select = $("rsvp-count");
    select.replaceChildren();
    for (let i = 1; i <= guestPasses; i += 1) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = i === 1 ? "1 persona" : `${i} personas`;
      if (i === guestPasses) opt.selected = true;
      select.appendChild(opt);
    }
  }

  // 2. CALENDARIO DINÁMICO + GOOGLE CALENDAR + .ICS
  function buildCalendar() {
    const start = new Date(cfg.evento.fechaISO);
    const end = new Date(cfg.evento.fechaFinISO);
    const year = start.getFullYear();
    const month = start.getMonth();
    const targetDay = start.getDate();

    const monthLabel = new Intl.DateTimeFormat("es-MX", { month: "long" }).format(start);
    $("cal-mes").textContent = monthLabel;
    $("cal-anio").textContent = String(year);

    const grid = $("cal-grid");
    grid.replaceChildren();
    const dows = ["L", "M", "M", "J", "V", "S", "D"];
    dows.forEach((d) => {
      const cell = document.createElement("span");
      cell.className = "calendar-grid__dow";
      cell.textContent = d;
      cell.setAttribute("aria-hidden", "true");
      grid.appendChild(cell);
    });

    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i += 1) {
      const empty = document.createElement("span");
      empty.className = "calendar-grid__day calendar-grid__day--empty";
      empty.setAttribute("aria-hidden", "true");
      grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const cell = document.createElement("span");
      cell.className = "calendar-grid__day";
      cell.textContent = String(d);
      if (d === targetDay) {
        cell.classList.add("calendar-grid__day--active");
        cell.setAttribute(
          "aria-label",
          `${d} de ${monthLabel} de ${year}, día de la celebración`
        );
      }
      grid.appendChild(cell);
    }

    const toUTCStamp = (dateObj) =>
      dateObj.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

    const gcalUrl = new URL("https://calendar.google.com/calendar/render");
    gcalUrl.searchParams.set("action", "TEMPLATE");
    gcalUrl.searchParams.set("text", cfg.calendario.tituloCalendario);
    gcalUrl.searchParams.set("dates", `${toUTCStamp(start)}/${toUTCStamp(end)}`);
    gcalUrl.searchParams.set("details", cfg.calendario.detallesCalendario);
    gcalUrl.searchParams.set("location", cfg.calendario.ubicacionCalendario);
    $("btn-gcal").href = gcalUrl.toString();

    $("btn-ics").addEventListener("click", () => {
      const icsLines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Demo XV Invitacion//ES",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:xv-${year}${month + 1}${targetDay}@invitacion.demo`,
        `DTSTAMP:${toUTCStamp(new Date())}`,
        `DTSTART:${toUTCStamp(start)}`,
        `DTEND:${toUTCStamp(end)}`,
        `SUMMARY:${cfg.calendario.tituloCalendario}`,
        `DESCRIPTION:${cfg.calendario.detallesCalendario}`,
        `LOCATION:${cfg.calendario.ubicacionCalendario}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");

      const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `xv-${cfg.evento.nombre.toLowerCase()}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Evento descargado para tu calendario.");
    });
  }

  // 3. CUENTA REGRESIVA EN VIVO
  function initCountdown() {
    const target = new Date(cfg.evento.fechaISO).getTime();
    const dEl = $("cd-dias");
    const hEl = $("cd-horas");
    const mEl = $("cd-min");
    const sEl = $("cd-seg");
    const grid = $("countdown-grid");
    const done = $("countdown-done");

    const pad = (n) => String(n).padStart(2, "0");
    let countUpActive = false;

    function computeRemaining() {
      const diff = target - Date.now();
      if (diff <= 0) return null;
      const totalSec = Math.floor(diff / 1000);
      return {
        days: Math.floor(totalSec / 86400),
        hours: Math.floor((totalSec % 86400) / 3600),
        minutes: Math.floor((totalSec % 3600) / 60),
        seconds: totalSec % 60,
      };
    }

    function pulseValue(el, nextText) {
      if (el.textContent === nextText) return;
      el.textContent = nextText;
      if (!prefersReducedMotion) {
        el.classList.remove("is-ticking");
        void el.offsetWidth;
        el.classList.add("is-ticking");
      }
    }

    function update(animateTick) {
      const rem = computeRemaining();
      if (!rem) {
        grid.hidden = true;
        done.hidden = false;
        return false;
      }
      if (countUpActive) return true;

      const pairs = [
        [dEl, pad(rem.days)],
        [hEl, pad(rem.hours)],
        [mEl, pad(rem.minutes)],
        [sEl, pad(rem.seconds)],
      ];
      pairs.forEach(([el, txt]) => {
        if (animateTick) {
          pulseValue(el, txt);
        } else {
          el.textContent = txt;
        }
      });
      return true;
    }

    // API usada por motion.js para animar conteo 00 -> valor real al entrar
    window.XVCountdown = {
      computeRemaining,
      pad,
      setCountUpActive(active) {
        countUpActive = active;
      },
      setValues(days, hours, minutes, seconds) {
        dEl.textContent = pad(days);
        hEl.textContent = pad(hours);
        mEl.textContent = pad(minutes);
        sEl.textContent = pad(seconds);
      },
    };

    if (update(false)) {
      const timer = window.setInterval(() => {
        if (!update(true)) window.clearInterval(timer);
      }, 1000);
    }
  }

  // 4. AUDIO CON FADE SUAVE
  const audio = $("bg-audio");
  const musicBtn = $("music-toggle");
  let fadeRaf = null;

  function setMusicState(isPlaying) {
    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
    musicBtn.setAttribute(
      "aria-label",
      isPlaying ? "Pausar música" : "Reproducir música"
    );
  }

  function fadeVolumeTo(targetVol, durationMs, onDone) {
    window.cancelAnimationFrame(fadeRaf);
    const startVol = audio.volume;
    const startTime = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / durationMs);
      audio.volume = startVol + (targetVol - startVol) * p;
      if (p < 1) {
        fadeRaf = window.requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    };
    fadeRaf = window.requestAnimationFrame(step);
  }

  async function startMusic() {
    if (!audio) return;
    audio.volume = 0.02;
    try {
      await audio.play();
      setMusicState(true);
      fadeVolumeTo(cfg.audio.volumenInicial ?? 0.42, 1100);
    } catch {
      setMusicState(false);
    }
  }

  function pauseMusic() {
    if (!audio) return;
    fadeVolumeTo(0, 260, () => {
      audio.pause();
      setMusicState(false);
    });
  }

  musicBtn.addEventListener("click", () => {
    if (audio.paused) {
      startMusic().then(() => {
        if (audio.paused) {
          showToast("Toca de nuevo para activar el audio en este navegador.");
        }
      });
    } else {
      pauseMusic();
    }
  });

  // 5. SOBRE INTERACTIVO
  const envelope = $("envelope");
  const openBtn = $("open-envelope-btn");
  const replayBtn = $("replay-envelope-btn");
  let isOpeningEnvelope = false;

  function openEnvelope() {
    if (isOpeningEnvelope) return;
    isOpeningEnvelope = true;
    startMusic();

    if (prefersReducedMotion) {
      envelope.classList.add("is-open");
      document.body.classList.remove("envelope-locked");
      window.setTimeout(() => envelope.classList.add("is-hidden"), 280);
      isOpeningEnvelope = false;
      return;
    }

    envelope.classList.add("is-opening");
    window.setTimeout(() => {
      envelope.classList.add("is-open");
      document.body.classList.remove("envelope-locked");
    }, 340);
    window.setTimeout(() => {
      if (window.XVMotion) window.XVMotion.playHero();
    }, 620);
    window.setTimeout(() => {
      envelope.classList.add("is-hidden");
      isOpeningEnvelope = false;
      if (window.XVMotion) window.XVMotion.refresh();
    }, 1100);
  }

  function replayEnvelope() {
    window.clearTimeout(toastTimer);
    const toast = $("toast");
    if (toast) toast.classList.remove("is-shown");
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    envelope.classList.remove("is-hidden");
    document.body.classList.add("envelope-locked");
    window.requestAnimationFrame(() => {
      envelope.classList.remove("is-open", "is-opening");
      if (window.XVMotion) window.XVMotion.resetHero();
      openBtn.focus({ preventScroll: true });
    });
  }

  openBtn.addEventListener("click", openEnvelope);
  replayBtn.addEventListener("click", replayEnvelope);

  // 6. ACORDEÓN DE TRANSFERENCIA Y COPIADO
  const bankToggle = $("bank-toggle-btn");
  const bankPanel = $("bank-panel");
  bankToggle.addEventListener("click", () => {
    const open = bankPanel.classList.toggle("is-open");
    bankToggle.setAttribute("aria-expanded", String(open));
    bankToggle.textContent = open ? "Ocultar datos bancarios" : "Ver datos bancarios";
  });

  $("copy-bank-btn").addEventListener("click", () => {
    copyText(cfg.regalos.transferencia.numero, "CLABE de demostración copiada.");
  });

  $("copy-tag-btn").addEventListener("click", () => {
    copyText(cfg.evento.hashtag, `Hashtag ${cfg.evento.hashtag} copiado.`);
  });

  // 7. ÁLBUM Y LIGHTBOX
  const photos = cfg.fotos.album || [];
  let albumIdx = 0;
  let lastTriggerEl = null;

  const albumImg = $("album-current-img");
  const albumCaption = $("album-caption");
  const albumCounter = $("album-counter");
  const albumFill = $("album-progress-fill");

  const lightbox = $("lightbox");
  const lbImg = $("lightbox-img");
  const lbCaption = $("lightbox-caption");
  const lbCounter = $("lb-counter");
  const lbClose = $("lb-close");

  function fmtIndex(i) {
    return `${String(i + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }

  function renderAlbum(i) {
    if (!photos.length) return;
    albumIdx = (i + photos.length) % photos.length;
    const item = photos[albumIdx];
    albumImg.src = item.src;
    albumImg.alt = item.alt;
    albumImg.style.objectPosition = item.objectPosition || "50% 30%";
    albumCaption.textContent = item.leyenda || "";
    albumCounter.textContent = fmtIndex(albumIdx);
    const ratio = (albumIdx + 1) / photos.length;
    albumFill.style.transform = `scaleX(${ratio})`;

    if (!lightbox.hidden) {
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbCaption.textContent = item.leyenda || "";
      lbCounter.textContent = fmtIndex(albumIdx);
    }
  }

  $("album-prev").addEventListener("click", () => renderAlbum(albumIdx - 1));
  $("album-next").addEventListener("click", () => renderAlbum(albumIdx + 1));

  // Gestos swipe en el álbum
  let touchStartX = null;
  const albumStage = $("album-stage");
  albumStage.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? null;
    },
    { passive: true }
  );
  albumStage.addEventListener(
    "touchend",
    (e) => {
      if (touchStartX === null) return;
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      if (Math.abs(dx) > 42) {
        renderAlbum(dx < 0 ? albumIdx + 1 : albumIdx - 1);
      }
      touchStartX = null;
    },
    { passive: true }
  );

  function openLightbox(triggerEl) {
    lastTriggerEl = triggerEl;
    const item = photos[albumIdx];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent = item.leyenda || "";
    lbCounter.textContent = fmtIndex(albumIdx);
    lightbox.hidden = false;
    window.requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      lbClose.focus();
    });
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lastTriggerEl) lastTriggerEl.focus();
    }, 240);
  }

  $("album-open-lightbox").addEventListener("click", (e) => openLightbox(e.currentTarget));
  lbClose.addEventListener("click", closeLightbox);
  $("lb-prev").addEventListener("click", () => renderAlbum(albumIdx - 1));
  $("lb-next").addEventListener("click", () => renderAlbum(albumIdx + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderAlbum(albumIdx - 1);
    if (e.key === "ArrowRight") renderAlbum(albumIdx + 1);
  });

  renderAlbum(0);

  // 8. BUENOS DESEOS -> WHATSAPP
  const wishesForm = $("wishes-form");
  const wishName = $("wish-name");
  const wishMsg = $("wish-msg");
  const wishNameErr = $("wish-name-err");
  const wishMsgErr = $("wish-msg-err");

  wishesForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameVal = wishName.value.trim();
    const msgVal = wishMsg.value.trim();
    let valid = true;

    if (!nameVal) {
      wishNameErr.textContent = "Escribe tu nombre para dedicar el mensaje.";
      valid = false;
    } else {
      wishNameErr.textContent = "";
    }

    if (msgVal.length < 4) {
      wishMsgErr.textContent = "Escribe un breve deseo o felicitación.";
      valid = false;
    } else {
      wishMsgErr.textContent = "";
    }

    if (!valid) return;

    const text = `Hola ${cfg.evento.nombre}, te comparto un buen deseo para tus XV años:\n\n"${msgVal}"\n\nCon cariño, ${nameVal}`;
    const waUrl = `https://wa.me/${cfg.whatsapp.numero}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    showToast(
      cfg.whatsapp.esDemo
        ? "Mensaje listo en WhatsApp (número en modo demo)."
        : "Abriendo WhatsApp con tu mensaje."
    );
    wishesForm.reset();
  });

  // 9. RSVP PERSONALIZADO + PASE CON QR REAL
  const rsvpForm = $("rsvp-form");
  const countWrap = $("rsvp-count-wrap");
  const countSelect = $("rsvp-count");
  const submitBtn = $("rsvp-submit-btn");
  const passResult = $("pass-result");
  const passStatus = $("pass-status");
  const passDetail = $("pass-detail");
  const qrBox = $("qr-box");
  const qrHost = $("qr-svg-host");
  const qrCodeLabel = $("qr-code-label");
  const passWaBtn = $("pass-wa-btn");
  const passResetBtn = $("pass-reset-btn");

  function syncRsvpUI() {
    const choice = rsvpForm.querySelector('input[name="asistencia"]:checked')?.value || "si";
    const attending = choice === "si";
    countWrap.hidden = !attending;
    submitBtn.textContent = attending
      ? "Confirmar asistencia"
      : "Confirmar que no asistiré";
  }

  rsvpForm.addEventListener("change", (e) => {
    if (e.target.name === "asistencia") syncRsvpUI();
  });

  function generatePassCode(name) {
    let hash = 0;
    const seed = `${name}|${cfg.evento.fechaISO}|${guestTable}`;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    const suffix = hash.toString(36).toUpperCase().padStart(4, "0").slice(-4);
    const prefix = cfg.evento.nombre.slice(0, 3).toUpperCase();
    return `XV-${prefix}-${suffix}`;
  }

  function renderQR(payload, code) {
    qrHost.replaceChildren();
    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(payload);
        qr.make();
        qrHost.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
        qrCodeLabel.textContent = `${code} · ${guestTable}`;
        return;
      } catch {
        // continúa al fallback textual
      }
    }
    const fallback = document.createElement("p");
    fallback.style.margin = "8px";
    fallback.style.fontSize = "0.82rem";
    fallback.style.color = "#380d17";
    fallback.textContent = `Pase digital registrado: ${code}`;
    qrHost.appendChild(fallback);
    qrCodeLabel.textContent = `${code} · ${guestTable}`;
  }

  function showPass(record) {
    rsvpForm.hidden = true;
    passResult.hidden = false;

    const code = generatePassCode(guestName);
    const attending = record.asistencia === "si";
    const seats = Number(record.personas) || 0;

    if (attending) {
      passStatus.textContent = "¡Gracias por confirmar!";
      passDetail.textContent = `Reservamos ${seats} ${seats === 1 ? "lugar" : "lugares"} para ${guestName} (${guestTable}). Presenta este código QR en la recepción.`;
      qrBox.hidden = false;
      const qrPayload = `XV:${cfg.evento.nombre}|INV:${guestName}|PAX:${seats}|MESA:${guestTable}|COD:${code}`;
      renderQR(qrPayload, code);
    } else {
      passStatus.textContent = "Agradecemos tu aviso";
      passDetail.textContent = `Lamentamos que no puedas acompañarnos, ${guestName}. Gracias por hacérnoslo saber.`;
      qrBox.hidden = true;
    }

    const waText = attending
      ? `Hola, confirmo asistencia a los XV años de ${cfg.evento.nombre}.\nInvitado: ${guestName}\nAsistentes: ${seats}\nPase: ${code}`
      : `Hola, lamentablemente no podremos asistir a los XV años de ${cfg.evento.nombre}.\nInvitado: ${guestName}`;
    passWaBtn.href = `https://wa.me/${cfg.whatsapp.numero}?text=${encodeURIComponent(waText)}`;
  }

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const asistencia =
      rsvpForm.querySelector('input[name="asistencia"]:checked')?.value || "si";
    const personas = asistencia === "si" ? Number(countSelect.value) : 0;
    const record = { asistencia, personas, ts: Date.now() };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(record));
    } catch {
      // ignora restricciones de almacenamiento privado
    }
    showPass(record);
    showToast(
      asistencia === "si"
        ? "Pase digital generado (demo)."
        : "Confirmación registrada (demo)."
    );
  });

  passResetBtn.addEventListener("click", () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // no-op
    }
    passResult.hidden = true;
    rsvpForm.hidden = false;
    syncRsvpUI();
  });

  // Restaurar confirmación previa si existe
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && (parsed.asistencia === "si" || parsed.asistencia === "no")) {
        showPass(parsed);
      }
    }
  } catch {
    // no-op
  }

  // 10. ANIMACIONES DE SCROLL (fallback solo si motion.js / GSAP no están activos)
  function initRevealsAndParallax() {
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
      // motion.js controla las animaciones por carácter, palabra, calendario e itinerario
      return;
    }
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // Inicializar todo
  hydrateContent();
  buildCalendar();
  initCountdown();
  syncRsvpUI();
  initRevealsAndParallax();
})();
