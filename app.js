const CONTENT_PATH = "./content.json";
const SITE_CONFIG_PATH = "./site-config.json";
const DEFAULT_CALENDLY_URL = "https://calendly.com/gaikwadandrew";

async function loadSiteConfig() {
  try {
    const response = await fetch(SITE_CONFIG_PATH, { cache: "no-store" });
    if (!response.ok) return {};
    const data = await response.json();
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

/**
 * Resolves environment label sent to the sheet: local | production | staging | preview | other
 * - If site-config environment is not "auto", that value is used (normalized).
 * - Otherwise hostname is matched against localHosts and productionHosts from config.
 */
function resolveRuntimeEnvironment(siteConfig) {
  const cfg = siteConfig || {};
  const explicit = String(cfg.environment || "auto").toLowerCase();
  if (explicit === "local") return "local";
  if (explicit === "production") return "production";
  if (explicit === "staging") return "staging";
  if (explicit === "preview") return "preview";

  const host = (window.location.hostname || "").toLowerCase();
  const locals = Array.isArray(cfg.localHosts) ? cfg.localHosts : ["localhost", "127.0.0.1"];
  if (locals.some((h) => host === String(h).toLowerCase() || host.endsWith(".local"))) {
    return "local";
  }

  const prod = Array.isArray(cfg.productionHosts)
    ? cfg.productionHosts
    : ["intenceo.com", "www.intenceo.com"];
  if (prod.some((h) => host === String(h).toLowerCase())) {
    return "production";
  }

  if (host.endsWith(".vercel.app")) return "preview";

  return "other";
}

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function setText(selector, text) {
  const el = qs(selector);
  if (el && typeof text === "string") el.textContent = text;
}

function setHtml(selector, html) {
  const el = qs(selector);
  if (el && typeof html === "string") el.innerHTML = html;
}

function renderFromContent(content) {
  if (!content) return;

  if (content.meta?.title) document.title = content.meta.title;
  if (content.meta?.description) {
    const desc = qs('meta[name="description"]');
    if (desc) desc.setAttribute("content", content.meta.description);
  }

  setText(".nav .logo span:last-child", content.brand?.nameLower);
  setText("footer .logo span:last-child", content.brand?.nameLower);
  setText(".hero .eyebrow", content.hero?.eyebrow);
  setHtml(".hero h1", content.hero?.titleHtml);
  setText(".hero-sub", content.hero?.subtitle);
  setText(".cta .eyebrow", content.cta?.eyebrow);
  setHtml(".cta h2", content.cta?.titleHtml);
  setText(".cta p", content.cta?.description);

  const heroMeta = qs(".hero-meta");
  if (heroMeta && Array.isArray(content.hero?.stats)) {
    heroMeta.innerHTML = content.hero.stats
      .map((item) => `<div><div class="n">${item.value}</div><div class="l">${item.label}</div></div>`)
      .join("");
  }

  setText(".compare .us-head", content.compare?.usLabel);
  qsa('.compare .cell.us[data-label]').forEach((cell) => {
    if (content.compare?.usLabel) cell.setAttribute("data-label", content.compare.usLabel);
  });

  const servicesGrid = qs(".services-grid");
  if (servicesGrid && Array.isArray(content.services?.items)) {
    servicesGrid.innerHTML = content.services.items
      .map(
        (item, idx) => `
        <div class="service reveal d${Math.min(idx + 1, 3)}">
          <div class="num">${item.num}</div>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <ul>${item.points.map((p) => `<li>${p}</li>`).join("")}</ul>
        </div>
      `
      )
      .join("");
  }

  if (content.journey?.steps?.length) {
    const progress = qs(".journey-progress");
    const rail = qs(".journey-rail");
    if (progress) {
      progress.innerHTML = `
        <div class="journey-fill" id="jfill"></div>
        ${content.journey.steps
          .map((s, i) => `<a class="step-item" data-step="${i + 1}" href="#stage-${i + 1}">${s.stepLabel}</a>`)
          .join("")}
      `;
    }
    if (rail) {
      rail.innerHTML = content.journey.steps
        .map(
          (s, i) => `
        <article class="stage" id="stage-${i + 1}" data-step="${i + 1}">
          <div class="stage-top">
            <span class="stage-num">${String(i + 1).padStart(2, "0")}</span>
            <span class="stage-badge">${s.badge}</span>
          </div>
          <h3>${s.title}</h3>
          <p>${s.description}</p>
          <div class="stage-grid">${s.points.map((p) => `<div>${p}</div>`).join("")}</div>
        </article>
      `
        )
        .join("");
    }
  }

  const portfolioGrid = qs(".portfolio-grid");
  if (portfolioGrid && Array.isArray(content.portfolio?.items)) {
    portfolioGrid.innerHTML = content.portfolio.items
      .map((item, idx) => {
        const revealClass = `reveal d${idx % 4}`;
        const tags = item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
        const top = `<div><div class="cat">${item.category}</div><h4>${item.title}</h4><p>${item.description}</p></div>`;
        if (item.href) {
          return `<a class="case live ${revealClass}" href="${item.href}" target="_blank" rel="noopener">${top}<div><div class="tags">${tags}</div><span class="visit">Visit site <span class="arrow">↗</span></span></div></a>`;
        }
        return `<div class="case ${revealClass}">${top}<div class="tags">${tags}</div></div>`;
      })
      .join("");
  }

  setText("footer .foot-col p", content.footer?.description);
  setText("footer .foot-bottom span:first-child", content.footer?.copyright);
  const email = qs('footer a[href^="mailto:"]');
  if (email && content.footer?.email) {
    email.textContent = content.footer.email;
    email.href = `mailto:${content.footer.email}`;
  }

  if (content.calendly?.url) {
    qsa(".js-open-calendly").forEach((btn) => btn.setAttribute("data-calendly-url", content.calendly.url));
  }

  const cs = content.contactSection;
  const contactRoot = qs("#contact");
  if (cs && contactRoot) {
    const eb = contactRoot.querySelector(".contact-section-eyebrow");
    if (eb) eb.innerHTML = `<span class="dot"></span>${cs.eyebrow || "Contact"}`;
    const titleEl = contactRoot.querySelector(".contact-title");
    if (titleEl && cs.titleHtml) titleEl.innerHTML = cs.titleHtml;
    setText("#contact .contact-inline-lead", cs.lead);
    const nameLab = qs('label[for="inlineContactName"]');
    const emailLab = qs('label[for="inlineContactEmail"]');
    const msgLab = qs('label[for="inlineContactMessage"]');
    if (nameLab && cs.nameLabel) nameLab.textContent = cs.nameLabel;
    if (emailLab && cs.emailLabel) emailLab.textContent = cs.emailLabel;
    if (msgLab && cs.messageLabel) msgLab.textContent = cs.messageLabel;
    const subBtn = qs("#inlineContactSubmitBtn");
    if (subBtn && cs.submitLabel) subBtn.innerHTML = `${cs.submitLabel} <span class="arrow">→</span>`;
  }
}

function createPushToast(toastStackEl) {
  return function pushToast({ type = "info", title = "Notice", message = "", timeout = 3600 }) {
    if (!toastStackEl) return;
    const toast = document.createElement("article");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div>
        <p class="toast-title">${title}</p>
        <p class="toast-body">${message}</p>
      </div>
      <button type="button" class="toast-close" aria-label="Dismiss notification">✕</button>
    `;
    const closeBtn = toast.querySelector(".toast-close");
    const removeToast = () => toast.remove();
    closeBtn.addEventListener("click", removeToast);
    toastStackEl.appendChild(toast);
    if (timeout > 0) window.setTimeout(removeToast, timeout);
  };
}

function setupCalendly() {
  function openCalendly(triggerEl) {
    const url = triggerEl?.getAttribute("data-calendly-url") || DEFAULT_CALENDLY_URL;
    if (window.Calendly && typeof window.Calendly.initPopupWidget === "function") {
      window.Calendly.initPopupWidget({ url });
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }
  qsa(".js-open-calendly").forEach((btn) => {
    btn.addEventListener("click", () => openCalendly(btn));
  });
}

function setupInlineContactForm(pushToast, siteConfig, runtimeEnvironment) {
  const contactForm = qs("#inlineContactForm");
  const contactSubmitBtn = qs("#inlineContactSubmitBtn");
  const proxyForm = qs("#sheetProxyForm");
  const proxyName = qs("#sheetProxyName");
  const proxyEmail = qs("#sheetProxyEmail");
  const proxyMessage = qs("#sheetProxyMessage");
  const proxyEnvironment = qs("#sheetProxyEnvironment");
  const proxySecret = qs("#sheetProxySecret");
  const cfg = siteConfig || {};
  const endpoint = typeof cfg.appsScriptUrl === "string" ? cfg.appsScriptUrl.trim() : "";

  if (proxyForm && endpoint) {
    proxyForm.action = endpoint;
    proxyForm.setAttribute("action", endpoint);
  }

  function validateContactPayload(payload) {
    if (!payload.name || !payload.email || !payload.message) return "Please fill in name, email, and message.";
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!isValidEmail) return "Please enter a valid email address.";
    return "";
  }

  function handleContactSubmit(e) {
    e.preventDefault();
    if (!contactForm || !contactSubmitBtn || !proxyForm || !proxyName || !proxyEmail || !proxyMessage || !proxyEnvironment) {
      return;
    }
    const formData = new FormData(contactForm);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim()
    };

    const validationError = validateContactPayload(payload);
    if (validationError) {
      pushToast({ type: "error", title: "Missing details", message: validationError, timeout: 4200 });
      return;
    }

    if (!endpoint) {
      pushToast({
        type: "error",
        title: "Configuration needed",
        message: "Add your Google Apps Script Web App URL to site-config.json as appsScriptUrl.",
        timeout: 5500
      });
      return;
    }

    const secret = typeof cfg.formSecret === "string" ? cfg.formSecret.trim() : "";

    proxyName.value = payload.name;
    proxyEmail.value = payload.email;
    proxyMessage.value = payload.message;
    proxyEnvironment.value = runtimeEnvironment || "other";
    proxySecret.value = secret;

    contactSubmitBtn.disabled = true;
    const originalText = contactSubmitBtn.innerHTML;
    contactSubmitBtn.textContent = "Sending...";

    proxyForm.submit();

    contactSubmitBtn.disabled = false;
    contactSubmitBtn.innerHTML = originalText;
    contactForm.reset();

    pushToast({
      type: "success",
      title: "Thanks — we received your message",
      message: "We will get back to you shortly.",
      timeout: 4200
    });
  }

  if (contactForm) contactForm.addEventListener("submit", handleContactSubmit);
}

function setupNav() {
  const nav = qs("#nav");
  const onScrollNav = () => {
    if (!nav) return;
    if (window.scrollY > 8) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();
}

function setupReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  qsa(".reveal").forEach((el) => io.observe(el));
}

function setupJourney() {
  const stages = qsa(".stage");
  const stepItems = qsa(".step-item");
  const jpWrap = qs(".journey-progress");
  const jFill = qs("#jfill");
  const journeyRail = qs(".journey-rail");

  const stageIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          stageIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -80px 0px" }
  );
  stages.forEach((s) => stageIO.observe(s));

  function updateJourney() {
    if (!journeyRail) return;
    const vh = window.innerHeight;
    const probeY = vh * 0.38;

    let activeIdx = -1;
    let closest = Infinity;
    stages.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= probeY) {
        const d = Math.abs((r.top + r.bottom) / 2 - probeY);
        if (d < closest) {
          closest = d;
          activeIdx = i;
        }
      }
    });
    if (activeIdx === -1) {
      stages.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top < probeY) activeIdx = i;
      });
    }

    stages.forEach((s, i) => s.classList.toggle("active", i === activeIdx));
    stepItems.forEach((it, i) => {
      it.classList.toggle("active", i === activeIdx);
      it.classList.toggle("done", i < activeIdx);
    });

    const railBox = journeyRail.getBoundingClientRect();
    const total = railBox.height;
    const scrolled = Math.min(Math.max(probeY - railBox.top, 0), total);
    const pct = total > 0 ? scrolled / total : 0;
    if (jFill && jpWrap) jFill.style.height = `${pct * jpWrap.clientHeight}px`;
  }

  window.addEventListener("scroll", updateJourney, { passive: true });
  window.addEventListener("resize", updateJourney);
  updateJourney();
}

function setupSmoothAnchors() {
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id.length <= 1) return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });
}

async function loadContentAndInit() {
  const siteConfig = await loadSiteConfig();
  const runtimeEnvironment = resolveRuntimeEnvironment(siteConfig);

  try {
    const response = await fetch(CONTENT_PATH);
    if (!response.ok) throw new Error(`content load failed: ${response.status}`);
    const content = await response.json();
    renderFromContent(content);
  } catch (err) {
    console.warn("Using fallback inline content.", err);
  }

  const pushToast = createPushToast(qs("#toastStack"));

  setupNav();
  setupReveal();
  setupJourney();
  setupCalendly();
  setupInlineContactForm(pushToast, siteConfig, runtimeEnvironment);
  setupSmoothAnchors();
}

loadContentAndInit();
