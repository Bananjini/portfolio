document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initMobileMenu();
  initWorks();
  initEstimate();
  initFaq();
  initPrivacyDrawer();
  initBriefForm();
});

function formatRub(amount) {
  return `${new Intl.NumberFormat("ru-RU").format(amount)} ₽`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

/* ---------- Mobile Menu ---------- */
function initMobileMenu() {
  const btn = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  if (!btn || !drawer) return;

  const setOpen = (open) => {
    if (open) {
      drawer.removeAttribute("hidden");
      btn.setAttribute("aria-expanded", "true");
    } else {
      drawer.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
    }
  };

  btn.addEventListener("click", () => {
    setOpen(drawer.hasAttribute("hidden"));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

/* ---------- Miniature Site Shot Builder ---------- */
function renderMiniShot(item) {
  const miniClass = item.darkMini ? "mini-site mini-site--dark" : "mini-site";
  const btnClass = item.miniBtnBlue ? "mini-btn mini-btn--blue" : "mini-btn";

  let bodyMarkup = "";
  if (item.miniType === "widgets" && Array.isArray(item.miniWidgets)) {
    bodyMarkup = `
      <div class="mini-hero">
        <div>
          <div class="mini-h">${escapeHtml(item.miniHeading)}</div>
          <div class="mini-p">${escapeHtml(item.miniSub)}</div>
          <span class="${btnClass}">${escapeHtml(item.miniBtn)}</span>
        </div>
        <div class="mini-card-stack">
          ${item.miniWidgets
            .map(
              ([left, right]) => `
            <div class="mini-widget">
              <strong>${escapeHtml(left)}</strong>
              <span>${escapeHtml(right)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  } else if (Array.isArray(item.miniBoxes)) {
    bodyMarkup = `
      <div class="mini-hero mini-hero--single">
        <div>
          <div class="mini-h">${escapeHtml(item.miniHeading)}</div>
          <div class="mini-p">${escapeHtml(item.miniSub)}</div>
          <div class="mini-grid-3">
            ${item.miniBoxes
              .map(
                ([title, sub]) => `
              <div class="mini-box">
                <strong>${escapeHtml(title)}</strong>
                <span>${escapeHtml(sub)}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="work-shot ${escapeHtml(item.shotBg)}" aria-hidden="true">
      <div class="${miniClass}">
        <div class="mini-nav">
          <span>${escapeHtml(item.brand)}</span>
          <div class="mini-nav__links">
            ${item.navLinks.map((l) => `<span>${escapeHtml(l)}</span>`).join("")}
          </div>
        </div>
        ${bodyMarkup}
      </div>
    </div>
  `;
}

/* ---------- Portfolio Grid & Case Drawer ---------- */
function initWorks() {
  const grid = document.getElementById("worksGrid");
  const pills = document.querySelectorAll(".filter-pill");
  const drawer = document.getElementById("caseDrawer");
  const drawerMeta = document.getElementById("drawerMeta");
  const drawerBody = document.getElementById("drawerBody");

  if (!grid || typeof PORTFOLIO_CASES === "undefined") return;

  let activeFilter = "all";

  const renderGrid = () => {
    const items =
      activeFilter === "all"
        ? PORTFOLIO_CASES
        : PORTFOLIO_CASES.filter((c) => c.category === activeFilter);

    grid.innerHTML = items
      .map(
        (item) => `
      <article class="work-card" data-case-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="Подробнее о проекте ${escapeHtml(item.title)}">
        ${renderMiniShot(item)}
        <div class="work-meta">
          <div class="work-meta__row">
            <h3 class="work-meta__title">${escapeHtml(item.title)}</h3>
            <span class="work-meta__price">${escapeHtml(item.budget)} · ${escapeHtml(item.duration)}</span>
          </div>
          <p class="work-meta__desc">${escapeHtml(item.shortDesc)}</p>
        </div>
      </article>
    `
      )
      .join("");
  };

  const openDrawer = (caseId) => {
    const item = PORTFOLIO_CASES.find((c) => c.id === caseId);
    if (!item || !drawer || !drawerBody || !drawerMeta) return;

    drawerMeta.textContent = item.categoryLabel;
    drawerBody.innerHTML = `
      <h3 class="drawer__title" id="drawerTitle">${escapeHtml(item.title)}</h3>

      <div class="drawer__specs">
        <div><span>Бюджет</span><strong>${escapeHtml(item.budget)}</strong></div>
        <div><span>Срок</span><strong>${escapeHtml(item.duration)}</strong></div>
        <div><span>Формат</span><strong>${escapeHtml(item.categoryLabel)}</strong></div>
      </div>

      <div class="drawer__block">
        <h4>Задача</h4>
        <p>${escapeHtml(item.task)}</p>
      </div>
      <div class="drawer__block">
        <h4>Что сделали</h4>
        <p>${escapeHtml(item.solution)}</p>
      </div>
      <div class="drawer__block">
        <h4>Результат</h4>
        <p>${escapeHtml(item.result)}</p>
      </div>

      <div class="drawer__stack">
        ${item.stack.map((tech) => `<span class="drawer__chip">${escapeHtml(tech)}</span>`).join("")}
      </div>

      <a href="#contact" class="btn btn--dark btn--lg btn--full" id="drawerOrderBtn">Хочу похожий проект</a>
    `;

    drawer.removeAttribute("hidden");
    document.body.style.overflow = "hidden";

    const orderBtn = document.getElementById("drawerOrderBtn");
    if (orderBtn) {
      orderBtn.addEventListener("click", () => {
        closeDrawer();
        const detailsEl = document.getElementById("projectDetails");
        if (detailsEl) {
          detailsEl.value = `Интересует похожий проект: «${item.title}» (${item.categoryLabel}, бюджет ~${item.budget}).`;
          detailsEl.focus();
        }
      });
    }
  };

  const closeDrawer = () => {
    if (!drawer) return;
    drawer.setAttribute("hidden", "");
    document.body.style.overflow = "";
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter || "all";
      pills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderGrid();
    });
  });

  grid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-case-id]");
    if (card) openDrawer(card.dataset.caseId);
  });

  grid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest("[data-case-id]");
      if (card) {
        e.preventDefault();
        openDrawer(card.dataset.caseId);
      }
    }
  });

  if (drawer) {
    drawer.addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-close-drawer")) closeDrawer();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.hasAttribute("hidden")) closeDrawer();
    });
  }

  renderGrid();
}

/* ---------- Calculator ---------- */
function initEstimate() {
  const tierRadios = document.querySelectorAll('input[name="estTier"]');
  const urgentToggle = document.getElementById("urgentToggle");
  const urgentHint = document.getElementById("urgentHint");
  const totalEl = document.getElementById("estTotal");
  const daysEl = document.getElementById("estDays");
  const breakdownEl = document.getElementById("estBreakdown");
  const transferBtn = document.getElementById("transferEstimate");
  const pickTierBtns = document.querySelectorAll(".pick-tier");

  if (!totalEl || !daysEl || !breakdownEl || typeof TIER_CONFIG === "undefined") return;

  let currentNote = "";
  let currentSelectValue = TIER_CONFIG.visitka.selectOption;

  const recalc = () => {
    const checked = document.querySelector('input[name="estTier"]:checked');
    const tier = TIER_CONFIG[checked ? checked.value : "visitka"] || TIER_CONFIG.visitka;

    let price = tier.basePrice;
    let daysLabel = tier.daysRange;
    const lines = [{ label: tier.label, price: tier.basePrice }];
    const extras = [];

    if (urgentHint) {
      urgentHint.textContent = `+${formatRub(tier.urgentPrice)} (+30%) · быстрее`;
    }

    if (urgentToggle && urgentToggle.checked) {
      price += tier.urgentPrice;
      daysLabel = tier.urgentDaysRange;
      lines.push({ label: "Срочный запуск в приоритете", price: tier.urgentPrice });
      extras.push("срочный запуск в приоритете");
    }

    totalEl.textContent = formatRub(price);
    daysEl.textContent = daysLabel;

    breakdownEl.innerHTML = lines
      .map(
        (row) => `
      <div class="summary-row">
        <span>${escapeHtml(row.label)}</span>
        <strong>${formatRub(row.price)}</strong>
      </div>
    `
      )
      .join("");

    currentSelectValue = tier.selectOption;
    currentNote =
      `Расчёт: ${tier.label}, ориентир ${formatRub(price)} (${daysLabel}).` +
      (extras.length ? ` Дополнительно: ${extras.join(", ")}.` : "");
  };

  tierRadios.forEach((r) => r.addEventListener("change", recalc));
  if (urgentToggle) urgentToggle.addEventListener("change", recalc);

  pickTierBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tier;
      const radio = document.querySelector(`input[name="estTier"][value="${target}"]`);
      if (radio) {
        radio.checked = true;
        recalc();
      }
      document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (transferBtn) {
    transferBtn.addEventListener("click", () => {
      const selectEl = document.getElementById("projectType");
      const detailsEl = document.getElementById("projectDetails");
      const contactEl = document.getElementById("contact");

      if (selectEl) selectEl.value = currentSelectValue;
      if (detailsEl) detailsEl.value = currentNote;
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("clientName")?.focus(), 420);
      }
    });
  }

  recalc();
}

/* ---------- FAQ ---------- */
function initFaq() {
  const buttons = document.querySelectorAll(".faq-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const body = item?.querySelector(".faq-body");
      if (!item || !body) return;

      const isOpen = item.classList.contains("is-open");
      item.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));

      if (isOpen) {
        body.setAttribute("hidden", "");
      } else {
        body.removeAttribute("hidden");
      }
    });
  });
}

/* ---------- Privacy Policy Drawer ---------- */
function initPrivacyDrawer() {
  const openBtn = document.getElementById("openPrivacyBtn");
  const drawer = document.getElementById("caseDrawer");
  const drawerMeta = document.getElementById("drawerMeta");
  const drawerBody = document.getElementById("drawerBody");
  if (!openBtn || !drawer || !drawerMeta || !drawerBody) return;

  openBtn.addEventListener("click", (e) => {
    e.preventDefault();
    drawerMeta.textContent = "Документ";
    drawerBody.innerHTML = `
      <h3 class="drawer__title" id="drawerTitle">Политика конфиденциальности</h3>
      <div class="drawer__block">
        <h4>1. Какие данные собираются</h4>
        <p>Имя, указанный способ связи (телефон, мессенджер или электронная почта), выбранный формат сайта и описание задачи, которые вы добровольно отправляете через форму на сайте.</p>
      </div>
      <div class="drawer__block">
        <h4>2. Цель обработки</h4>
        <p>Данные используются исключительно для обратной связи, расчёта стоимости и обсуждения вашего проекта. Данные не передаются третьим лицам и не используются для рассылки рекламы без отдельного согласия.</p>
      </div>
      <div class="drawer__block">
        <h4>3. Хранение и отзыв согласия</h4>
        <p>Вы можете в любой момент запросить удаление своих контактных данных, написав по контактам, указанным на сайте.</p>
      </div>
    `;
    drawer.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  });
}

/* ---------- Contact Form ---------- */
function initBriefForm() {
  const form = document.getElementById("briefForm");
  const statusEl = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  const consentCheck = document.getElementById("consentCheck");
  if (!form || !statusEl || !submitBtn) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const contact = form.contact.value.trim();
    const projectType = form.projectType.value;
    const details = form.details.value.trim();

    statusEl.className = "form-status";

    if (name.length < 2 || contact.length < 3) {
      statusEl.textContent = "Укажите имя и удобный контакт для связи (телефон, мессенджер или почту).";
      statusEl.classList.add("form-status--err");
      return;
    }

    if (consentCheck && !consentCheck.checked) {
      statusEl.textContent = "Подтвердите согласие на обработку персональных данных.";
      statusEl.classList.add("form-status--err");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправляем...";

    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      console.info("Заявка:", { name, contact, projectType, details });

      statusEl.textContent = `Спасибо, ${name}. Заявка принята — свяжемся с вами по контакту ${contact}.`;
      statusEl.classList.add("form-status--ok");
      form.reset();
    } catch {
      statusEl.textContent = "Не удалось отправить заявку. Попробуйте связаться с нами через контакты слева.";
      statusEl.classList.add("form-status--err");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Отправить заявку";
    }
  });
}
