/* ==========================================================================
   Jay Magayanes Portfolio — Static GitHub Pages Script
   Mobile navigation, workflow diagrams, category filters, lightbox,
   missing-image fallbacks, and back-to-top control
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
        if (siteNav.querySelector('.nav-resume-btn[aria-expanded="true"]')) return;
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

  /* 2. Resilient Missing-Image Fallbacks */
  const makeIconSvg = (type) => {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (type === "badge") {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "9");
      circle.setAttribute("r", "6");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M8.5 14.5 7 22l5-3 5 3-1.5-7.5");
      svg.appendChild(circle);
      svg.appendChild(path);
    } else {
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", "3");
      rect.setAttribute("y", "4");
      rect.setAttribute("width", "18");
      rect.setAttribute("height", "16");
      rect.setAttribute("rx", "2");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M7 15l3.5-3.5 3 3L16 12l2 3");
      svg.appendChild(rect);
      svg.appendChild(path);
    }
    return svg;
  };

  const applyMissingFallback = (img) => {
    if (!img || img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";

    const portraitTrigger = img.closest(".portrait-trigger");
    if (portraitTrigger) {
      portraitTrigger.remove();
      return;
    }

    const contactPhotoWrap = img.closest(".contact-photo-wrap");
    if (contactPhotoWrap) {
      contactPhotoWrap.remove();
      return;
    }

    const showcaseMedia = img.closest(".showcase-media, .project-shot-btn");
    if (showcaseMedia) {
      img.hidden = true;
      showcaseMedia.classList.add("is-missing");
      showcaseMedia.setAttribute("aria-disabled", "true");
      if (showcaseMedia.tagName === "BUTTON") {
        showcaseMedia.disabled = true;
      }

      if (!showcaseMedia.querySelector(".media-fallback")) {
        const fallback = document.createElement("div");
        fallback.className = "media-fallback";
        fallback.appendChild(makeIconSvg("image"));

        const title = document.createElement("span");
        title.className = "media-fallback-title";
        title.textContent = img.dataset.fallbackTitle || img.alt || "Project preview";
        fallback.appendChild(title);

        const sub = document.createElement("span");
        sub.className = "media-fallback-sub";
        sub.textContent = "Preview image unavailable";
        fallback.appendChild(sub);

        showcaseMedia.appendChild(fallback);
      }
      return;
    }

    const shotTrigger = img.closest(".shot-trigger");
    if (shotTrigger) {
      img.hidden = true;
      shotTrigger.classList.add("is-missing");
      shotTrigger.setAttribute("aria-disabled", "true");
      if (shotTrigger.tagName === "BUTTON") {
        shotTrigger.disabled = true;
      }

      if (!shotTrigger.querySelector(".media-fallback")) {
        const fallback = document.createElement("div");
        fallback.className = "media-fallback";
        fallback.appendChild(makeIconSvg("image"));

        const sub = document.createElement("span");
        sub.className = "media-fallback-sub";
        sub.textContent = img.dataset.fallbackTitle || "Screenshot unavailable";
        fallback.appendChild(sub);

        shotTrigger.insertBefore(fallback, shotTrigger.firstChild);
      }
      return;
    }

    const badgeFrame = img.closest(".cert-badge-frame");
    if (badgeFrame) {
      img.hidden = true;
      badgeFrame.classList.add("is-missing");

      if (!badgeFrame.querySelector(".cert-badge-fallback")) {
        const fallback = document.createElement("div");
        fallback.className = "cert-badge-fallback";
        fallback.appendChild(makeIconSvg("badge"));

        const label = document.createElement("span");
        label.textContent = img.dataset.fallbackTitle || "Certificate";
        fallback.appendChild(label);

        badgeFrame.appendChild(fallback);
      }
    }
  };

  document.querySelectorAll("img").forEach((img) => {
    if (img.classList.contains("lightbox-img")) return;

    img.addEventListener("error", () => {
      applyMissingFallback(img);
    });

    if (img.complete && img.naturalWidth === 0) {
      applyMissingFallback(img);
    }
  });

  /* 3. Accessible Data-Flow Diagrams from data-flow="Step 1|Step 2|Step 3" */
  document.querySelectorAll("[data-flow]").forEach((container) => {
    const raw = container.dataset.flow || "";
    const steps = raw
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

  /* 4. Project Category Filtering with aria-live Count */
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

  /* 5. Accessible Screenshot Lightbox with Gallery Arrow-Key Navigation */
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

    const closeDialog = () => {
      if (dialog.open) dialog.close();
    };

    lbImg.addEventListener("error", () => {
      if (dialog.open) {
        lbImg.hidden = true;
        lbCaption.textContent = "Preview image unavailable.";
      }
    });

    const renderSlide = (index) => {
      if (!currentGallery.length) return;
      currentIndex = (index + currentGallery.length) % currentGallery.length;
      const activeTrigger = currentGallery[currentIndex];
      const altText = activeTrigger.dataset.lightboxAlt || "Project screenshot";

      lbImg.hidden = false;
      lbImg.src = activeTrigger.dataset.lightboxSrc || "";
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
      const selector = "[data-lightbox-src]:not(.is-missing):not([aria-disabled='true'])";
      if (!galleryEl) return [trigger];

      const galleryName = galleryEl.dataset.gallery;
      if (galleryName) {
        return Array.from(
          document.querySelectorAll(`[data-gallery="${galleryName}"] ${selector}`)
        );
      }

      return Array.from(galleryEl.querySelectorAll(selector));
    };

    shotTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (
          trigger.classList.contains("is-missing") ||
          trigger.getAttribute("aria-disabled") === "true" ||
          trigger.disabled
        ) {
          return;
        }

        lastTrigger = trigger;
        currentGallery = getGalleryItems(trigger);
        if (!currentGallery.length) return;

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
      lbImg.hidden = false;
      currentGallery = [];
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  }

  /* 6. Back-to-Top Button */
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

  /* 7. Mermaid 11.4.1 Diagrams with Exact Text Fallback */
  const mermaidBlocks = Array.from(document.querySelectorAll("pre.mermaid-source"));
  if (mermaidBlocks.length) {
    const showFallbackNote = (block) => {
      const card = block.closest(".diagram-card");
      if (!card || card.querySelector(".diagram-fallback-note")) return;
      const note = document.createElement("p");
      note.className = "diagram-fallback-note";
      note.textContent = "Showing diagram text because the visual chart could not load.";
      card.appendChild(note);
    };

    const renderMermaidBlocks = async () => {
      if (!window.mermaid || typeof window.mermaid.render !== "function") {
        mermaidBlocks.forEach(showFallbackNote);
        return;
      }

      try {
        window.mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "default",
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true
          }
        });
      } catch (_err) {
        mermaidBlocks.forEach(showFallbackNote);
        return;
      }

      for (let i = 0; i < mermaidBlocks.length; i += 1) {
        const block = mermaidBlocks[i];
        const source = (block.textContent || "").trim();
        if (!source) continue;

        try {
          const result = await window.mermaid.render(`mermaid-diagram-${i + 1}`, source);
          const container = block.parentElement;
          if (container && result && result.svg) {
            const temp = document.createElement("div");
            temp.innerHTML = result.svg;
            const svg = temp.querySelector("svg");
            if (svg) {
              block.replaceWith(svg);
              if (typeof result.bindFunctions === "function") {
                result.bindFunctions(container);
              }
            } else {
              showFallbackNote(block);
            }
          } else {
            showFallbackNote(block);
          }
        } catch (_err) {
          showFallbackNote(block);
        }
      }
    };

    const existingScript = document.querySelector('script[data-mermaid-cdn="true"]');
    if (window.mermaid && typeof window.mermaid.render === "function") {
      renderMermaidBlocks();
    } else if (existingScript && existingScript.dataset.failed === "true") {
      mermaidBlocks.forEach(showFallbackNote);
    } else if (existingScript) {
      let handled = false;
      const finish = () => {
        if (handled) return;
        handled = true;
        renderMermaidBlocks();
      };
      existingScript.addEventListener("load", finish, { once: true });
      existingScript.addEventListener("error", () => {
        if (handled) return;
        handled = true;
        mermaidBlocks.forEach(showFallbackNote);
      }, { once: true });
      // Fallback timeout if CDN hangs without firing error
      window.setTimeout(() => {
        if (!handled) {
          handled = true;
          if (window.mermaid && typeof window.mermaid.render === "function") {
            renderMermaidBlocks();
          } else {
            mermaidBlocks.forEach(showFallbackNote);
          }
        }
      }, 6000);
    } else {
      mermaidBlocks.forEach(showFallbackNote);
    }
  }

  /* 8. Résumé Chooser Dropdown */
  const resumeMenus = Array.from(document.querySelectorAll("[data-resume-menu]"));
  if (resumeMenus.length) {
    const closeMenu = (menu, returnFocus = false) => {
      const btn = menu.querySelector(".nav-resume-btn");
      const panel = menu.querySelector(".resume-dropdown");
      if (!btn || !panel) return;
      btn.setAttribute("aria-expanded", "false");
      panel.hidden = true;
      if (returnFocus) btn.focus();
    };

    const openMenu = (menu, focusEdge = null) => {
      resumeMenus.forEach((other) => {
        if (other !== menu) closeMenu(other);
      });
      const btn = menu.querySelector(".nav-resume-btn");
      const panel = menu.querySelector(".resume-dropdown");
      if (!btn || !panel) return;
      btn.setAttribute("aria-expanded", "true");
      panel.hidden = false;

      if (focusEdge) {
        const items = Array.from(panel.querySelectorAll('[role="menuitem"]'));
        if (items.length) {
          (focusEdge === "last" ? items[items.length - 1] : items[0]).focus();
        }
      }
    };

    resumeMenus.forEach((menu) => {
      const btn = menu.querySelector(".nav-resume-btn");
      const panel = menu.querySelector(".resume-dropdown");
      if (!btn || !panel) return;
      const items = Array.from(panel.querySelectorAll('[role="menuitem"]'));

      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        if (isOpen) {
          closeMenu(menu);
        } else {
          openMenu(menu);
        }
      });

      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          openMenu(menu, "first");
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          openMenu(menu, "last");
        } else if (event.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(menu, true);
        }
      });

      panel.addEventListener("keydown", (event) => {
        if (!items.length) return;
        const current = items.indexOf(document.activeElement);

        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(menu, true);
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          items[(current + 1 + items.length) % items.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          items[(current - 1 + items.length) % items.length].focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          items[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          items[items.length - 1].focus();
        }
      });

      items.forEach((item) => {
        item.addEventListener("click", () => {
          closeMenu(menu);
        });
      });

      menu.addEventListener("focusout", (event) => {
        if (btn.getAttribute("aria-expanded") !== "true") return;
        const next = event.relatedTarget;
        if (next && !menu.contains(next)) {
          closeMenu(menu);
        }
      });
    });

    document.addEventListener("click", (event) => {
      resumeMenus.forEach((menu) => {
        if (!menu.contains(event.target)) {
          closeMenu(menu);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      resumeMenus.forEach((menu) => {
        const btn = menu.querySelector(".nav-resume-btn");
        if (btn && btn.getAttribute("aria-expanded") === "true") {
          event.preventDefault();
          closeMenu(menu, true);
        }
      });
    });
  }
})();
