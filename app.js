/**
 * app.js — Интерактивна логика за „Бродът по пълномощно“ (Деян Динев, 2027)
 */
(function () {
  const cfg = window.BOOK_CONFIG || {};
  const data = window.BOOK_DATA || { sections: [], toc: [], teasers: [] };

  // 1. Bind config values (price, Revolut link, email)
  document.querySelectorAll("[data-price]").forEach((el) => {
    if (cfg.BOOK_PRICE) el.textContent = cfg.BOOK_PRICE;
  });
  const revBtn = document.getElementById("revolutBuyBtn");
  if (revBtn && cfg.REVOLUT_LINK) revBtn.href = cfg.REVOLUT_LINK;
  const mailLink = document.getElementById("authorMailLink");
  if (mailLink && cfg.AUTHOR_EMAIL) {
    mailLink.textContent = cfg.AUTHOR_EMAIL;
    mailLink.href = "mailto:" + cfg.AUTHOR_EMAIL + "?subject=" + encodeURIComponent("Поръчка на „Бродът по пълномощно“");
  }
  const copyBtn = document.getElementById("copyMailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cfg.AUTHOR_EMAIL || "deyan80@gmail.com");
        copyBtn.textContent = "Копирано ✓";
        setTimeout(() => (copyBtn.textContent = "Копирай имейла"), 2200);
      } catch (_e) {
        copyBtn.textContent = cfg.AUTHOR_EMAIL || "deyan80@gmail.com";
      }
    });
  }

  // 2. Navigation scroll + mobile menu
  const nav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const topProgressBar = document.getElementById("topProgressBar");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // 3. Letter-by-letter hero title reveal (grouped by word so words never break mid-word)
  const splitEl = document.querySelector("[data-split-chars]");
  if (splitEl) {
    const raw = (splitEl.textContent || "").trim();
    splitEl.textContent = "";
    let charIdx = 0;
    raw.split(/\s+/).forEach((word, wIdx) => {
      if (wIdx > 0) splitEl.appendChild(document.createTextNode(" "));
      const wSpan = document.createElement("span");
      wSpan.className = "word";
      [...word].forEach((ch) => {
        const cSpan = document.createElement("span");
        cSpan.className = "char";
        cSpan.textContent = ch;
        cSpan.style.animationDelay = (0.035 * charIdx++).toFixed(3) + "s";
        wSpan.appendChild(cSpan);
      });
      splitEl.appendChild(wSpan);
    });
  }
  // Immediately reveal above-the-fold hero elements
  document.querySelectorAll(".hero .reveal-blur, .hero .reveal-mask").forEach((el) => {
    setTimeout(() => el.classList.add("in-view"), 180);
  });

  // 4. Typewriter subtitle
  const tw = document.getElementById("typewriterTarget");
  if (tw) {
    const full = tw.getAttribute("data-text") || "";
    let i = 0;
    const step = () => {
      i += 1;
      tw.textContent = full.slice(0, i);
      if (i < full.length) setTimeout(step, 26);
    };
    setTimeout(step, 420);
  }

  // 5. 3D Tilting Book Mockup
  const wrap = document.getElementById("book3dWrap");
  const book = document.getElementById("book3d");
  const glare = document.getElementById("bookGlare");
  if (wrap && book) {
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const ry = -16 + nx * 28;
      const rx = 5 - ny * 20;
      book.style.transform = `rotateY(${ry.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`;
      if (glare) {
        const gx = 50 + nx * 60;
        const gy = 50 + ny * 60;
        glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,240,210,0.28), transparent 55%)`;
      }
    });
    wrap.addEventListener("mouseleave", () => {
      book.style.transform = "rotateY(-18deg) rotateX(6deg)";
    });
  }

  // 6. Subtle golden river particles canvas
  const canvas = document.getElementById("riverCanvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const pts = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.3) * 0.00028,
      vy: -0.00012 - Math.random() * 0.00022,
      a: 0.18 + Math.random() * 0.5,
    }));
    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        if (p.x > 1.05) p.x = -0.05;
        if (p.x < -0.05) p.x = 1.05;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 189, 123, ${p.a})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // 7. Render Table of Contents
  const tocGrid = document.getElementById("tocGrid");
  if (tocGrid && data.toc) {
    tocGrid.innerHTML = data.toc.map((item) => `
      <button type="button" class="toc-item ${item.free ? "is-free" : "is-locked"}" data-free="${item.free}" data-section="${item.sectionId || ""}">
        <span class="toc-num">${item.num}</span>
        <span class="toc-info">
          <span class="toc-top">
            <span class="toc-title">${item.title}</span>
            <span class="toc-badge ${item.free ? "free" : "locked"}">${item.free ? "Безплатно" : "🔒 В пълната книга"}</span>
          </span>
          <p class="toc-summary">${item.summary}</p>
        </span>
      </button>
    `).join("");

    tocGrid.querySelectorAll(".toc-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.free === "true") {
          const secId = btn.dataset.section || "preface";
          loadSection(secId, false);
          document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
        } else {
          document.getElementById("buy")?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  // 8. Render Teaser Quotes
  const teasersGrid = document.getElementById("teasersGrid");
  if (teasersGrid && data.teasers) {
    teasersGrid.innerHTML = data.teasers.map((t) => `
      <article class="teaser-card reveal-blur">
        <div>
          <div class="teaser-quote-mark">„</div>
          <p class="teaser-text">${t.quote}“</p>
        </div>
        <div class="teaser-foot">
          <span class="teaser-chapter">${t.chapter}</span>
          <a href="#buy" class="teaser-lock">Продължението е в пълната книга →</a>
        </div>
      </article>
    `).join("");
  }

  // 9. Free Reader + Studio Audio Player + Paragraph Sync
  const tabsEl = document.getElementById("sectionTabs");
  const paperEl = document.getElementById("bookPaper");
  const audio = document.getElementById("bookAudio");
  const btnPlay = document.getElementById("btnPlayPause");
  const icPlay = btnPlay?.querySelector(".ic-play");
  const icPause = btnPlay?.querySelector(".ic-pause");
  const btnBack15 = document.getElementById("btnBack15");
  const btnFwd15 = document.getElementById("btnFwd15");
  const seekBar = document.getElementById("seekBar");
  const timeCur = document.getElementById("timeCur");
  const timeDur = document.getElementById("timeDur");
  const btnSpeed = document.getElementById("btnSpeed");
  const btnAutoScroll = document.getElementById("btnAutoScroll");
  const btnFontDown = document.getElementById("btnFontDown");
  const btnFontUp = document.getElementById("btnFontUp");
  const btnBrowserTts = document.getElementById("btnBrowserTts");
  const secTitleEl = document.getElementById("readerSectionTitle");
  const readingPctEl = document.getElementById("readingPct");
  const readingFillEl = document.getElementById("readingMeterFill");

  const speeds = [0.9, 1.0, 1.15, 1.25];
  let speedIdx = 1;
  let autoScroll = true;
  let activeSection = null;
  let activeBlockId = null;
  let fontSize = 1.12;
  let browserSpeaking = false;

  const fmtTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  };

  function setPlayIcon(playing) {
    if (!icPlay || !icPause) return;
    icPlay.hidden = playing;
    icPause.hidden = !playing;
    btnPlay?.setAttribute("aria-label", playing ? "Пауза на аудио прочита" : "Пусни аудио прочита");
  }

  function stopBrowserTts() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    browserSpeaking = false;
    btnBrowserTts?.classList.remove("active");
  }

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = data.sections.map((s) => `
      <button type="button" role="tab" class="tab-btn ${activeSection?.id === s.id ? "active" : ""}" data-sec="${s.id}">
        ${s.tabLabel} <span style="opacity:.72;font-weight:500">· ${fmtTime(s.duration)}</span>
      </button>
    `).join("");
    tabsEl.querySelectorAll(".tab-btn").forEach((b) => {
      b.addEventListener("click", () => loadSection(b.dataset.sec, false));
    });
  }

  function loadSection(secId, autoPlay) {
    const sec = data.sections.find((s) => s.id === secId) || data.sections[0];
    if (!sec || !paperEl || !audio) return;
    stopBrowserTts();
    activeSection = sec;
    activeBlockId = null;
    renderTabs();

    if (secTitleEl) secTitleEl.textContent = sec.title;
    let firstPSeen = false;
    paperEl.innerHTML = sec.blocks.map((b) => {
      const cls = ["book-block", "type-" + b.type];
      if (b.type === "p" && !firstPSeen) { cls.push("first-p"); firstPSeen = true; }
      const tag = b.type === "h2" ? "h2" : b.type === "h3" ? "h3" : "p";
      return `<${tag} class="${cls.join(" ")}" data-id="${b.id}" data-start="${b.start}" data-end="${b.end}" title="Кликни, за да чуеш оттук">${b.html}</${tag}>`;
    }).join("");

    paperEl.querySelectorAll(".book-block").forEach((el) => {
      el.addEventListener("click", () => {
        stopBrowserTts();
        const st = parseFloat(el.dataset.start || "0");
        audio.currentTime = st;
        audio.play().catch(() => {});
        highlightBlock(el.dataset.id, false);
      });
    });

    audio.src = sec.audioFile;
    audio.playbackRate = speeds[speedIdx];
    if (timeCur) timeCur.textContent = "0:00";
    if (timeDur) timeDur.textContent = fmtTime(sec.duration);
    if (seekBar) seekBar.value = "0";
    setPlayIcon(false);

    if (autoPlay) audio.play().catch(() => {});
  }

  function highlightBlock(blockId, shouldScroll) {
    if (!paperEl || blockId === activeBlockId) return;
    paperEl.querySelectorAll(".book-block.is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    activeBlockId = blockId;
    if (!blockId) return;
    const target = paperEl.querySelector(`[data-id="${blockId}"]`);
    if (target) {
      target.classList.add("is-speaking");
      if (shouldScroll && autoScroll) {
        const dockH = (document.getElementById("playerDock")?.offsetHeight || 140) + 90;
        const rect = target.getBoundingClientRect();
        if (rect.top < dockH || rect.bottom > window.innerHeight - 60) {
          window.scrollTo({ top: window.scrollY + rect.top - dockH - 20, behavior: "smooth" });
        }
      }
    }
  }

  if (audio) {
    audio.addEventListener("play", () => { stopBrowserTts(); setPlayIcon(true); });
    audio.addEventListener("pause", () => setPlayIcon(false));
    audio.addEventListener("loadedmetadata", () => {
      if (timeDur && Number.isFinite(audio.duration)) timeDur.textContent = fmtTime(audio.duration);
    });
    audio.addEventListener("timeupdate", () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (activeSection?.duration || 1);
      const t = audio.currentTime;
      if (timeCur) timeCur.textContent = fmtTime(t);
      if (seekBar) seekBar.value = String((t / dur) * 100);
      if (activeSection) {
        const blk = activeSection.blocks.find((b) => t >= b.start && t <= b.end + 0.55);
        if (blk) highlightBlock(blk.id, true);
      }
    });
    audio.addEventListener("ended", () => {
      setPlayIcon(false);
      // Auto-advance to next free section
      const idx = data.sections.findIndex((s) => s.id === activeSection?.id);
      if (idx >= 0 && idx + 1 < data.sections.length) {
        loadSection(data.sections[idx + 1].id, true);
      }
    });
  }

  btnPlay?.addEventListener("click", () => {
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });
  btnBack15?.addEventListener("click", () => {
    if (audio) audio.currentTime = Math.max(0, audio.currentTime - 15);
  });
  btnFwd15?.addEventListener("click", () => {
    if (audio) audio.currentTime = Math.min(audio.duration || activeSection?.duration || 0, audio.currentTime + 15);
  });
  seekBar?.addEventListener("input", () => {
    if (!audio) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (activeSection?.duration || 0);
    audio.currentTime = (parseFloat(seekBar.value) / 100) * dur;
  });
  btnSpeed?.addEventListener("click", () => {
    speedIdx = (speedIdx + 1) % speeds.length;
    const r = speeds[speedIdx];
    if (audio) audio.playbackRate = r;
    btnSpeed.textContent = r.toFixed(r % 1 === 0 ? 1 : 2).replace(/0$/, "") + "×";
  });
  btnAutoScroll?.addEventListener("click", () => {
    autoScroll = !autoScroll;
    btnAutoScroll.classList.toggle("active", autoScroll);
  });
  btnFontDown?.addEventListener("click", () => {
    fontSize = Math.max(0.95, +(fontSize - 0.08).toFixed(2));
    document.documentElement.style.setProperty("--reader-size", fontSize + "rem");
  });
  btnFontUp?.addEventListener("click", () => {
    fontSize = Math.min(1.45, +(fontSize + 0.08).toFixed(2));
    document.documentElement.style.setProperty("--reader-size", fontSize + "rem");
  });

  // Optional Web Speech API fallback
  btnBrowserTts?.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return;
    if (browserSpeaking) {
      stopBrowserTts();
      return;
    }
    audio?.pause();
    if (!activeSection) return;
    const plainText = activeSection.blocks.map((b) => {
      const tmp = document.createElement("div");
      tmp.innerHTML = b.html;
      return tmp.textContent || "";
    }).join(". ");
    const u = new SpeechSynthesisUtterance(plainText);
    u.lang = "bg-BG";
    u.rate = speeds[speedIdx];
    u.onend = () => stopBrowserTts();
    browserSpeaking = true;
    btnBrowserTts.classList.add("active");
    window.speechSynthesis.speak(u);
  });

  if (data.sections.length > 0) loadSection(data.sections[0].id, false);

  // 10. Scroll progress + reader meter + scroll-reveal IntersectionObserver
  const updateScroll = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (topProgressBar) topProgressBar.style.width = ((scrollTop / maxScroll) * 100).toFixed(1) + "%";
    if (nav) nav.classList.toggle("scrolled", scrollTop > 30);

    if (paperEl && readingPctEl && readingFillEl) {
      const r = paperEl.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight * 0.55);
      const passed = Math.min(total, Math.max(0, -r.top + window.innerHeight * 0.35));
      const pct = Math.round((passed / total) * 100);
      readingPctEl.textContent = pct + "%";
      readingFillEl.style.width = pct + "%";
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal-blur, .reveal-mask").forEach((el) => io.observe(el));
})();
