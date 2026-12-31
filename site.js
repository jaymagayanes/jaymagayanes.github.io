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
      const isGalleryTrigger =
        showcaseMedia.hasAttribute("data-lightbox-gallery") ||
        Boolean(showcaseMedia.closest("[data-gallery]"));
      if (!isGalleryTrigger) {
        showcaseMedia.setAttribute("aria-disabled", "true");
        if (showcaseMedia.tagName === "BUTTON") {
          showcaseMedia.disabled = true;
        }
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
      if (!shotTrigger.closest("[data-gallery]")) {
        shotTrigger.setAttribute("aria-disabled", "true");
        if (shotTrigger.tagName === "BUTTON") {
          shotTrigger.disabled = true;
        }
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

  /* 5. Accessible Screenshot Lightbox with Slideshow, Swipe, Zoom & Pan */
  const PROJECT_GALLERIES = {
    invoice: [
      { src: "images/projects/invoice/01.png", caption: "01 Main workflow" },
      { src: "images/projects/invoice/02.png", caption: "02 Upload form" },
      { src: "images/projects/invoice/03.png", caption: "03 Normal invoice" },
      { src: "images/projects/invoice/04.png", caption: "04 Duplicate" },
      { src: "images/projects/invoice/05.png", caption: "05 Wrong total" },
      { src: "images/projects/invoice/06.png", caption: "06 Missing invoice number" },
      { src: "images/projects/invoice/07.png", caption: "07 Error handling" }
    ],
    inquiry: [
      { src: "images/projects/inquiry/01.png", caption: "01 A message comes in" },
      { src: "images/projects/inquiry/02.png", caption: "02 Duplicate blocked" },
      { src: "images/projects/inquiry/03.png", caption: "03 Bad input rejected" },
      { src: "images/projects/inquiry/04.png", caption: "04 Saved to Google Sheets" },
      { src: "images/projects/inquiry/05.png", caption: "05 Email alert" },
      { src: "images/projects/inquiry/06.png", caption: "06 Full workflow" },
      { src: "images/projects/inquiry/07.png", caption: "07 Error workflow" }
    ],
    leadticket: [
      { src: "images/projects/leadticket/01.png", caption: "01 Request accepted" },
      { src: "images/projects/leadticket/02.png", caption: "02 Duplicate blocked" },
      { src: "images/projects/leadticket/03.png", caption: "03 Bad input rejected" },
      { src: "images/projects/leadticket/04.png", caption: "04 Saved in Supabase" },
      { src: "images/projects/leadticket/05.png", caption: "05 Approval email" },
      { src: "images/projects/leadticket/06.png", caption: "06 Decision saved" },
      { src: "images/projects/leadticket/07.png", caption: "07 Audit log" },
      { src: "images/projects/leadticket/08.png", caption: "08 Full workflow" },
      { src: "images/projects/leadticket/09.png", caption: "09 Error workflow" },
      { src: "images/projects/leadticket/10.png", caption: "10 Timeout sweep" }
    ]
  };

  const shotTriggers = document.querySelectorAll("[data-lightbox-src]");
  if (shotTriggers.length) {
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Expanded image viewer");
    dialog.innerHTML = `
      <div class="lightbox-bar">
        <div class="lightbox-meta">
          <div class="lightbox-heading-row" hidden>
            <p class="lightbox-eyebrow" hidden>Screenshots</p>
            <span class="lightbox-counter" aria-live="polite" hidden></span>
          </div>
          <p class="lightbox-caption"></p>
        </div>
        <div class="lightbox-actions">
          <div class="lightbox-zoom-group" role="group" aria-label="Zoom controls">
            <button type="button" class="lightbox-zoom-btn" data-lb-zoom-out aria-label="Zoom out">&minus;</button>
            <button type="button" class="lightbox-zoom-btn" data-lb-zoom-in aria-label="Zoom in">+</button>
            <button type="button" class="lightbox-zoom-btn" data-lb-zoom-reset aria-label="Reset zoom">Reset</button>
          </div>
          <button type="button" class="lightbox-close" aria-label="Close image viewer">Close &times;</button>
        </div>
      </div>
      <div class="lightbox-stage">
        <button type="button" class="lightbox-arrow lightbox-prev" data-lb-prev aria-label="Previous screenshot" hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <div class="lightbox-viewport">
          <img class="lightbox-img" src="" alt="" draggable="false">
          <div class="lightbox-error" hidden>
            <div class="lightbox-error-card" role="status">
              <p class="lightbox-error-title">Image not available</p>
              <p class="lightbox-error-sub"></p>
            </div>
          </div>
        </div>
        <button type="button" class="lightbox-arrow lightbox-next" data-lb-next aria-label="Next screenshot" hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>
    `;
    document.body.appendChild(dialog);

    const lbHeadingRow = dialog.querySelector(".lightbox-heading-row");
    const lbEyebrow = dialog.querySelector(".lightbox-eyebrow");
    const lbCounter = dialog.querySelector(".lightbox-counter");
    const lbCaption = dialog.querySelector(".lightbox-caption");
    const lbZoomOut = dialog.querySelector("[data-lb-zoom-out]");
    const lbZoomIn = dialog.querySelector("[data-lb-zoom-in]");
    const lbZoomReset = dialog.querySelector("[data-lb-zoom-reset]");
    const lbClose = dialog.querySelector(".lightbox-close");
    const lbPrev = dialog.querySelector("[data-lb-prev]");
    const lbNext = dialog.querySelector("[data-lb-next]");
    const lbStage = dialog.querySelector(".lightbox-stage");
    const lbViewport = dialog.querySelector(".lightbox-viewport");
    const lbImg = dialog.querySelector(".lightbox-img");
    const lbError = dialog.querySelector(".lightbox-error");
    const lbErrorCard = dialog.querySelector(".lightbox-error-card");
    const lbErrorSub = dialog.querySelector(".lightbox-error-sub");

    lbErrorCard.insertBefore(makeIconSvg("image"), lbErrorCard.firstChild);

    const MIN_SCALE = 1;
    const MAX_SCALE = 4;
    const STEP_SCALE = 0.5;
    const DOUBLE_ZOOM_SCALE = 2.5;
    const SWIPE_THRESHOLD = 48;

    let lastTrigger = null;
    let currentGallery = [];
    let currentIndex = 0;
    let imageFailed = false;
    let slideToken = 0;

    let scale = 1;
    let tx = 0;
    let ty = 0;

    let isMouseDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTx = 0;
    let dragStartTy = 0;
    let dragMoved = false;
    let suppressBackdropClick = false;

    let isPinching = false;
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let pinchStartTx = 0;
    let pinchStartTy = 0;
    let pinchStartMidX = 0;
    let pinchStartMidY = 0;

    let isTouchPanning = false;
    let isTouchSwiping = false;
    let blockSwipeUntilEnd = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastX = 0;
    let touchLastY = 0;
    let touchStartTime = 0;
    let touchMoved = false;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    const clampScale = (value) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

    const getViewportCenterOffset = (clientX, clientY) => {
      const rect = lbViewport.getBoundingClientRect();
      return {
        x: clientX - rect.left - rect.width / 2,
        y: clientY - rect.top - rect.height / 2
      };
    };

    const getFitSize = () => {
      const styles = window.getComputedStyle(lbViewport);
      const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
      const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
      const maxW = Math.max(1, lbViewport.clientWidth - padX);
      const maxH = Math.max(1, lbViewport.clientHeight - padY);

      const natW = lbImg.naturalWidth;
      const natH = lbImg.naturalHeight;
      if (natW > 0 && natH > 0) {
        const fitRatio = Math.min(maxW / natW, maxH / natH, 1);
        const w = lbImg.offsetWidth || natW * fitRatio;
        const h = lbImg.offsetHeight || natH * fitRatio;
        return { w, h, maxW, maxH };
      }

      return {
        w: lbImg.offsetWidth || maxW,
        h: lbImg.offsetHeight || maxH,
        maxW,
        maxH
      };
    };

    const clampPan = () => {
      if (scale <= 1.001) {
        scale = 1;
        tx = 0;
        ty = 0;
        return;
      }

      const { w, h, maxW, maxH } = getFitSize();
      const maxTx = Math.max(0, (w * scale - maxW) / 2);
      const maxTy = Math.max(0, (h * scale - maxH) / 2);

      tx = Math.min(maxTx, Math.max(-maxTx, tx));
      ty = Math.min(maxTy, Math.max(-maxTy, ty));
    };

    const updateZoomControls = () => {
      const disableAll = imageFailed;
      const atMin = scale <= MIN_SCALE + 0.001;
      const atMax = scale >= MAX_SCALE - 0.001;
      const active = document.activeElement;

      lbZoomOut.disabled = disableAll || atMin;
      lbZoomIn.disabled = disableAll || atMax;
      lbZoomReset.disabled = disableAll || atMin;
      lbZoomReset.setAttribute(
        "aria-label",
        atMin ? "Reset zoom" : `Reset zoom (${Math.round(scale * 100)}%)`
      );

      if (dialog.open && active && active.disabled && dialog.contains(active)) {
        if (disableAll) {
          lbClose.focus();
        } else if (active === lbZoomIn && !lbZoomOut.disabled) {
          lbZoomOut.focus();
        } else if ((active === lbZoomOut || active === lbZoomReset) && !lbZoomIn.disabled) {
          lbZoomIn.focus();
        } else {
          lbClose.focus();
        }
      }
    };

    const applyTransform = () => {
      clampPan();
      if (scale === 1 && tx === 0 && ty === 0) {
        lbImg.style.transform = "";
      } else {
        lbImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
      }
      lbImg.classList.toggle("is-zoomed", scale > 1.001);
      updateZoomControls();
    };

    const resetZoom = () => {
      scale = 1;
      tx = 0;
      ty = 0;
      isMouseDragging = false;
      isTouchPanning = false;
      isPinching = false;
      lbImg.classList.remove("is-dragging");
      applyTransform();
    };

    const zoomToPoint = (targetScale, clientX, clientY) => {
      if (imageFailed) return;
      const nextScale = clampScale(targetScale);
      if (nextScale <= 1.001) {
        resetZoom();
        return;
      }

      if (typeof clientX === "number" && typeof clientY === "number") {
        const pt = getViewportCenterOffset(clientX, clientY);
        const contentX = (pt.x - tx) / scale;
        const contentY = (pt.y - ty) / scale;
        scale = nextScale;
        tx = pt.x - contentX * scale;
        ty = pt.y - contentY * scale;
      } else {
        const ratio = nextScale / scale;
        scale = nextScale;
        tx *= ratio;
        ty *= ratio;
      }

      applyTransform();
    };

    const lockScroll = () => {
      document.documentElement.classList.add("lightbox-open");
      document.body.classList.add("lightbox-open");
    };

    const unlockScroll = () => {
      document.documentElement.classList.remove("lightbox-open");
      document.body.classList.remove("lightbox-open");
    };

    const closeDialog = () => {
      if (dialog.open) dialog.close();
    };

    const showImageError = (caption) => {
      imageFailed = true;
      lbImg.hidden = true;
      lbError.hidden = false;
      lbErrorSub.textContent = caption || "";
      lbErrorSub.hidden = !caption;
      resetZoom();
    };

    lbImg.addEventListener("load", () => {
      if (!dialog.open || slideToken !== Number(lbImg.dataset.slideToken)) return;
      imageFailed = false;
      lbError.hidden = true;
      lbImg.hidden = false;
      applyTransform();
    });

    lbImg.addEventListener("error", () => {
      if (!dialog.open || slideToken !== Number(lbImg.dataset.slideToken)) return;
      const activeItem = currentGallery[currentIndex];
      showImageError(activeItem ? activeItem.caption : "");
    });

    const renderSlide = (index) => {
      if (!currentGallery.length) return;
      currentIndex = (index + currentGallery.length) % currentGallery.length;
      const item = currentGallery[currentIndex];
      const caption = item.caption || "Screenshot";
      const hasMultiple = currentGallery.length > 1;

      slideToken += 1;
      const myToken = slideToken;
      lbImg.dataset.slideToken = String(myToken);

      imageFailed = false;
      lbError.hidden = true;
      lbImg.hidden = false;
      resetZoom();

      lbCaption.textContent = caption;
      lbImg.alt = caption;
      lbHeadingRow.hidden = !hasMultiple;
      lbEyebrow.hidden = !hasMultiple;
      lbCounter.hidden = !hasMultiple;
      lbPrev.hidden = !hasMultiple;
      lbNext.hidden = !hasMultiple;

      if (hasMultiple) {
        lbCounter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
      }

      if (!item.src) {
        showImageError(caption);
        return;
      }

      lbImg.src = item.src;
      if (lbImg.complete && lbImg.naturalWidth === 0) {
        showImageError(caption);
      } else if (lbImg.complete && lbImg.naturalWidth > 0) {
        applyTransform();
      }
    };

    const getGalleryData = (trigger) => {
      const presetKey = trigger.dataset.lightboxGallery;
      if (presetKey && Array.isArray(PROJECT_GALLERIES[presetKey])) {
        const items = PROJECT_GALLERIES[presetKey];
        const clickedSrc = trigger.dataset.lightboxSrc || "";
        const foundIdx = items.findIndex((item) => item.src === clickedSrc);
        return {
          items,
          startIndex: foundIdx >= 0 ? foundIdx : 0
        };
      }

      const galleryEl = trigger.closest("[data-gallery]");
      if (galleryEl) {
        const galleryName = galleryEl.dataset.gallery;
        const nodes = galleryName
          ? Array.from(document.querySelectorAll(`[data-gallery="${galleryName}"] [data-lightbox-src]`))
          : Array.from(galleryEl.querySelectorAll("[data-lightbox-src]"));

        const items = nodes.map((node) => ({
          src: node.dataset.lightboxSrc || "",
          caption: node.dataset.lightboxAlt || "Screenshot"
        }));
        const startIndex = Math.max(0, nodes.indexOf(trigger));
        return { items, startIndex };
      }

      return {
        items: [
          {
            src: trigger.dataset.lightboxSrc || "",
            caption: trigger.dataset.lightboxAlt || "Image"
          }
        ],
        startIndex: 0
      };
    };

    shotTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const hasGallery =
          trigger.hasAttribute("data-lightbox-gallery") ||
          Boolean(trigger.closest("[data-gallery]"));

        if (
          !hasGallery &&
          (trigger.classList.contains("is-missing") ||
            trigger.getAttribute("aria-disabled") === "true" ||
            trigger.disabled)
        ) {
          return;
        }

        const { items, startIndex } = getGalleryData(trigger);
        if (!items.length) return;

        lastTrigger = trigger;
        currentGallery = items;
        lastTapTime = 0;
        suppressBackdropClick = false;

        if (typeof dialog.showModal === "function") {
          dialog.showModal();
          lockScroll();
          renderSlide(startIndex);
          lbClose.focus();
        }
      });
    });

    lbPrev.addEventListener("click", () => renderSlide(currentIndex - 1));
    lbNext.addEventListener("click", () => renderSlide(currentIndex + 1));
    lbZoomIn.addEventListener("click", () => zoomToPoint(scale + STEP_SCALE));
    lbZoomOut.addEventListener("click", () => zoomToPoint(scale - STEP_SCALE));
    lbZoomReset.addEventListener("click", resetZoom);
    lbClose.addEventListener("click", closeDialog);

    /* Close on dark background click (suppressed after drag/pan/swipe) */
    dialog.addEventListener("click", (event) => {
      if (suppressBackdropClick) {
        suppressBackdropClick = false;
        return;
      }
      const target = event.target;
      if (
        target === dialog ||
        target === lbStage ||
        target === lbViewport ||
        target === lbError
      ) {
        closeDialog();
      }
    });

    /* Mouse wheel zoom around pointer */
    lbViewport.addEventListener(
      "wheel",
      (event) => {
        if (!dialog.open || imageFailed) return;
        event.preventDefault();
        const factor = event.deltaY < 0 ? 1.2 : 1 / 1.2;
        zoomToPoint(scale * factor, event.clientX, event.clientY);
      },
      { passive: false }
    );

    /* Double-click zoom on computers */
    lbViewport.addEventListener("dblclick", (event) => {
      if (!dialog.open || imageFailed) return;
      if (event.target.closest("button, .lightbox-error-card")) return;
      event.preventDefault();
      if (scale > 1.05) {
        resetZoom();
      } else {
        zoomToPoint(DOUBLE_ZOOM_SCALE, event.clientX, event.clientY);
      }
    });

    /* Mouse drag-to-pan when zoomed */
    lbImg.addEventListener("mousedown", (event) => {
      if (event.button !== 0 || scale <= 1.001 || imageFailed) return;
      event.preventDefault();
      isMouseDragging = true;
      dragMoved = false;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragStartTx = tx;
      dragStartTy = ty;
      lbImg.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (event) => {
      if (!isMouseDragging) return;
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragMoved = true;
      }
      tx = dragStartTx + dx;
      ty = dragStartTy + dy;
      applyTransform();
    });

    window.addEventListener("mouseup", () => {
      if (!isMouseDragging) return;
      isMouseDragging = false;
      lbImg.classList.remove("is-dragging");
      if (dragMoved) {
        suppressBackdropClick = true;
        window.setTimeout(() => {
          suppressBackdropClick = false;
        }, 0);
      }
    });

    /* Touch gestures: pinch zoom, pan when zoomed, swipe when fit, double-tap zoom */
    lbViewport.addEventListener(
      "touchstart",
      (event) => {
        if (!dialog.open) return;

        if (event.touches.length === 2) {
          if (imageFailed) return;
          event.preventDefault();
          const t1 = event.touches[0];
          const t2 = event.touches[1];
          const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          const mid = getViewportCenterOffset(
            (t1.clientX + t2.clientX) / 2,
            (t1.clientY + t2.clientY) / 2
          );

          isPinching = true;
          isTouchPanning = false;
          isTouchSwiping = false;
          blockSwipeUntilEnd = true;
          pinchStartDist = Math.max(1, dist);
          pinchStartScale = scale;
          pinchStartTx = tx;
          pinchStartTy = ty;
          pinchStartMidX = mid.x;
          pinchStartMidY = mid.y;
          lastTapTime = 0;
          return;
        }

        if (event.touches.length === 1) {
          const touch = event.touches[0];
          touchStartX = touch.clientX;
          touchStartY = touch.clientY;
          touchLastX = touch.clientX;
          touchLastY = touch.clientY;
          touchStartTime = Date.now();
          touchMoved = false;

          if (scale > 1.001 && !imageFailed) {
            isTouchPanning = true;
            isTouchSwiping = false;
            dragStartTx = tx;
            dragStartTy = ty;
            lbImg.classList.add("is-dragging");
          } else {
            isTouchPanning = false;
            isTouchSwiping = !blockSwipeUntilEnd && currentGallery.length > 1;
          }
        }
      },
      { passive: false }
    );

    lbViewport.addEventListener(
      "touchmove",
      (event) => {
        if (!dialog.open) return;

        if (isPinching && event.touches.length >= 2) {
          event.preventDefault();
          const t1 = event.touches[0];
          const t2 = event.touches[1];
          const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          const mid = getViewportCenterOffset(
            (t1.clientX + t2.clientX) / 2,
            (t1.clientY + t2.clientY) / 2
          );
          const nextScale = clampScale(pinchStartScale * (dist / pinchStartDist));
          const contentX = (pinchStartMidX - pinchStartTx) / pinchStartScale;
          const contentY = (pinchStartMidY - pinchStartTy) / pinchStartScale;

          scale = nextScale;
          tx = mid.x - contentX * scale;
          ty = mid.y - contentY * scale;
          applyTransform();
          return;
        }

        if (event.touches.length !== 1) return;
        const touch = event.touches[0];
        touchLastX = touch.clientX;
        touchLastY = touch.clientY;
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;

        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
          touchMoved = true;
        }

        if (isTouchPanning) {
          event.preventDefault();
          tx = dragStartTx + dx;
          ty = dragStartTy + dy;
          applyTransform();
        } else if (isTouchSwiping && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          event.preventDefault();
        }
      },
      { passive: false }
    );

    lbViewport.addEventListener(
      "touchend",
      (event) => {
        if (!dialog.open) return;

        if (isPinching && event.touches.length < 2) {
          isPinching = false;
          if (event.touches.length === 1 && scale > 1.001) {
            const touch = event.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            dragStartTx = tx;
            dragStartTy = ty;
            isTouchPanning = true;
          }
          if (event.touches.length === 0) {
            blockSwipeUntilEnd = false;
          }
          return;
        }

        if (event.touches.length > 0) return;

        const dx = touchLastX - touchStartX;
        const dy = touchLastY - touchStartY;
        const elapsed = Date.now() - touchStartTime;
        const wasPanning = isTouchPanning;
        const wasSwiping = isTouchSwiping;

        isTouchPanning = false;
        isTouchSwiping = false;
        lbImg.classList.remove("is-dragging");

        if (wasPanning && touchMoved) {
          suppressBackdropClick = true;
          window.setTimeout(() => {
            suppressBackdropClick = false;
          }, 120);
        } else if (
          wasSwiping &&
          !blockSwipeUntilEnd &&
          scale <= 1.001 &&
          currentGallery.length > 1 &&
          Math.abs(dx) >= SWIPE_THRESHOLD &&
          Math.abs(dx) > Math.abs(dy) * 1.2
        ) {
          lastTapTime = 0;
          suppressBackdropClick = true;
          window.setTimeout(() => {
            suppressBackdropClick = false;
          }, 120);
          renderSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
          blockSwipeUntilEnd = false;
          return;
        } else if (
          !imageFailed &&
          !blockSwipeUntilEnd &&
          !touchMoved &&
          elapsed < 300 &&
          !event.target.closest("button, .lightbox-error-card")
        ) {
          const now = Date.now();
          const tapDist = Math.hypot(touchStartX - lastTapX, touchStartY - lastTapY);
          if (now - lastTapTime < 320 && tapDist < 30) {
            event.preventDefault();
            lastTapTime = 0;
            if (scale > 1.05) {
              resetZoom();
            } else {
              zoomToPoint(DOUBLE_ZOOM_SCALE, touchStartX, touchStartY);
            }
          } else {
            lastTapTime = now;
            lastTapX = touchStartX;
            lastTapY = touchStartY;
          }
        }

        blockSwipeUntilEnd = false;
      },
      { passive: false }
    );

    lbViewport.addEventListener("touchcancel", () => {
      isPinching = false;
      isTouchPanning = false;
      isTouchSwiping = false;
      blockSwipeUntilEnd = false;
      lbImg.classList.remove("is-dragging");
    });

    /* Keyboard navigation, zoom shortcuts, and focus trap */
    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])")
      ).filter((el) => {
        if (el.hidden || el.disabled) return false;
        return el.getClientRects().length > 0;
      });

    dialog.addEventListener("keydown", (event) => {
      if (!dialog.open) return;

      if (event.key === "Tab") {
        const focusables = getFocusable();
        if (!focusables.length) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialog.contains(active)) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key === "ArrowLeft" && currentGallery.length > 1) {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight" && currentGallery.length > 1) {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      } else if ((event.key === "+" || event.key === "=") && !imageFailed) {
        event.preventDefault();
        zoomToPoint(scale + STEP_SCALE);
      } else if ((event.key === "-" || event.key === "_") && !imageFailed) {
        event.preventDefault();
        zoomToPoint(scale - STEP_SCALE);
      } else if (event.key === "0" && !imageFailed) {
        event.preventDefault();
        resetZoom();
      }
    });

    window.addEventListener("resize", () => {
      if (dialog.open && !imageFailed) {
        applyTransform();
      }
    });

    dialog.addEventListener("close", () => {
      unlockScroll();
      slideToken += 1;
      lbImg.removeAttribute("src");
      lbImg.hidden = false;
      lbError.hidden = true;
      resetZoom();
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
