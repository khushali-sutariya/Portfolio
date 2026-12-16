(function initPortfolioApp() {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // ---------- 1. Summary & Strengths ----------
  const summaryEl = document.getElementById("summary-text");
  if (summaryEl) {
    summaryEl.textContent = data.summary;
  }

  const strengthsList = document.getElementById("strengths-list");
  if (strengthsList) {
    strengthsList.innerHTML = data.strengths
      .map(
        (item, idx) => `
          <li>
            <span>${item}</span>
            <span class="strength-num">0${idx + 1}</span>
          </li>
        `
      )
      .join("");
  }

  const APPLE_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>`;
  const PLAY_ICON = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.61 1.814L13.793 12 3.61 22.186a1.5 1.5 0 0 1-.61-1.2V3.014c0-.492.238-.927.61-1.2zm1.42-.721l11.65 6.724-2.823 2.823L5.03 1.093zM17.56 8.327l3.2 1.847c.96.554.96 1.94 0 2.494l-3.2 1.847-2.933-2.933 2.933-3.255zm-.88 7.856L5.03 22.907l8.827-8.827 2.823 2.103z"/></svg>`;

  function renderStoreLinks(stores, verbose = false) {
    if (!stores || (!stores.ios && !stores.android)) {
      return verbose ? "" : `<span class="store-private-pill">Client / Internal</span>`;
    }
    const items = [];
    if (stores.ios) {
      items.push(
        `<a href="${stores.ios}" target="_blank" rel="noopener noreferrer" class="store-link-pill ios" title="Open on Apple App Store">${APPLE_ICON}<span>${verbose ? "Review on App Store" : "App Store"}</span><span aria-hidden="true">↗</span></a>`
      );
    }
    if (stores.android) {
      items.push(
        `<a href="${stores.android}" target="_blank" rel="noopener noreferrer" class="store-link-pill android" title="Open on Google Play">${PLAY_ICON}<span>${verbose ? "Review on Google Play" : "Google Play"}</span><span aria-hidden="true">↗</span></a>`
      );
    }
    return items.join("");
  }

  // ---------- 2. Flagship Spotlight Bento Cards ----------
  const spotlightGrid = document.getElementById("spotlight-grid");
  if (spotlightGrid && data.spotlight) {
    spotlightGrid.innerHTML = data.spotlight
      .map(
        (app) => `
          <article class="bento-card spotlight-card">
            <div class="spot-top">
              <span class="spot-badge">${app.badge}</span>
              <span class="spot-company">${app.company}</span>
            </div>

            <div class="mini-ui-frame" aria-hidden="true">
              <div class="mini-ui-bar">
                <div class="mini-ui-dots"><span></span><span></span><span></span></div>
                <span>${app.uiHeader}</span>
              </div>
              <div class="mini-ui-grid">
                <div class="mini-stat-box">
                  <small>${app.statA.label}</small>
                  <strong>${app.statA.value}</strong>
                </div>
                <div class="mini-stat-box">
                  <small>${app.statB.label}</small>
                  <strong>${app.statB.value}</strong>
                </div>
              </div>
              <div class="mini-progress-line">
                <span style="width: ${app.progress}%"></span>
              </div>
            </div>

            <h3 class="spot-title">${app.name}</h3>
            <p class="spot-desc">${app.description}</p>
            <div class="spot-tags">
              ${app.tags.map((t) => `<span class="chip">${t}</span>`).join("")}
            </div>
            <div class="spot-stores">
              ${renderStoreLinks(app.stores, false)}
            </div>
          </article>
        `
      )
      .join("");
  }

  // ---------- 3. Experience Timeline ----------
  const expList = document.getElementById("experience-list");
  if (expList) {
    expList.innerHTML = data.experiences
      .map(
        (exp) => `
          <article class="bento-card exp-bento ${exp.current ? "is-current" : ""}">
            <div class="exp-meta">
              <div>
                <span class="exp-date">${exp.period}</span>
                <h3 class="exp-company">${exp.company}</h3>
                <p class="exp-role">${exp.role}</p>
              </div>
              <div class="exp-tech">
                ${exp.tech.map((t) => `<span class="chip">${t}</span>`).join("")}
              </div>
            </div>
            <ul class="exp-bullets">
              ${exp.bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </article>
        `
      )
      .join("");
  }

  // ---------- 4. Filterable 22-App Archive with Store Links ----------
  const projectsGrid = document.getElementById("projects-grid");
  function renderProjects(filterKey) {
    if (!projectsGrid) return;
    const filtered =
      filterKey === "all"
        ? data.projects
        : data.projects.filter((p) => p.categories.includes(filterKey));

    projectsGrid.innerHTML = filtered
      .map((proj, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        const hasStores = Boolean(proj.stores && (proj.stores.ios || proj.stores.android));
        return `
          <article class="archive-row ${hasStores ? "has-live-stores" : ""}">
            <div class="archive-row-head">
              <button type="button" class="archive-trigger" aria-expanded="false">
                <span class="arch-num">${num}</span>
                <span class="arch-name">${proj.name}</span>
                <span class="arch-domain">${proj.domain}</span>
                <span class="arch-summary">${proj.summary}</span>
                <span class="arch-company">${proj.company.toUpperCase()}</span>
              </button>
              <div class="arch-actions">
                <div class="arch-stores">
                  ${renderStoreLinks(proj.stores, false)}
                </div>
                <button type="button" class="arch-toggle-btn" aria-label="Toggle details for ${proj.name}" aria-expanded="false">
                  <span class="arch-plus" aria-hidden="true">+</span>
                </button>
              </div>
            </div>
            <div class="archive-drawer">
              <div class="drawer-inner">
                <div class="drawer-copy-col">
                  <p>${proj.summary}</p>
                  ${
                    hasStores
                      ? `<div class="drawer-stores">${renderStoreLinks(proj.stores, true)}</div>`
                      : ""
                  }
                </div>
                <div class="drawer-tags">
                  ${proj.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    const rows = projectsGrid.querySelectorAll(".archive-row");
    rows.forEach((row) => {
      const trigger = row.querySelector(".archive-trigger");
      const toggleBtn = row.querySelector(".arch-toggle-btn");

      function toggleRow() {
        const isOpen = row.classList.contains("is-open");
        rows.forEach((other) => {
          other.classList.remove("is-open");
          other.querySelector(".archive-trigger")?.setAttribute("aria-expanded", "false");
          other.querySelector(".arch-toggle-btn")?.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          row.classList.add("is-open");
          trigger?.setAttribute("aria-expanded", "true");
          toggleBtn?.setAttribute("aria-expanded", "true");
        }
      }

      trigger?.addEventListener("click", toggleRow);
      toggleBtn?.addEventListener("click", toggleRow);
    });

    if (typeof gsap !== "undefined") {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.025, ease: "power2.out" }
      );
    }
  }

  renderProjects("all");

  const filterBtns = document.querySelectorAll(".filter-pill");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderProjects(btn.dataset.filter || "all");
    });
  });

  // ---------- 5. Interactive Delivery Pipeline & Skills ----------
  const pipeStepsEl = document.getElementById("pipeline-steps");
  const pipeDetailEl = document.getElementById("pipeline-detail");

  function renderPipelineDetail(index) {
    if (!pipeDetailEl || !data.pipeline[index]) return;
    const item = data.pipeline[index];
    pipeDetailEl.innerHTML = `
      <div>
        <h3>${item.heading}</h3>
        <p>${item.description}</p>
      </div>
      <div class="drawer-tags">
        ${item.tools.map((t) => `<span class="chip">${t}</span>`).join("")}
      </div>
    `;
  }

  if (pipeStepsEl && data.pipeline) {
    pipeStepsEl.innerHTML = data.pipeline
      .map(
        (stage, idx) => `
          <button type="button" class="pipe-step-btn ${idx === 0 ? "is-active" : ""}" data-idx="${idx}">
            <small>${stage.step}</small>
            <strong>${stage.title}</strong>
          </button>
        `
      )
      .join("");

    renderPipelineDetail(0);

    const pipeBtns = pipeStepsEl.querySelectorAll(".pipe-step-btn");
    pipeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        pipeBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderPipelineDetail(idx);
      });
    });
  }

  const skillsMatrix = document.getElementById("skills-matrix");
  if (skillsMatrix) {
    skillsMatrix.innerHTML = data.skills
      .map(
        (group, idx) => `
          <article class="bento-card skill-bento-card">
            <div class="skill-bento-head">
              <h3>${group.category}</h3>
              <span>0${idx + 1}</span>
            </div>
            <div class="skill-pills-wrap">
              ${group.items.map((item) => `<span class="chip">${item}</span>`).join("")}
            </div>
          </article>
        `
      )
      .join("");
  }

  // ---------- 6. Mobile Menu Drawer, Theme Toggle & Fine-Pointer Cursor ----------
  const mobileMenuBtn = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-nav-drawer");

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.classList.toggle("is-open", open);
    mobileDrawer.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMobileMenu(!mobileDrawer.classList.contains("is-open"));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    document.addEventListener("click", (e) => {
      if (
        mobileDrawer.classList.contains("is-open") &&
        !mobileDrawer.contains(e.target) &&
        !mobileMenuBtn.contains(e.target)
      ) {
        setMobileMenu(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMobileMenu(false);
    });
  }

  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleText = document.getElementById("theme-toggle-text");

  function syncThemeUI(theme) {
    const isLight = theme === "light";
    if (themeToggleText) {
      themeToggleText.textContent = isLight ? "Dark" : "Light";
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
  }

  syncThemeUI(document.documentElement.getAttribute("data-theme") || "light");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("ks-theme", next);
      } catch (e) {}
      syncThemeUI(next);
      if (window.PORTFOLIO_BG_THREE && typeof window.PORTFOLIO_BG_THREE.setTheme === "function") {
        window.PORTFOLIO_BG_THREE.setTheme(next);
      }
      if (window.PORTFOLIO_BRUSH && typeof window.PORTFOLIO_BRUSH.setTheme === "function") {
        window.PORTFOLIO_BRUSH.setTheme(next);
      }
    });
  }

  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  let rx = window.innerWidth / 2;
  let ry = window.innerHeight / 2;
  let tx = rx;
  let ty = ry;
  let moved = false;

  if (isFinePointer) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        tx = e.clientX;
        ty = e.clientY;
        if (dot) {
          dot.style.left = `${tx}px`;
          dot.style.top = `${ty}px`;
          if (!moved) dot.style.opacity = "1";
        }
        if (ring && !moved) {
          ring.style.opacity = "1";
        }
        moved = true;
      },
      { passive: true }
    );

    (function followCursor() {
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      if (ring) {
        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
      }
      requestAnimationFrame(followCursor);
    })();

    document.addEventListener("pointerover", (e) => {
      document.body.classList.toggle("is-hovering", Boolean(e.target.closest("a, button")));
    });
  }

  // ---------- 7. Copy Email & Contact Form ----------
  function bindCopy(btnId, labelId, defaultLabel) {
    const btn = document.getElementById(btnId);
    const label = document.getElementById(labelId);
    if (!btn || !label) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("khushalisutariya.89@gmail.com");
        label.textContent = "Copied: khushalisutariya.89@gmail.com";
      } catch (e) {
        label.textContent = "khushalisutariya.89@gmail.com";
      }
      setTimeout(() => {
        label.textContent = defaultLabel;
      }, 2400);
    });
  }

  bindCopy("hero-copy-email", "hero-copy-label", "Copy Email");
  bindCopy("copy-email-btn", "copy-email-status", "Copy Email Address");

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("sender-name")?.value.trim() || "";
      const subject = document.getElementById("sender-subject")?.value.trim() || "Portfolio Inquiry";
      const msg = document.getElementById("sender-message")?.value.trim() || "";
      const body = encodeURIComponent(`Hi Khushali,\n\n${msg}\n\nBest,\n${name}`);
      window.location.href = `mailto:khushalisutariya.89@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
    });
  }

  // ---------- 8. GSAP & ScrollTrigger Animations ----------
  if (typeof gsap === "undefined") return;
  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  gsap.from(".hero-intro-card", {
    y: 26,
    opacity: 0,
    duration: 0.85,
    ease: "power3.out"
  });

  // Metric Counter Roll-Up
  document.querySelectorAll(".metric-val").forEach((el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.5,
      ease: "power2.out",
      onUpdate() {
        el.textContent = `${Math.round(obj.val)}${suffix}`;
      }
    });
  });

  // Magnetic Buttons (fine pointer only)
  if (isFinePointer) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        gsap.to(el, { x: dx, y: dy, duration: 0.25, ease: "power2.out" });
      });
      el.addEventListener("pointerleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  if (typeof ScrollTrigger !== "undefined") {
    const progressFill = document.getElementById("scroll-progress-fill");

    ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate(self) {
        if (progressFill) {
          progressFill.style.width = `${Math.round(self.progress * 100)}%`;
        }
        if (window.PORTFOLIO_BG_THREE) {
          window.PORTFOLIO_BG_THREE.setScroll(self.progress);
        }
      }
    });

    gsap.from(".spotlight-card", {
      opacity: 0,
      y: 26,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: "#spotlight-grid", start: "top 85%", once: true }
    });

    gsap.utils.toArray(".exp-bento").forEach((card) => {
      gsap.from(card, {
        opacity: 0,
        y: 24,
        duration: 0.65,
        ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 86%", once: true }
      });
    });

    gsap.from(".skill-bento-card", {
      opacity: 0,
      y: 22,
      duration: 0.55,
      stagger: 0.06,
      ease: "power2.out",
      scrollTrigger: { trigger: "#skills-matrix", start: "top 86%", once: true }
    });

    const navLinks = document.querySelectorAll(".nav-link");
    ["about", "spotlight", "experience", "projects", "pipeline"].forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: "top 45%",
        end: "bottom 45%",
        onToggle(self) {
          if (self.isActive) {
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        }
      });
    });
  }
})();
