/**
 * bggpt-brodat.js
 * Изолиран, нежен BgGPT книжен гид за „Бродът по пълномощно“ (Деян Динев, 2027).
 * Свързва се директно към активния Vercel маршрут https://bggpt-api.vercel.app/api/more
 * без да променя или засяга файловете на другите проекти на Deyan80.
 */
(function () {
  const API_URL = "https://bggpt-api.vercel.app/api/more";
  const cfg = window.BOOK_CONFIG || {};

  const QUICK_PROMPTS = [
    "За какво е книгата?",
    "Кои глави са безплатни?",
    "Как да купя пълната книга?",
    "Кой е авторът Деян Динев?"
  ];

  const LOCAL_KB = [
    {
      keys: ["коя страница", "къде съм", "този сайт", "тази страница", "какво е това"],
      reply:
        "Намираш се на официалната интерактивна страница на книгата „Бродът по пълномощно: Автономните агенти, хуманоидните роботи и моралният праг на 2027“ от Деян Динев (deyan80.github.io/brodat-po-palnomoshtno). Тук можеш да прочетеш и чуеш безплатно Предговора и Глава 1 и да поръчаш пълното издание."
    },
    {
      keys: ["за какво", "тема", "теми", "сюжет", "резюме", "смисъл"],
      reply:
        "„Бродът по пълномощно“ е философско-публицистична книга (188 стр., 2027) за прехода от чатбота-оракул към автономния дигитален агент и хуманоидния робот. Разглежда какво се случва с човешката съвест, грижата, скръбта, труда, публичния площад и отговорността, когато започнем да делегираме собствения си живот по пълномощно."
    },
    {
      keys: ["безплатн", "глави", "съдържание", "аудио", "слушам", "чета"],
      reply:
        "На тази страница са напълно безплатни Предговорът („Защо 2027 вече не е въпрос на интелигентност“) и цялата Глава 1 („Бродът по пълномощно“) — както за четене, така и със студиен български аудио прочит. Пълната книга съдържа 12 глави, Епилог („Студената вода около глезените“) и две практически приложения."
    },
    {
      keys: ["купя", "цена", "револют", "revolut", "плащане", "поръч", "pdf", "пълната"],
      reply:
        "Пълната книга (188 стр. PDF) струва " + (cfg.BOOK_PRICE || "9,90 €") + ". Натисни бутона „Купи пълната книга през Revolut“ (" + (cfg.REVOLUT_LINK || "https://revolut.me/deyan_dinev") + "), плати сумата и изпрати кратко писмо с референцията от плащането на " + (cfg.AUTHOR_EMAIL || "deyan80@gmail.com") + ", за да получиш пълния PDF директно на имейла си."
    },
    {
      keys: ["автор", "деян", "динев", "кой е", "хасково", "димитровград"],
      reply:
        "Авторът е Деян Динев — български журналист с над 20 години опит в Haskovo.info, бакалавър по философия и магистър по местно самоуправление. Живее в Димитровград и създава независими дигитални и AI проекти в GitHub (deyan80.github.io)."
    }
  ];

  function currentZone() {
    const sections = document.querySelectorAll("section[data-zone]");
    let found = "Начало · Корица";
    const mid = window.scrollY + window.innerHeight * 0.35;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      if (mid >= top) found = sec.getAttribute("data-zone") || found;
    });
    return found;
  }

  function buildContextMessages(zone) {
    const price = cfg.BOOK_PRICE || "9,90 €";
    const rev = cfg.REVOLUT_LINK || "https://revolut.me/deyan_dinev";
    const mail = cfg.AUTHOR_EMAIL || "deyan80@gmail.com";
    const systemText = [
      "Ти си учтив, интелигентен книжен гид BgGPT на официалната уеб страница на книгата „Бродът по пълномощно: Автономните агенти, хуманоидните роботи и моралният праг на 2027“ от Деян Динев (deyan80.github.io/brodat-po-palnomoshtno).",
      "ВАЖНО: Това е философско-публицистична (нехудожествена) книга от 188 страници, първо разширено издание 2027 г. — НЕ я наричай роман и не измисляй художествени герои.",
      "Читателят в момента разглежда секцията: " + zone + ".",
      "Структура на книгата: Предговор (безплатен тук), Глава 1: Бродът по пълномощно (безплатна тук с аудио прочит), Глава 2: Икономиката на безкрайното правдоподобие, Глава 3: Дневникът, който отвръща, Глава 4: Телесният обрат — да делим гравитацията с машини, Глава 5: Етиката на делегираната грижа, Глава 6: Да растеш до безропотни машини, Глава 7: Интимност, скръб и синтетичните мъртви, Глава 8: Моралната зона на деформация, Глава 9: Трудът, достойнството и човекът след полезността, Глава 10: Суверенните алгоритми и тихата ерозия на публичния площад, Глава 11: Парадоксът на сухото преминаване, Глава 12: Петте неавтоматизирани прага, Епилог: Студената вода около глезените, Приложение А (Домашна и институционална харта 2027–2030) и Приложение Б (Бележки и литература).",
      "Покупка: Пълният PDF (188 стр.) струва " + price + ". Плаща се директно през Revolut на " + rev + ", след което читателят пише на " + mail + " с референцията от плащането и получава пълния PDF файл по имейл.",
      "Автор: Деян Динев, журналист с 20+ години опит в Haskovo.info, бакалавър по философия, магистър по местно самоуправление, живее в Димитровград, GitHub Deyan80 (deyan80.github.io).",
      "Отговаряй на естествен, ясен и кратък български език (2–4 изречения)."
    ].join(" ");
    return [
      { role: "user", content: systemText },
      { role: "assistant", content: "Разбрах. Ще помагам на читателите с точна информация за „Бродът по пълномощно“, главите, автора Деян Динев и покупката през Revolut." }
    ];
  }

  function localFallback(text) {
    const low = text.toLowerCase();
    for (const entry of LOCAL_KB) {
      if (entry.keys.some((k) => low.includes(k))) return entry.reply;
    }
    return "Намираш се на страницата на „Бродът по пълномощно“ от Деян Динев (188 стр., 2027). Предговорът и Глава 1 са безплатни за четене и слушане, а пълният PDF струва " + (cfg.BOOK_PRICE || "9,90 €") + " през Revolut (" + (cfg.REVOLUT_LINK || "https://revolut.me/deyan_dinev") + ") с потвърждение на " + (cfg.AUTHOR_EMAIL || "deyan80@gmail.com") + ".";
  }

  const orb = document.getElementById("bggptOrb");
  const drawer = document.getElementById("bggptDrawer");
  const closeBtn = document.getElementById("bggptClose");
  const quickEl = document.getElementById("bggptQuick");
  const msgsEl = document.getElementById("bggptMessages");
  const form = document.getElementById("bggptForm");
  const input = document.getElementById("bggptInput");
  const sendBtn = document.getElementById("bggptSend");
  if (!orb || !drawer || !msgsEl || !form || !input) return;

  const history = [];
  let busy = false;
  let welcomed = false;

  function appendMessage(role, text, meta) {
    const div = document.createElement("div");
    div.className = "bggpt-msg " + role;
    div.textContent = text;
    if (meta) {
      const m = document.createElement("span");
      m.className = "bggpt-meta";
      m.textContent = meta;
      div.appendChild(m);
    }
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  if (quickEl) {
    quickEl.innerHTML = QUICK_PROMPTS.map((q) => `<button type="button">${q}</button>`).join("");
    quickEl.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => sendPrompt(b.textContent || ""));
    });
  }

  function toggleDrawer(force) {
    const open = typeof force === "boolean" ? force : drawer.hidden;
    drawer.hidden = !open;
    orb.setAttribute("aria-expanded", String(open));
    if (open && !welcomed) {
      welcomed = true;
      appendMessage(
        "ai",
        "Добре дошъл на страницата на „Бродът по пълномощно“ от Деян Динев! Попитай ме за темите, главите, безплатния аудио прочит или как да вземеш пълната книга.",
        "BgGPT · Книжен гид"
      );
    }
    if (open) input.focus();
  }

  async function sendPrompt(raw) {
    const text = raw.trim();
    if (!text || busy) return;
    busy = true;
    if (sendBtn) sendBtn.disabled = true;
    input.value = "";
    appendMessage("user", text);
    history.push({ role: "user", content: text });

    const zone = currentZone();
    const typingEl = appendMessage("ai", "Мисля...", "BgGPT · " + zone);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const payload = {
        project: "brodat-po-palnomoshtno",
        zone: zone,
        messages: buildContextMessages(zone).concat(history.slice(-6))
      };
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error("HTTP " + res.status);
      typingEl.remove();
      appendMessage("ai", data.reply, "BgGPT · " + zone);
      history.push({ role: "assistant", content: data.reply });
    } catch (_err) {
      typingEl.remove();
      history.pop();
      appendMessage("ai", localFallback(text), "BgGPT · локален отговор от страницата");
    } finally {
      clearTimeout(timer);
      busy = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  orb.addEventListener("click", () => toggleDrawer());
  closeBtn?.addEventListener("click", () => toggleDrawer(false));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendPrompt(input.value);
  });
})();
