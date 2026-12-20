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

  /* 3. Project Category Filtering with aria-live Count */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const filterCards = document.querySelectorAll("[data-category]");
  const filterStatus = document.querySelector("[data-filter-status]");

  if (filterButtons.length && filterCards.length) {
    const updateFilterStatus = (count) => {
      if (!filterStatus) return;
      const noun = count === 1 ? "project" : "projects";
      filterStatus.textContent = `Showing ${count} ${noun}`;
    };

    updateFilterStatus(filterCards.length);

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const target = button.dataset.filter;
        let visibleCount = 0;

        filterButtons.forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn === button));
        });

        filterCards.forEach((card) => {
          const categories = (card.dataset.category || "").split(/\s+/);
          const match = target === "all" || categories.includes(target);
          card.classList.toggle("is-hidden", !match);
          if (match) visibleCount += 1;
        });

        updateFilterStatus(visibleCount);
      });
    });
  }

  /* 4. Accessible Screenshot Lightbox with Gallery Arrow-Key Navigation */
  const shotTriggers = document.querySelectorAll("[data-lightbox-src]");
  if (shotTriggers.length) {
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Expanded project screenshot");
    dialog.innerHTML = `
      <div class="lightbox-bar">
        <p class="lightbox-caption"></p>
        <div class="lightbox-actions">
          <span class="lightbox-counter" hidden></span>
          <button type="button" class="lightbox-nav-btn" data-lb-prev aria-label="Previous screenshot" hidden>&larr; Prev</button>
          <button type="button" class="lightbox-nav-btn" data-lb-next aria-label="Next screenshot" hidden>Next &rarr;</button>
          <button type="button" class="lightbox-close">Close &times;</button>
        </div>
      </div>
      <img class="lightbox-img" src="" alt="">
    `;
    document.body.appendChild(dialog);

    const lbImg = dialog.querySelector(".lightbox-img");
    const lbCaption = dialog.querySelector(".lightbox-caption");
    const lbCounter = dialog.querySelector(".lightbox-counter");
    const lbPrev = dialog.querySelector("[data-lb-prev]");
    const lbNext = dialog.querySelector("[data-lb-next]");
    const lbClose = dialog.querySelector(".lightbox-close");

    let lastTrigger = null;
    let currentGallery = [];
    let currentIndex = 0;

    const renderSlide = (index) => {
      if (!currentGallery.length) return;
      currentIndex = (index + currentGallery.length) % currentGallery.length;
      const activeTrigger = currentGallery[currentIndex];
      const altText = activeTrigger.dataset.lightboxAlt || "Project screenshot";

      lbImg.src = activeTrigger.dataset.lightboxSrc;
      lbImg.alt = altText;
      lbCaption.textContent = altText;

      const hasMultiple = currentGallery.length > 1;
      lbCounter.hidden = !hasMultiple;
      lbPrev.hidden = !hasMultiple;
      lbNext.hidden = !hasMultiple;
      if (hasMultiple) {
        lbCounter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
      }
    };

    const getGalleryItems = (trigger) => {
      const galleryEl = trigger.closest("[data-gallery]");
      if (!galleryEl) return [trigger];

      const galleryName = galleryEl.dataset.gallery;
      if (galleryName) {
        return Array.from(
          document.querySelectorAll(`[data-gallery="${galleryName}"] [data-lightbox-src]`)
        );
      }

      return Array.from(galleryEl.querySelectorAll("[data-lightbox-src]"));
    };

    const closeDialog = () => {
      if (dialog.open) dialog.close();
    };

    shotTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lastTrigger = trigger;
        currentGallery = getGalleryItems(trigger);
        const startIndex = Math.max(0, currentGallery.indexOf(trigger));
        renderSlide(startIndex);

        if (typeof dialog.showModal === "function") {
          dialog.showModal();
          lbClose.focus();
        }
      });
    });

    lbPrev.addEventListener("click", () => renderSlide(currentIndex - 1));
    lbNext.addEventListener("click", () => renderSlide(currentIndex + 1));
    lbClose.addEventListener("click", closeDialog);

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("keydown", (event) => {
      if (!dialog.open || currentGallery.length <= 1) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      }
    });

    dialog.addEventListener("close", () => {
      lbImg.removeAttribute("src");
      currentGallery = [];
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
      lastTrigger = null;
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