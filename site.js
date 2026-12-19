/* ==========================================================================
   Jay Magayanes Portfolio — Static GitHub Pages Script
   Mobile navigation, workflow diagrams, category filters, lightbox, back-to-top
   ========================================================================== */

(() => {
  "use strict";

  /* 1. Mobile Navigation Drawer */
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.classList.toggle("is-open", !expanded);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("is-open");
        navToggle.focus();
      }
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (siteNav.classList.contains("is-open")) {
          navToggle.setAttribute("aria-expanded", "false");
          siteNav.classList.remove("is-open");
        }
      });
    });
  }

  /* 2. Accessible Data-Flow Diagrams from data-flow="Step 1|Step 2|Step 3" */
  document.querySelectorAll("[data-flow]").forEach((container) => {
    const steps = container.dataset.flow
      .split("|")
      .map((step) => step.trim())
      .filter(Boolean);

    if (!steps.length) return;

    container.classList.add("flow");
    container.setAttribute("role", "img");
    container.setAttribute("aria-label", `Workflow: ${steps.join(", then ")}`);
    container.innerHTML = "";

    steps.forEach((step, index) => {
      const node = document.createElement("span");
      node.className = "flow-node";
      node.textContent = step;
      container.appendChild(node);

      if (index < steps.length - 1) {
        const arrow = document.createElement("span");
        arrow.className = "flow-arrow";
        arrow.setAttribute("aria-hidden", "true");
        container.appendChild(arrow);
      }
    });
  });

  /* 3. Project Category Filtering */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const filterCards = document.querySelectorAll("[data-category]");

  if (filterButtons.length && filterCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const target = button.dataset.filter;

        filterButtons.forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn === button));
        });

        filterCards.forEach((card) => {
          const categories = (card.dataset.category || "").split(/\s+/);
          const match = target === "all" || categories.includes(target);
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* 4. Accessible Screenshot Lightbox */
  const shotTriggers = document.querySelectorAll("[data-lightbox-src]");
  if (shotTriggers.length) {
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Expanded project screenshot");
    dialog.innerHTML = `
      <div class="lightbox-bar">
        <p class="lightbox-caption"></p>
        <button type="button" class="lightbox-close">Close &times;</button>
      </div>
      <img class="lightbox-img" src="" alt="">
    `;
    document.body.appendChild(dialog);

    const lbImg = dialog.querySelector(".lightbox-img");
    const lbCaption = dialog.querySelector(".lightbox-caption");
    const lbClose = dialog.querySelector(".lightbox-close");
    let lastTrigger = null;

    const closeDialog = () => {
      if (dialog.open) dialog.close();
      if (lastTrigger) lastTrigger.focus();
    };

    shotTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lastTrigger = trigger;
        lbImg.src = trigger.dataset.lightboxSrc;
        lbImg.alt = trigger.dataset.lightboxAlt || "Project screenshot";
        lbCaption.textContent = trigger.dataset.lightboxAlt || "";
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
          lbClose.focus();
        }
      });
    });

    lbClose.addEventListener("click", closeDialog);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", () => {
      lbImg.removeAttribute("src");
    });
  }

  /* 5. Back-to-Top Button */
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const toggleVisibility = () => {
      backToTop.classList.toggle("is-visible", window.scrollY > 420);
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();

    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0 });
    });
  }
})();
