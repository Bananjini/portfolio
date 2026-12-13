document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initScrollTopLinks();
  initMobileMenu();
  initPricing();
  initFaq();
  initFormatModal();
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

function initScrollTopLinks() {
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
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

/* ---------- Format Picker Modal ---------- */
let syncFormatSelection = null;

function initFormatModal() {
  const openBtn = document.getElementById("openFormatModalBtn");
  const hiddenInput = document.getElementById("projectType");
  const labelEl = document.getElementById("projectTypeLabel");
  const modal = document.getElementById("formatModal");
  const listEl = document.getElementById("formatModalList");

  if (!openBtn || !hiddenInput || !labelEl || !modal || !listEl || typeof FORMAT_OPTIONS === "undefined") return;

  const renderOptions = (selectedValue) => {
    listEl.innerHTML = FORMAT_OPTIONS.map((opt) => {
      const isSelected = opt.value === selectedValue;
      return `
        <button
          type="button"
          class="format-option ${isSelected ? "is-selected" : ""}"
          data-format-value="${escapeHtml(opt.value)}"
          aria-pressed="${isSelected ? "true" : "false"}"
        >
          <span class="format-option__main">
            <strong>${escapeHtml(opt.title)}</strong>
            <span>${escapeHtml(opt.desc)}</span>
          </span>
          <span class="format-option__right">
            <span class="format-option__meta">${escapeHtml(opt.meta)}</span>
            <span class="format-option__check">Выбрано ✓</span>
          </span>
        </button>
      `;
    }).join("");
  };

  const setValue = (value) => {
    const matched = FORMAT_OPTIONS.find((opt) => opt.value === value) || FORMAT_OPTIONS[0];
    hiddenInput.value = matched.value;
    labelEl.textContent = matched.value;
    renderOptions(matched.value);
  };

  syncFormatSelection = setValue;

  const openModal = () => {
    renderOptions(hiddenInput.value);
    modal.removeAttribute("hidden");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    modal.querySelector(".format-modal__close")?.focus();
  };

  const closeModal = () => {
    modal.setAttribute("hidden", "");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  openBtn.addEventListener("click", openModal);

  listEl.addEventListener("click", (e) => {
    const optionBtn = e.target.closest("[data-format-value]");
    if (!optionBtn) return;
    setValue(optionBtn.dataset.formatValue);
    closeModal();
    openBtn.focus();
  });

  modal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-format-modal")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hasAttribute("hidden")) {
      closeModal();
      openBtn.focus();
    }
  });

  setValue(hiddenInput.value);
}

/* ---------- Unified Pricing & Speed Toggle ---------- */
function initPricing() {
  const speedToggle = document.getElementById("speedToggle");
  const speedButtons = speedToggle ? speedToggle.querySelectorAll("[data-speed]") : [];
  const tierCards = document.querySelectorAll("[data-tier-card]");
  const pickButtons = document.querySelectorAll(".pick-tier");
  const detailsEl = document.getElementById("projectDetails");

  if (typeof TIER_CONFIG === "undefined" || !tierCards.length) return;

  let isUrgent = false;
  let selectedTier = "visitka";
  let hasUserChosenTier = false;

  if (detailsEl) {
    detailsEl.addEventListener("input", () => {
      detailsEl.dataset.autofilled = "false";
    });
  }

  const setAutoDetails = (text) => {
    if (!detailsEl) return;
    if (!detailsEl.value.trim() || detailsEl.dataset.autofilled === "true") {
      detailsEl.value = text;
      detailsEl.dataset.autofilled = "true";
    }
  };

  const applyTierToForm = (tierKey, { fillDetails = true } = {}) => {
    const tier = TIER_CONFIG[tierKey];
    if (!tier) return;

    const finalPrice = isUrgent ? tier.basePrice + tier.urgentPrice : tier.basePrice;
    const finalTime = isUrgent ? tier.urgentDaysRange : tier.daysRange;
    const speedLabel = isUrgent ? "срочный запуск в приоритете" : "стандартные сроки";

    if (typeof syncFormatSelection === "function") {
      syncFormatSelection(tier.selectOption);
    }

    if (fillDetails) {
      setAutoDetails(`Выбран формат: ${tier.label} (от ${formatRub(finalPrice)}, ${speedLabel}, ${finalTime}).`);
    }
  };

  const setSelectedTier = (tierKey, options = { fillDetails: true }) => {
    if (!TIER_CONFIG[tierKey]) return;
    selectedTier = tierKey;

    tierCards.forEach((card) => {
      const active = card.dataset.tierCard === tierKey;
      card.classList.toggle("is-selected", active);

      const btn = card.querySelector(".pick-tier");
      if (btn) {
        btn.classList.toggle("btn--dark", active);
        btn.classList.toggle("btn--outline", !active);
      }
    });

    applyTierToForm(tierKey, options);
  };

  const renderPrices = () => {
    tierCards.forEach((card) => {
      const tierKey = card.dataset.tierCard;
      const tier = TIER_CONFIG[tierKey];
      if (!tier) return;

      const priceEl = card.querySelector("[data-tier-price]");
      const timeEl = card.querySelector("[data-tier-time]");
      const finalPrice = isUrgent ? tier.basePrice + tier.urgentPrice : tier.basePrice;
      const finalTime = isUrgent ? tier.urgentDaysRange : tier.daysRange;

      if (priceEl) priceEl.textContent = `от ${formatRub(finalPrice)}`;
      if (timeEl) timeEl.textContent = finalTime;
    });
  };

  speedButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      isUrgent = btn.dataset.speed === "urgent";
      speedButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderPrices();
      applyTierToForm(selectedTier, { fillDetails: hasUserChosenTier });
    });
  });

  tierCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".pick-tier")) return;
      hasUserChosenTier = true;
      setSelectedTier(card.dataset.tierCard, { fillDetails: true });
    });
  });

  pickButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      hasUserChosenTier = true;
      setSelectedTier(btn.dataset.tier, { fillDetails: true });
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("clientName")?.focus(), 420);
      }
    });
  });

  const adviceBtn = document.getElementById("needAdviceBtn");
  if (adviceBtn) {
    adviceBtn.addEventListener("click", () => {
      if (typeof syncFormatSelection === "function") {
        syncFormatSelection("Нужна консультация");
      }
      setAutoDetails("Нужна помощь с выбором формата сайта под нашу задачу.");
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("clientName")?.focus(), 420);
      }
    });
  }

  renderPrices();
  setSelectedTier(selectedTier, { fillDetails: false });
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
  const extraOpenBtns = document.querySelectorAll("[data-open-privacy]");
  const drawer = document.getElementById("privacyDrawer");
  const drawerMeta = document.getElementById("drawerMeta");
  const drawerBody = document.getElementById("drawerBody");
  if (!drawer || !drawerMeta || !drawerBody) return;

  const openDrawer = (e) => {
    e.preventDefault();
    drawerMeta.textContent = "Документ";
    drawerBody.innerHTML = `
      <h3 class="drawer__title" id="drawerTitle">Политика конфиденциальности</h3>
      <div class="drawer__block">
        <h4>1. Какие данные собираются</h4>
        <p>Имя, указанный способ связи (телефон или электронная почта), выбранный формат сайта и описание задачи, которые вы добровольно отправляете через форму на сайте.</p>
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
    drawer.querySelector(".drawer__close")?.focus();
  };

  const closeDrawer = () => {
    drawer.setAttribute("hidden", "");
    document.body.style.overflow = "";
  };

  if (openBtn) openBtn.addEventListener("click", openDrawer);
  extraOpenBtns.forEach((btn) => btn.addEventListener("click", openDrawer));

  drawer.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-drawer")) closeDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hasAttribute("hidden")) closeDrawer();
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
      statusEl.textContent = "Укажите имя и телефон или почту для связи.";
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
      if (typeof syncFormatSelection === "function" && typeof FORMAT_OPTIONS !== "undefined") {
        syncFormatSelection(FORMAT_OPTIONS[0].value);
      }
    } catch {
      statusEl.textContent = "Не удалось отправить заявку. Попробуйте связаться с нами через контакты слева.";
      statusEl.classList.add("form-status--err");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Отправить заявку";
    }
  });
}
