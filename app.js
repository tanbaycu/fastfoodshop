/**
 * app.js - Shared UI, Theme (Light/Dark/System), Custom Select, Scrollbar Autohide,
 * Horizontal Fade Masks, Toasts, Cart & Image Helpers — Món Ngon Express
 */
(function () {
  "use strict";

  const FALLBACK_IMAGE = "images/ui/fallback-food.svg";
  window.MNE_FREE_SHIPPING_THRESHOLD = 200000;
  window.MNE_DELIVERY_FEE = 15000;
  const RECENT_DISHES_KEY = "mne_recent_dishes";

  /* ========================================================================
   * 0. Lazy Overlay Stylesheet Loader (0 post-FCP styleLayout during load)
   * ====================================================================== */
  let overlayCssPromise = null;
  window.ensureOverlayStyles = function () {
    if (window.__mneOverlayCssLoaded) return Promise.resolve();
    if (overlayCssPromise) return overlayCssPromise;

    const existing = document.querySelector(
      'link[rel="stylesheet"][href*="styles-overlays.min.css"], link[rel="stylesheet"][href*="mne-editorial.css"], link[rel="stylesheet"][href*="tailwind.generated.css"]'
    );
    if (existing) {
      window.__mneOverlayCssLoaded = true;
      return Promise.resolve();
    }

    overlayCssPromise = new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.__mneOverlayCssLoaded = true;
        resolve();
      };

      const byId = document.getElementById("mne-overlay-css");
      if (byId) {
        byId.addEventListener("load", finish, { once: true });
        byId.addEventListener("error", finish, { once: true });
        setTimeout(finish, 70);
        return;
      }

      const link = document.createElement("link");
      link.id = "mne-overlay-css";
      link.rel = "stylesheet";
      link.href = "styles-overlays.min.css";
      link.addEventListener("load", finish, { once: true });
      link.addEventListener("error", finish, { once: true });
      document.head.appendChild(link);
      setTimeout(finish, 70);
    });

    return overlayCssPromise;
  };

  (function bindOverlayCssFirstInteraction() {
    const onFirstInteract = () => {
      window.ensureOverlayStyles();
    };
    window.addEventListener("pointerdown", onFirstInteract, { capture: true, passive: true, once: true });
    window.addEventListener("touchstart", onFirstInteract, { capture: true, passive: true, once: true });
    window.addEventListener("keydown", onFirstInteract, { capture: true, passive: true, once: true });
  })();

  /* ========================================================================
   * 1. Theme Manager (M31: Light / Dark / System + 1-frame no-flash swap)
   * ====================================================================== */
  function resolveTheme(pref) {
    if (pref === "dark") return "dark";
    if (pref === "light") return "light";
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyThemeDom(pref, resolved, animateGuard) {
    const root = document.documentElement;
    const isDark = resolved === "dark";
    const needsClass = root.classList.contains("dark") !== isDark;
    const curTheme = root.getAttribute("data-theme");
    const needsTheme = isDark ? curTheme !== "dark" : curTheme !== null;
    const needsPref = root.getAttribute("data-theme-pref") !== pref;
    if (!needsClass && !needsTheme && !needsPref) return;

    if (animateGuard) {
      root.classList.add("theme-switching");
    }
    if (needsClass) {
      root.classList.toggle("dark", isDark);
    }
    if (needsTheme) {
      if (isDark) {
        root.setAttribute("data-theme", "dark");
      } else {
        root.removeAttribute("data-theme");
      }
    }
    if (needsPref) {
      root.setAttribute("data-theme-pref", pref);
    }

    if (animateGuard) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          root.classList.remove("theme-switching");
        });
      });
    }
  }

  function syncThemeControls(pref, resolved) {
    const iconName =
      pref === "system" ? (resolved === "dark" ? "moon" : "sun") : pref === "dark" ? "moon" : "sun";
    const labelMap = {
      light: "Giao diện: Sáng",
      dark: "Giao diện: Tối",
      system: "Giao diện: Hệ thống",
    };

    const pressed = resolved === "dark" ? "true" : "false";
    const nextAriaLabel = labelMap[pref] || "Đổi giao diện Sáng / Tối";
    const nextTextLabel = labelMap[pref] || labelMap.system;

    const updatedBtns = [];
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      if (btn.getAttribute("aria-pressed") !== pressed) {
        btn.setAttribute("aria-pressed", pressed);
      }
      if (btn.getAttribute("aria-label") !== nextAriaLabel) {
        btn.setAttribute("aria-label", nextAriaLabel);
      }
      const label = btn.querySelector("[data-theme-label]");
      if (label && label.textContent !== nextTextLabel) {
        label.textContent = nextTextLabel;
      }
      const iconEl = btn.querySelector("[data-lucide], .mne-ph-icon, svg");
      if (iconEl && iconEl.getAttribute("data-lucide") !== iconName) {
        const replacement = document.createElement("i");
        replacement.setAttribute("data-lucide", iconName);
        replacement.className = "h-4 w-4 shrink-0";
        iconEl.replaceWith(replacement);
        updatedBtns.push(btn);
      }
    });

    document.querySelectorAll("[data-theme-option]").forEach((opt) => {
      const val = opt.getAttribute("data-theme-option");
      const active = val === pref;
      const checked = active ? "true" : "false";
      if (opt.getAttribute("aria-checked") !== checked) {
        opt.setAttribute("aria-checked", checked);
      }
      const check = opt.querySelector("[data-theme-check]");
      if (check && check.classList.contains("opacity-0") !== !active) {
        check.classList.toggle("opacity-0", !active);
      }
    });

    if (window.lucide && updatedBtns.length) {
      window.lucide.createIcons({ nodes: updatedBtns });
    }
  }

  window.MNE_THEME = {
    getPref() {
      try {
        const stored = localStorage.getItem("mne_theme");
        if (stored === "light" || stored === "dark" || stored === "system") {
          return stored;
        }
      } catch {}
      return "system";
    },
    get() {
      return document.documentElement.classList.contains("dark") ||
        document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    },
    set(prefOrMode, silent = false) {
      const pref =
        prefOrMode === "dark" || prefOrMode === "light" || prefOrMode === "system"
          ? prefOrMode
          : "system";
      const resolved = resolveTheme(pref);
      applyThemeDom(pref, resolved, !silent);
      try {
        localStorage.setItem("mne_theme", pref);
      } catch {}
      syncThemeControls(pref, resolved);
      if (!silent) {
        window.dispatchEvent(
          new CustomEvent("mne:theme-changed", {
            detail: { theme: resolved, pref },
          })
        );
      }
      return resolved;
    },
    toggle() {
      const next = this.get() === "dark" ? "light" : "dark";
      return this.set(next, false);
    },
  };

  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (window.MNE_THEME.getPref() === "system") {
        window.MNE_THEME.set("system", false);
      }
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onSystemChange);
    }
  }

  /* ========================================================================
   * 2. Scrollbar Auto-Hide (I18) & Horizontal Scroll Fade Masks (R10)
   * ====================================================================== */
  const scrollTimers = new WeakMap();

  function initScrollbarAutohide() {
    document.addEventListener(
      "scroll",
      (e) => {
        const target =
          e.target === document ? document.documentElement : e.target;
        if (!target || !target.classList) return;
        target.classList.add("is-scrolling");
        const prev = scrollTimers.get(target);
        if (prev) clearTimeout(prev);
        scrollTimers.set(
          target,
          setTimeout(() => {
            target.classList.remove("is-scrolling");
          }, 700)
        );
      },
      true
    );
  }

  window.flashScrollbar = function (el) {
    if (!el || !el.classList) return;
    if (el.scrollHeight <= el.clientHeight + 2) return;
    el.classList.add("is-scrolling");
    const prev = scrollTimers.get(el);
    if (prev) clearTimeout(prev);
    scrollTimers.set(
      el,
      setTimeout(() => {
        el.classList.remove("is-scrolling");
      }, 700)
    );
  };

  const scrollFadeEntries = new Set();
  let scrollFadeRaf = 0;
  let scrollFadeTimer = 0;
  let scrollFadeGlobalBound = false;

  function flushScrollFades() {
    scrollFadeRaf = 0;
    const measurements = [];
    scrollFadeEntries.forEach((entry) => {
      const scroller = entry.scroller;
      if (!scroller.isConnected) {
        scrollFadeEntries.delete(entry);
        return;
      }
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      const scrollLeft = scroller.scrollLeft;
      const canLeft = scrollLeft > 4;
      const canRight = maxScroll > 4 && scrollLeft < maxScroll - 4;
      measurements.push({ entry, canLeft, canRight });
    });

    for (let i = 0; i < measurements.length; i++) {
      const { entry, canLeft, canRight } = measurements[i];
      if (entry.lastLeft === canLeft && entry.lastRight === canRight) continue;
      entry.lastLeft = canLeft;
      entry.lastRight = canRight;
      entry.scroller.style.setProperty("--fade-left", canLeft ? "28px" : "0px");
      entry.scroller.style.setProperty("--fade-right", canRight ? "28px" : "0px");
      if (entry.prevBtn) {
        entry.prevBtn.classList.toggle("hidden", !canLeft);
        entry.prevBtn.style.display = canLeft ? "" : "none";
      }
      if (entry.nextBtn) {
        entry.nextBtn.classList.toggle("hidden", !canRight);
        entry.nextBtn.style.display = canRight ? "" : "none";
      }
    }
  }

  function scheduleScrollFades() {
    if (scrollFadeRaf) return;
    scrollFadeRaf = requestAnimationFrame(flushScrollFades);
  }

  function scheduleScrollFadesDeferred(delayMs) {
    if (scrollFadeTimer) clearTimeout(scrollFadeTimer);
    const wait = typeof delayMs === "number" ? delayMs : 1200;
    scrollFadeTimer = setTimeout(() => {
      scrollFadeTimer = 0;
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => scheduleScrollFades(), { timeout: 2000 });
      } else {
        scheduleScrollFades();
      }
    }, wait);
  }

  window.initScrollFades = function (root = document) {
    let added = false;
    root.querySelectorAll("[data-scroll-fade]").forEach((scroller) => {
      if (scroller.dataset.fadeBound === "1") return;
      scroller.dataset.fadeBound = "1";
      scroller.classList.add("ui-scroll-fade");

      const wrap = scroller.closest("[data-scroll-wrap]") || scroller.parentElement;
      const prevBtn = wrap ? wrap.querySelector("[data-scroll-prev]") : null;
      const nextBtn = wrap ? wrap.querySelector("[data-scroll-next]") : null;

      scrollFadeEntries.add({
        scroller,
        prevBtn,
        nextBtn,
        lastLeft: null,
        lastRight: null,
      });
      added = true;

      scroller.addEventListener("scroll", scheduleScrollFades, { passive: true });
      if (typeof ResizeObserver !== "undefined") {
        let firstObs = true;
        new ResizeObserver(() => {
          if (firstObs) {
            firstObs = false;
            scheduleScrollFadesDeferred(1200);
            return;
          }
          scheduleScrollFadesDeferred(120);
        }).observe(scroller);
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          scroller.scrollBy({ left: -240, behavior: "smooth" });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          scroller.scrollBy({ left: 240, behavior: "smooth" });
        });
      }
    });

    if (added && !scrollFadeGlobalBound) {
      scrollFadeGlobalBound = true;
      window.addEventListener("resize", () => scheduleScrollFadesDeferred(120), { passive: true });
      window.addEventListener("load", () => scheduleScrollFadesDeferred(1200), { passive: true });
    }

    if (added) scheduleScrollFadesDeferred(1200);
  };

  /* ========================================================================
   * 3. Accessible Custom Select (choice-controls.md + overlay.md)
   *    Upgrades <select data-custom-select> into a clean styled combobox/listbox
   *    synced 2-way with the underlying <select> so existing page scripts work.
   * ====================================================================== */
  let activeSelectClose = null;

  window.initCustomSelects = function (root = document) {
    root.querySelectorAll("select[data-custom-select]").forEach((selectEl) => {
      if (selectEl.dataset.customSelectBound === "1") return;
      selectEl.dataset.customSelectBound = "1";

      const isFit = selectEl.hasAttribute("data-select-fit");
      const wrapper = document.createElement("div");
      wrapper.className = isFit ? "relative inline-block w-fit" : "relative w-full";
      selectEl.parentNode.insertBefore(wrapper, selectEl);
      wrapper.appendChild(selectEl);
      selectEl.classList.add("sr-only");
      selectEl.setAttribute("tabindex", "-1");
      selectEl.setAttribute("aria-hidden", "true");

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.setAttribute("role", "combobox");
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      if (selectEl.getAttribute("aria-label")) {
        trigger.setAttribute("aria-label", selectEl.getAttribute("aria-label"));
      }
      trigger.className =
        "ui-select-trigger " + (isFit ? "w-fit min-w-[10rem]" : "w-full");

      const labelSpan = document.createElement("span");
      labelSpan.className = "truncate text-left";
      const chevronWrap = document.createElement("span");
      chevronWrap.className = "inline-flex shrink-0 items-center justify-center";
      chevronWrap.setAttribute("aria-hidden", "true");
      chevronWrap.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-select-chevron h-4 w-4 shrink-0 text-muted"><path d="m6 9 6 6 6-6"/></svg>';
      trigger.appendChild(labelSpan);
      trigger.appendChild(chevronWrap);
      wrapper.appendChild(trigger);

      let popover = null;
      let isOpen = false;
      let highlightedIdx = 0;

      function getSelectedOption() {
        return selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
      }

      function syncTriggerText() {
        const opt = getSelectedOption();
        labelSpan.textContent = opt ? opt.textContent.trim() : "";
        trigger.title = labelSpan.textContent;
      }

      function closePopover(restoreFocus) {
        if (!isOpen || !popover) return;
        isOpen = false;
        trigger.setAttribute("aria-expanded", "false");
        popover.classList.remove("is-open");
        popover.classList.add("is-closing");
        const popRef = popover;
        popover = null;
        if (activeSelectClose === closePopover) activeSelectClose = null;
        setTimeout(() => {
          if (popRef.parentNode) popRef.parentNode.removeChild(popRef);
        }, 120);
        if (restoreFocus) trigger.focus();
      }

      function positionPopover(pop) {
        const rect = trigger.getBoundingClientRect();
        const minW = Math.max(rect.width, isFit ? 200 : rect.width);
        pop.style.minWidth = `${minW}px`;
        pop.style.width = isFit ? "auto" : `${rect.width}px`;
        pop.style.maxWidth = `${Math.min(340, window.innerWidth - 24)}px`;

        const popH = Math.min(pop.scrollHeight || 260, 340);
        const spaceBelow = window.innerHeight - rect.bottom - 12;
        const spaceAbove = rect.top - 12;
        const openUp = spaceBelow < popH && spaceAbove > spaceBelow;

        let left = rect.left;
        if (left + minW > window.innerWidth - 12) {
          left = Math.max(12, window.innerWidth - minW - 12);
        }
        pop.style.left = `${left}px`;

        if (openUp) {
          pop.style.top = "auto";
          pop.style.bottom = `${window.innerHeight - rect.top + 8}px`;
          pop.style.transformOrigin = "bottom left";
        } else {
          pop.style.bottom = "auto";
          pop.style.top = `${rect.bottom + 8}px`;
          pop.style.transformOrigin = "top left";
        }
      }

      function openPopover() {
        if (activeSelectClose && activeSelectClose !== closePopover) {
          activeSelectClose(false);
        }
        isOpen = true;
        activeSelectClose = closePopover;
        trigger.setAttribute("aria-expanded", "true");

        const pop = document.createElement("div");
        pop.className = "ui-select-popover";
        pop.setAttribute("role", "listbox");
        pop.setAttribute("data-lenis-prevent", "");

        const list = document.createElement("div");
        list.className = "ui-select-list";

        const opts = Array.from(selectEl.options);
        highlightedIdx = Math.max(0, selectEl.selectedIndex);

        opts.forEach((opt, idx) => {
          const item = document.createElement("button");
          item.type = "button";
          item.className = "ui-select-option";
          item.setAttribute("role", "option");
          item.setAttribute("data-idx", String(idx));
          const selected = idx === selectEl.selectedIndex;
          item.setAttribute("aria-selected", selected ? "true" : "false");
          if (idx === highlightedIdx) item.setAttribute("data-highlighted", "true");

          item.innerHTML =
            `<span class="min-w-0 flex-1 text-pretty">${window.escapeHtml(opt.textContent.trim())}</span>` +
            (selected
              ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 shrink-0 text-primary" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
              : "");

          item.addEventListener("mouseenter", () => {
            highlightedIdx = idx;
            list.querySelectorAll(".ui-select-option").forEach((el, i) => {
              el.setAttribute("data-highlighted", i === idx ? "true" : "false");
            });
          });

          item.addEventListener("click", (e) => {
            e.stopPropagation();
            if (selectEl.selectedIndex !== idx) {
              selectEl.selectedIndex = idx;
              selectEl.value = opt.value;
              syncTriggerText();
              selectEl.dispatchEvent(new Event("change", { bubbles: true }));
            }
            closePopover(true);
          });

          list.appendChild(item);
        });

        pop.appendChild(list);
        document.body.appendChild(pop);
        popover = pop;

        if (window.lucide) window.lucide.createIcons({ nodes: [pop] });
        positionPopover(pop);

        requestAnimationFrame(() => {
          if (popover !== pop) return;
          pop.classList.add("is-open");
          const activeItem = list.querySelector('[aria-selected="true"]');
          if (activeItem) activeItem.scrollIntoView({ block: "nearest" });
          window.flashScrollbar(list);
        });
      }

      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isOpen) closePopover(true);
        else openPopover();
      });

      trigger.addEventListener("keydown", (e) => {
        if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          openPopover();
          return;
        }
        if (!isOpen || !popover) return;
        const items = popover.querySelectorAll(".ui-select-option");
        if (!items.length) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closePopover(true);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          highlightedIdx = (highlightedIdx + 1) % items.length;
          items.forEach((el, i) => el.setAttribute("data-highlighted", i === highlightedIdx ? "true" : "false"));
          items[highlightedIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          highlightedIdx = (highlightedIdx - 1 + items.length) % items.length;
          items.forEach((el, i) => el.setAttribute("data-highlighted", i === highlightedIdx ? "true" : "false"));
          items[highlightedIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          items[highlightedIdx].click();
        }
      });

      selectEl.addEventListener("change", syncTriggerText);
      syncTriggerText();
    });

    if (!document.body.dataset.customSelectGlobalBound) {
      document.body.dataset.customSelectGlobalBound = "1";
      document.addEventListener("click", (e) => {
        if (activeSelectClose && !e.target.closest(".ui-select-popover, .ui-select-trigger")) {
          activeSelectClose(false);
        }
      });
      window.addEventListener(
        "scroll",
        () => {
          if (activeSelectClose) activeSelectClose(false);
        },
        { passive: true }
      );
      window.addEventListener("resize", () => {
        if (activeSelectClose) activeSelectClose(false);
      });
    }
  };

  /* ========================================================================
   * 4. Recent Dishes, Safe Escaping, Currency & Vouchers
   * ====================================================================== */
  window.MNE_RECENT = {
    get() {
      try {
        const list = JSON.parse(localStorage.getItem(RECENT_DISHES_KEY) || "[]");
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    add(id) {
      if (!id) return [];
      const next = [
        String(id),
        ...this.get().filter((existing) => existing !== String(id)),
      ].slice(0, 6);
      try {
        localStorage.setItem(RECENT_DISHES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    },
  };

  window.escapeHtml = function (value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  window.getDeliveryFee = function (subtotal, deliveryMethod = "delivery") {
    if (deliveryMethod !== "delivery") return 0;
    return Number(subtotal) >= window.MNE_FREE_SHIPPING_THRESHOLD
      ? 0
      : window.MNE_DELIVERY_FEE;
  };

  window.MNE_VOUCHERS = {
    WELCOME10: { name: "Chào mừng (-10%)", discount: 0.1, type: "percent" },
    FREESHIP: { name: "Miễn phí giao hàng", discount: 15000, type: "freeship" },
    SALE20: { name: "Giảm 20%", discount: 0.2, type: "percent" },
    GIAM10: { name: "Giảm 10%", discount: 0.1, type: "percent" },
    GIAM20: { name: "Giảm 20%", discount: 0.2, type: "percent" },
    GIAMGIA30K: { name: "Giảm 30K", discount: 30000, type: "fixed" },
    "12A4": { name: "Giảm 43%", discount: 0.43, type: "percent" },
  };

  window.calculateVoucherDiscount = function (
    rawCode,
    subtotal,
    deliveryMethod = "delivery"
  ) {
    const code = String(rawCode || "").trim().toUpperCase();
    const promoInfo = window.MNE_VOUCHERS[code];
    if (!promoInfo) {
      return { valid: false, code, promoInfo: null, discountAmount: 0 };
    }

    let discountAmount = 0;
    if (promoInfo.type === "percent") {
      discountAmount = Math.round(subtotal * promoInfo.discount);
    } else if (promoInfo.type === "freeship") {
      discountAmount = window.getDeliveryFee(subtotal, deliveryMethod);
    } else {
      discountAmount = promoInfo.discount;
    }

    return { valid: true, code, promoInfo, discountAmount };
  };

  window.formatCurrency = function (amount) {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    })
      .format(Number(amount) || 0)
      .replace(/\s₫/, "₫");
  };

  window.getCategoryName = function (categoryCode) {
    const categories = {
      com: "Cơm & Cơm tấm",
      pho: "Phở & Bún",
      "banh-mi": "Bánh mì",
      "mon-an-nhanh": "Món ăn nhanh",
      "do-uong": "Đồ uống",
      "trang-mieng": "Tráng miệng",
      "gia-vi": "Gia vị độc quyền",
      "so-che": "Thực phẩm sơ chế",
      "do-kho": "Đồ khô & Đóng hộp",
      "qua-tang": "Dụng cụ & Quà tặng",
      all: "Tất cả món ăn",
    };
    return categories[categoryCode] || categoryCode || "Món ăn";
  };

  /* ========================================================================
   * 5. Cart Engine (Preserved 100%)
   * ====================================================================== */
  let prevCartTotalCount = null;
  window.updateCartCount = function () {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("cart")) || [];
      if (!Array.isArray(cart)) cart = [];
    } catch {
      cart = [];
    }
    const totalItems = cart.reduce(
      (sum, item) => sum + Math.max(1, Number(item && item.quantity) || 1),
      0
    );

    const badges = new Set([
      document.getElementById("cart-count"),
      ...document.querySelectorAll("[data-cart-badge]"),
    ]);

    const shouldPop =
      prevCartTotalCount !== null && totalItems > prevCartTotalCount;
    prevCartTotalCount = totalItems;

    badges.forEach((badge) => {
      if (!badge) return;
      badge.textContent = totalItems > 99 ? "99+" : String(totalItems);
      if (totalItems === 0) {
        badge.classList.add("hidden");
      } else {
        badge.classList.remove("hidden");
        if (shouldPop) {
          badge.classList.remove("mne-badge-pop");
          void badge.offsetWidth;
          badge.classList.add("mne-badge-pop");
          setTimeout(() => badge.classList.remove("mne-badge-pop"), 260);
        }
      }
    });

    window.dispatchEvent(
      new CustomEvent("mne:cart-synced", { detail: { totalItems } })
    );
  };

  function getExtrasKey(extras) {
    if (!Array.isArray(extras) || extras.length === 0) return "";
    return extras
      .map((e) =>
        typeof e === "object" && e !== null ? e.name || "" : String(e || "")
      )
      .filter(Boolean)
      .sort()
      .join("|");
  }

  window.MNE_CART = {
    get() {
      let cart = [];
      try {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
        if (!Array.isArray(cart)) cart = [];
      } catch {
        cart = [];
      }
      const catalog = {
        ...(window.products || {}),
        ...(window.shopProducts || {}),
      };
      return cart.map((raw) => {
        const matched = catalog[raw.id];
        const qty = Math.max(1, Number(raw.quantity) || 1);
        const unitPrice =
          Number(raw.price) || (matched ? Number(matched.price) || 0 : 0);
        return {
          ...raw,
          image: raw.image || (matched && matched.image) || FALLBACK_IMAGE,
          category: raw.category || (matched && matched.category) || "",
          size: raw.size || "Thường",
          extras: Array.isArray(raw.extras) ? raw.extras : [],
          notes: String(raw.notes || "").trim(),
          quantity: qty,
          price: unitPrice,
          basePrice:
            Number(raw.basePrice) ||
            (matched ? Number(matched.price) || unitPrice : unitPrice),
          totalPrice: unitPrice * qty,
        };
      });
    },
    save(cart) {
      const normalized = Array.isArray(cart)
        ? cart.map((item) => {
            const qty = Math.max(1, Number(item.quantity) || 1);
            const price = Number(item.price) || 0;
            return {
              ...item,
              quantity: qty,
              price,
              totalPrice: price * qty,
            };
          })
        : [];
      const payload = JSON.stringify(normalized);
      try {
        localStorage.setItem("cart", payload);
      } catch (_quotaErr) {
        try {
          const evictCandidates = [
            "mne_recent_searches",
            RECENT_DISHES_KEY,
            "mne_newsletter_emails",
          ];
          for (const key of evictCandidates) {
            if (localStorage.getItem(key) !== null) {
              localStorage.removeItem(key);
              break;
            }
          }
          localStorage.setItem("cart", payload);
        } catch {}
      }
      window.updateCartCount();
      window.dispatchEvent(
        new CustomEvent("mne:cart-updated", { detail: { cart: normalized } })
      );
      return normalized;
    },
    add(entry) {
      if (!entry || !entry.id) return this.get();
      const cart = this.get();
      const size = String(entry.size || "Thường").trim() || "Thường";
      const extras = Array.isArray(entry.extras) ? entry.extras : [];
      const extrasKey = getExtrasKey(extras);
      const notes = String(entry.notes || "").trim();
      const qty = Math.max(1, parseInt(entry.quantity, 10) || 1);
      const unitPrice = Number(entry.price) || 0;

      const idx = cart.findIndex(
        (item) =>
          item.id === entry.id &&
          String(item.size || "Thường").trim() === size &&
          getExtrasKey(item.extras) === extrasKey &&
          String(item.notes || "").trim() === notes
      );

      if (idx !== -1) {
        cart[idx].quantity += qty;
        cart[idx].totalPrice = cart[idx].price * cart[idx].quantity;
      } else {
        cart.push({
          id: String(entry.id),
          name: String(entry.name || entry.id),
          price: unitPrice,
          basePrice: Number(entry.basePrice) || unitPrice,
          image: entry.image || FALLBACK_IMAGE,
          category: entry.category || "",
          size,
          extras,
          notes,
          quantity: qty,
          totalPrice: unitPrice * qty,
        });
      }
      return this.save(cart);
    },
    updateQty(index, delta) {
      const cart = this.get();
      if (index < 0 || index >= cart.length) return cart;
      const nextQty = (Number(cart[index].quantity) || 1) + Number(delta || 0);
      if (nextQty <= 0) {
        cart.splice(index, 1);
      } else {
        cart[index].quantity = nextQty;
        cart[index].totalPrice = cart[index].price * nextQty;
      }
      return this.save(cart);
    },
    remove(index) {
      const cart = this.get();
      if (index >= 0 && index < cart.length) {
        cart.splice(index, 1);
      }
      return this.save(cart);
    },
    subtotal(cart) {
      const list = Array.isArray(cart) ? cart : this.get();
      return list.reduce(
        (sum, item) =>
          sum +
          (Number(item.price) || 0) * Math.max(1, Number(item.quantity) || 1),
        0
      );
    },
  };

  /* ========================================================================
   * 6. Toast System (overlay.md: live region mounted on load, max 3,
   *    300ms ease-out in / 200ms ease-in out, bottom-right desktop / top mobile)
   * ====================================================================== */
  const MNE_TOAST_MAX = 3;
  let toastStack = [];

  const TOAST_CSS = `
#mne-toast-region{position:fixed;z-index:120;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);width:min(calc(100vw - 24px),400px);display:flex;flex-direction:column;align-items:stretch;gap:8px;pointer-events:none;max-width:none;bottom:auto;right:auto}
@media (min-width:768px){#mne-toast-region{top:auto;left:auto;transform:none;right:24px;bottom:24px;width:380px;flex-direction:column-reverse}}
#mne-toast-region .tst{--tc:#2fbf71;pointer-events:auto;position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;min-width:0;max-width:none;width:100%;padding:10px 10px 10px 10px;border-radius:22px;background:#17171a;color:#f5f1ea;border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 40px -16px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.18);overflow:hidden;opacity:0;transform:translateY(-14px) scale(.96);transition:transform .45s cubic-bezier(.22,1.3,.36,1),opacity .25s ease;touch-action:pan-y;font-family:var(--app-font)}
@media (min-width:768px){#mne-toast-region .tst{transform:translateY(14px) scale(.96)}}
#mne-toast-region .tst.is-in{opacity:1;transform:none}
#mne-toast-region .tst.is-out{opacity:0;transform:scale(.92);transition:transform .22s ease-in,opacity .2s ease-in}
.tst-ico{position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:14px;background:color-mix(in srgb,var(--tc) 18%,transparent);color:var(--tc);flex-shrink:0}
.tst-ico svg{width:20px;height:20px}
.tst-ico:after{content:"";position:absolute;inset:-3px;border-radius:17px;border:1.5px solid var(--tc);opacity:0;animation:tst-ring .9s ease-out .15s}
@keyframes tst-ring{0%{opacity:.7;transform:scale(.85)}100%{opacity:0;transform:scale(1.25)}}
.tst-body{min-width:0}
.tst-title{font-family:var(--ed-serif,Georgia,serif);font-size:1.02rem;line-height:1.25;letter-spacing:-.01em;color:#fff;overflow-wrap:anywhere}
.tst-desc{margin-top:2px;font-size:.8rem;line-height:1.4;color:rgba(245,241,234,.68);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tst-x{display:grid;place-items:center;width:32px;height:32px;border-radius:999px;color:rgba(245,241,234,.6);transition:background-color .2s,color .2s}
.tst-x:hover{background:rgba(255,255,255,.1);color:#fff}
.tst-x svg{width:14px;height:14px}
.tst-bar{position:absolute;left:14px;right:14px;bottom:0;height:2px;border-radius:2px;background:var(--tc);transform-origin:left;opacity:.85}
.tst.is-paused .tst-bar{animation-play-state:paused!important}
@keyframes tst-drain{from{transform:scaleX(1)}to{transform:scaleX(0)}}
html.dark #mne-toast-region .tst,html[data-theme=dark] #mne-toast-region .tst{background:#f5f1ea;color:#1d1d1f;border-color:rgba(0,0,0,.06)}
html.dark .tst-title,html[data-theme=dark] .tst-title{color:#1d1d1f}
html.dark .tst-desc,html[data-theme=dark] .tst-desc{color:rgba(29,29,31,.66)}
html.dark .tst-x,html[data-theme=dark] .tst-x{color:rgba(29,29,31,.55)}
@media (prefers-reduced-motion:reduce){#mne-toast-region .tst{transition:opacity .2s}.tst-ico:after{display:none}}
`;

  function ensureToastRegion() {
    if (!document.getElementById("mne-toast-css")) {
      const st = document.createElement("style");
      st.id = "mne-toast-css";
      st.textContent = TOAST_CSS;
      document.head.appendChild(st);
    }
    let region = document.getElementById("mne-toast-region");
    if (!region) {
      region = document.createElement("section");
      region.id = "mne-toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-label", "Thông báo");
      document.body.appendChild(region);
    }
    return region;
  }

  function dismissToastItem(entry) {
    if (!entry || entry.closing) return;
    entry.closing = true;
    if (entry.timer) clearTimeout(entry.timer);
    entry.el.classList.remove("is-in");
    entry.el.classList.add("is-out");
    setTimeout(() => {
      if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
      toastStack = toastStack.filter((t) => t !== entry);
    }, 220);
  }

  window.showToast = function (
    titleOrMessage,
    messageArg,
    icon = "check-circle-2",
    type = "success"
  ) {
    if (typeof window.ensureOverlayStyles === "function") {
      window.ensureOverlayStyles();
    }
    const region = ensureToastRegion();
    const hasSeparate = messageArg !== undefined && messageArg !== null && String(messageArg).trim() !== "";
    const title = hasSeparate ? String(titleOrMessage) : String(titleOrMessage || "Đã xong");
    const description = hasSeparate ? String(messageArg) : "";
    const isError = type === "error";
    const isWarning = type === "warning";

    while (toastStack.length >= MNE_TOAST_MAX) {
      dismissToastItem(toastStack[0]);
      toastStack.shift();
    }

    const iconName = isError
      ? "alert-circle"
      : isWarning
        ? "alert-triangle"
        : icon === "check"
          ? "check-circle-2"
          : icon || "check-circle-2";

    const tone = isError ? "#ff5a5f" : isWarning ? "#ffb648" : type === "info" ? "#8fb4ff" : "#2fbf71";
    const svgIcon = window.MNE_ICONS && typeof window.MNE_ICONS.buildSvg === "function"
      ? window.MNE_ICONS.buildSvg(iconName, false)
      : "";
    const duration = isError ? 7000 : type === "success-persistent" ? 5000 : 3600;

    const el = document.createElement("div");
    el.className = "tst";
    el.style.setProperty("--tc", tone);
    el.setAttribute("role", isError ? "alert" : "status");

    el.innerHTML =
      `<span class="tst-ico" aria-hidden="true">${svgIcon}</span>` +
      `<div class="tst-body"><p class="tst-title">${window.escapeHtml(title)}</p>` +
      (description ? `<p class="tst-desc">${window.escapeHtml(description)}</p>` : "") +
      `</div>` +
      `<button type="button" class="tst-x" aria-label="Đóng thông báo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>` +
      `<span class="tst-bar" aria-hidden="true" style="animation:tst-drain ${duration}ms linear forwards"></span>`;

    region.prepend(el);

    const entry = { el, timer: null, closing: false, remaining: duration, started: Date.now() };
    toastStack.push(entry);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.add("is-in"));
    });

    const arm = () => {
      entry.started = Date.now();
      entry.timer = setTimeout(() => dismissToastItem(entry), entry.remaining);
    };
    const pause = () => {
      if (entry.closing || !entry.timer) return;
      clearTimeout(entry.timer);
      entry.timer = null;
      entry.remaining = Math.max(600, entry.remaining - (Date.now() - entry.started));
      el.classList.add("is-paused");
    };
    const resume = () => {
      if (entry.closing || entry.timer) return;
      el.classList.remove("is-paused");
      arm();
    };
    arm();
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.querySelector(".tst-x").addEventListener("click", () => dismissToastItem(entry));

    // Swipe sideways to dismiss (touch + mouse)
    let sx = 0, dx = 0, dragging = false;
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".tst-x")) return;
      dragging = true; sx = e.clientX; dx = 0; pause();
      el.style.transition = "none";
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - sx;
      el.style.transform = `translateX(${dx}px)`;
      el.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / 220));
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      el.style.transition = "";
      if (Math.abs(dx) > 80) {
        el.style.transform = `translateX(${dx > 0 ? 420 : -420}px)`;
        el.style.opacity = "0";
        entry.closing = true;
        if (entry.timer) clearTimeout(entry.timer);
        setTimeout(() => { el.remove(); toastStack = toastStack.filter((t) => t !== entry); }, 260);
      } else {
        el.style.transform = "";
        el.style.opacity = "";
        resume();
      }
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  };

  /* ========================================================================
   * 7. Entry Curtain Controller, Shared Skeleton Builder & Safe Images
   * ====================================================================== */
  window.MNE_SKEL = {
    dishCards(count = 6) {
      const n = Math.max(1, Math.min(12, Number(count) || 6));
      let html = "";
      for (let i = 0; i < n; i++) {
        html += `<article class="mne-skel-dish" aria-hidden="true">
          <div class="mne-skel mne-skel-dish-thumb"></div>
          <div class="mne-skel-dish-body">
            <div class="mne-skel-row">
              <span class="mne-skel mne-skel-pill" style="width:62px;height:20px"></span>
              <span class="mne-skel mne-skel-line" style="width:68px;height:14px"></span>
            </div>
            <span class="mne-skel mne-skel-title" style="width:${i % 2 === 0 ? "82%" : "70%"}"></span>
            <span class="mne-skel mne-skel-line" style="width:94%"></span>
            <div class="mne-skel-row" style="margin-top:auto;padding-top:8px">
              <span class="mne-skel mne-skel-title" style="width:86px;height:22px"></span>
              <span class="mne-skel mne-skel-pill" style="width:74px;height:34px"></span>
            </div>
          </div>
        </article>`;
      }
      return html;
    },
    cartRows(count = 2) {
      let html = "";
      for (let i = 0; i < count; i++) {
        html += `<div class="mne-skel-cart-row" aria-hidden="true">
          <div class="mne-skel mne-skel-cart-photo"></div>
          <div class="min-w-0 flex-1 space-y-2.5">
            <span class="mne-skel mne-skel-title" style="width:68%"></span>
            <span class="mne-skel mne-skel-line" style="width:48%"></span>
            <span class="mne-skel mne-skel-pill" style="width:108px;height:34px;display:block"></span>
          </div>
        </div>`;
      }
      return html;
    },
    receiptLines(count = 3) {
      let html = "";
      for (let i = 0; i < count; i++) {
        html += `<div class="flex items-center justify-between gap-4 py-1.5" aria-hidden="true">
          <span class="mne-skel mne-skel-line" style="width:${54 + (i % 3) * 12}%"></span>
          <span class="mne-skel mne-skel-line" style="width:62px"></span>
        </div>`;
      }
      return html;
    },
    chips(count = 6) {
      const widths = [96, 118, 104, 132, 112, 124];
      let html = "";
      for (let i = 0; i < count; i++) {
        html += `<span class="mne-skel mne-skel-pill" aria-hidden="true" style="display:inline-block;width:${widths[i % widths.length]}px;height:40px"></span>`;
      }
      return html;
    },
    revealChildren(container) {
      if (!container || !container.children) return;
      const delays = [0, 30, 55, 75, 90, 100];
      Array.from(container.children).forEach((el, idx) => {
        el.style.setProperty("--mne-d", `${delays[Math.min(idx, delays.length - 1)]}ms`);
        el.classList.add("mne-skel-reveal");
      });
    },
  };

  function initMapSkeletons() {
    document.querySelectorAll(".mne-map-skel").forEach((box) => {
      if (box.dataset.mapSkelBound === "1") return;
      box.dataset.mapSkelBound = "1";
      const clear = () => box.classList.add("is-map-ready");
      const iframe = box.querySelector("iframe");
      if (iframe) {
        iframe.addEventListener("load", clear, { once: true });
        setTimeout(clear, 1800);
        return;
      }
      const checkTiles = () => {
        if (box.querySelector(".leaflet-tile-loaded")) {
          clear();
          return true;
        }
        return false;
      };
      if (checkTiles()) return;
      if (typeof MutationObserver !== "undefined") {
        const obs = new MutationObserver(() => {
          if (checkTiles()) obs.disconnect();
        });
        obs.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
        setTimeout(() => { obs.disconnect(); clear(); }, 1100);
      } else {
        setTimeout(clear, 900);
      }
    });
  }

  window.initSafeImages = function (root = document) {
    const FRAME_SEL =
      ".skeleton, .image-wrapper, .mne-dish-thumb, .ed-capsule, .hx-snap, .ed-arch, .ed-feature, .ed-dish-photo, .pd-arch, .pd-thumb, .ct-photo, .ck-photo, .qv-photo, .qv-thumb, .rv-photo, .sr-thumb, .au-art";
    const imgs = root.querySelectorAll("img");
    imgs.forEach((img) => {
      const wrapper = img.closest(FRAME_SEL);
      const isTinyIcon =
        img.classList.contains("h-4") ||
        img.classList.contains("h-5") ||
        img.closest("footer .flex.items-center.gap-4");

      const markLoaded = () => {
        img.classList.remove("img-loading");
        img.classList.add("img-loaded");
        if (wrapper) {
          wrapper.classList.remove("skeleton");
          if (wrapper.classList.contains("mne-img-pending")) {
            wrapper.classList.add("is-loaded");
          }
        }
      };

      if (!img.dataset.fallbackBound) {
        img.dataset.fallbackBound = "true";
        img.addEventListener("load", markLoaded);
        img.addEventListener("error", () => {
          if (img.dataset.fallbackApplied) return;
          img.dataset.fallbackApplied = "true";
          img.src = FALLBACK_IMAGE;
          markLoaded();
        });
      }

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else if (!img.dataset.fallbackApplied && img.getAttribute("src")) {
          img.dataset.fallbackApplied = "true";
          img.src = FALLBACK_IMAGE;
          markLoaded();
        }
      } else if (wrapper && !isTinyIcon) {
        wrapper.classList.add("mne-img-pending");
        wrapper.classList.remove("is-loaded");
        img.classList.add("img-loading");
      }
    });
  };

  function showCopySuccessOverlay() {
    const successOverlay = document.getElementById("copy-success");
    if (successOverlay) {
      successOverlay.classList.remove("hidden");
      setTimeout(() => successOverlay.classList.add("hidden"), 1800);
    }
    if (typeof window.showToast === "function") {
      window.showToast("Đã sao chép mã giảm giá");
    }
  }

  function fallbackCopyText(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      if (document.execCommand("copy")) showCopySuccessOverlay();
    } catch {}
    document.body.removeChild(textArea);
  }

  window.copyCode = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showCopySuccessOverlay(),
        () => fallbackCopyText(text)
      );
    } else {
      fallbackCopyText(text);
    }
  };

  window.toggleGiftModal = function () {
    const modal = document.getElementById("gift-tooltip");
    const giftToggle = document.getElementById("gift-toggle");
    if (!modal) return;
    const isHidden = modal.classList.contains("invisible");
    const panel = modal.querySelector(".mne-gift-panel, .transform");

    if (isHidden) {
      const revealGiftModal = () => {
        modal.classList.remove("invisible", "opacity-0", "pointer-events-none");
        modal.setAttribute("aria-hidden", "false");
        if (giftToggle) giftToggle.setAttribute("aria-expanded", "true");
        if (panel) {
          panel.classList.remove("scale-95", "opacity-0");
          panel.classList.add("scale-100", "opacity-100");
        }
        if (window.lenis) window.lenis.stop();
      };
      if (typeof window.ensureOverlayStyles === "function") {
        window.ensureOverlayStyles().then(revealGiftModal);
      } else {
        revealGiftModal();
      }
    } else {
      modal.classList.add("opacity-0", "pointer-events-none");
      modal.setAttribute("aria-hidden", "true");
      if (giftToggle) giftToggle.setAttribute("aria-expanded", "false");
      if (panel) {
        panel.classList.remove("scale-100", "opacity-100");
        panel.classList.add("scale-95", "opacity-0");
      }
      setTimeout(() => modal.classList.add("invisible"), 160);
      if (window.lenis) window.lenis.start();
    }
  };

  function initLenisScroll() {
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    let lenisLoading = false;
    function startLenisInstance() {
      if (window.lenis || typeof window.Lenis === "undefined") return;
      window.lenis = new window.Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      function raf(time) {
        if (window.lenis) {
          window.lenis.raf(time);
          requestAnimationFrame(raf);
        }
      }
      requestAnimationFrame(raf);
    }

    function lazyLoadLenis() {
      if (window.lenis || lenisLoading) return;
      if (typeof window.Lenis !== "undefined") {
        startLenisInstance();
        return;
      }
      lenisLoading = true;
      const script = document.createElement("script");
      script.src = "https://unpkg.com/lenis@1.1.18/dist/lenis.min.js";
      script.async = true;
      script.onload = startLenisInstance;
      script.onerror = () => {
        lenisLoading = false;
      };
      document.head.appendChild(script);
    }

    if (finePointer && !reducedMotion) {
      window.addEventListener("wheel", lazyLoadLenis, { once: true, passive: true });
    }

    document
      .querySelectorAll(".overflow-y-auto, .overflow-auto, #mobile-menu-container, #gift-tooltip")
      .forEach((el) => el.setAttribute("data-lenis-prevent", ""));

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#" || href === "#main-content") return;
      anchor.addEventListener("click", (e) => {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (window.lenis) window.lenis.scrollTo(target, { offset: -72 });
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function initMobileMenu() {
    const mobileMenuButton = document.getElementById("mobile-menu-button");
    const closeMobileMenuButton = document.getElementById("close-mobile-menu");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileMenuContainer = document.getElementById("mobile-menu-container");
    if (!mobileMenu || !mobileMenuContainer) return;

    const openMenu = () => {
      const showMenu = () => {
        mobileMenu.classList.remove("hidden");
        mobileMenu.setAttribute("aria-hidden", "false");
        document.body.classList.add("mne-overlay-open");
        if (window.lenis) window.lenis.stop();
        requestAnimationFrame(() => {
          mobileMenu.classList.add("is-open");
          mobileMenu.classList.remove("opacity-0");
          mobileMenuContainer.classList.remove("-translate-x-full");
        });
      };
      if (typeof window.ensureOverlayStyles === "function") {
        window.ensureOverlayStyles().then(showMenu);
      } else {
        showMenu();
      }
    };

    const closeMenu = () => {
      mobileMenu.classList.remove("is-open");
      mobileMenu.classList.add("opacity-0");
      mobileMenuContainer.classList.add("-translate-x-full");
      mobileMenu.setAttribute("aria-hidden", "true");
      setTimeout(() => {
        mobileMenu.classList.add("hidden");
        document.body.classList.remove("mne-overlay-open");
        if (window.lenis) window.lenis.start();
      }, 360);
    };

    if (mobileMenuButton && !mobileMenuButton.dataset.bound) {
      mobileMenuButton.dataset.bound = "true";
      mobileMenuButton.addEventListener("click", openMenu);
    }

    if (closeMobileMenuButton && !closeMobileMenuButton.dataset.bound) {
      closeMobileMenuButton.dataset.bound = "true";
      closeMobileMenuButton.addEventListener("click", closeMenu);
    }

    if (!mobileMenu.dataset.bound) {
      mobileMenu.dataset.bound = "true";
      mobileMenu.addEventListener("click", (e) => {
        if (e.target === mobileMenu) closeMenu();
      });
    }

    if (!document.body.dataset.mobileMenuEscBound) {
      document.body.dataset.mobileMenuEscBound = "true";
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !mobileMenu.classList.contains("hidden")) {
          closeMenu();
        }
      });
    }
  }

  function initBackToTop() {
    const backToTopButton = document.getElementById("back-to-top");
    if (!backToTopButton || backToTopButton.dataset.bound) return;
    backToTopButton.dataset.bound = "true";

    window.addEventListener(
      "scroll",
      () => {
        const show = window.scrollY > 360;
        backToTopButton.classList.toggle("opacity-0", !show);
        backToTopButton.classList.toggle("invisible", !show);
        backToTopButton.classList.toggle("pointer-events-none", !show);
        backToTopButton.classList.toggle("opacity-100", show);
        backToTopButton.classList.toggle("visible", show);
      },
      { passive: true }
    );

    backToTopButton.addEventListener("click", () => {
      if (window.lenis) window.lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initGiftModalBindings() {
    const giftToggle = document.getElementById("gift-toggle");
    const giftTooltip = document.getElementById("gift-tooltip");

    if (giftToggle && !giftToggle.dataset.bound) {
      giftToggle.dataset.bound = "true";
      giftToggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.toggleGiftModal();
      });
    }

    if (giftTooltip && !giftTooltip.dataset.bound) {
      giftTooltip.dataset.bound = "true";
      const backdrop = giftTooltip.querySelector(".js-gift-backdrop");
      if (backdrop) backdrop.addEventListener("click", () => window.toggleGiftModal());
      giftTooltip.querySelectorAll(".js-gift-close").forEach((el) => {
        el.addEventListener("click", () => window.toggleGiftModal());
      });
      const couponBox = giftTooltip.querySelector("#coupon-box");
      if (couponBox) {
        couponBox.addEventListener("click", () => window.copyCode("12A4"));
        couponBox.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            window.copyCode("12A4");
          }
        });
      }
      if (!document.body.dataset.giftEscBound) {
        document.body.dataset.giftEscBound = "true";
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && !giftTooltip.classList.contains("invisible")) {
            window.toggleGiftModal();
          }
        });
      }
    }
  }

  function initNewsletters() {
    document.querySelectorAll(".js-newsletter-form").forEach((form) => {
      if (form.dataset.bound) return;
      form.dataset.bound = "true";

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (!input) return;
        const email = input.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailPattern.test(email)) {
          window.showToast("Email chưa hợp lệ", "Vui lòng nhập địa chỉ email đúng định dạng.", "alert-circle", "warning");
          input.focus();
          return;
        }

        let saved = [];
        try {
          saved = JSON.parse(localStorage.getItem("mne_newsletter_emails")) || [];
        } catch {
          saved = [];
        }
        if (!saved.includes(email)) {
          saved.push(email);
          try {
            localStorage.setItem("mne_newsletter_emails", JSON.stringify(saved));
          } catch {}
        }

        input.value = "";
        window.showToast("Đã đăng ký nhận ưu đãi", "Mã ưu đãi mới sẽ được gửi về email của bạn.", "check-circle-2", "success");
      });
    });
  }

  /* No-op reveal helper: content is always immediately visible (F23) */
  window.refreshEditorialReveals = function (root = document) {
    root.querySelectorAll("[data-reveal], [data-reveal-group]").forEach((el) => {
      el.classList.add("is-revealed");
    });
  };

  function initHeaderMotion() {
    const header = document.querySelector(".ed-header");
    if (!header || header.dataset.motion) return;
    header.dataset.motion = "1";
    const mqMobile = window.matchMedia("(max-width: 767px)");
    let lastY = window.scrollY, ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 24);
      const hide = mqMobile.matches && y > 140 && y > lastY + 4 && !document.body.classList.contains("mne-overlay-open");
      if (hide) header.classList.add("is-hidden");
      else if (y < lastY - 4 || y < 140) header.classList.remove("is-hidden");
      lastY = y;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });

    const nav = header.querySelector(".ed-nav");
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll(".ed-nav-link"));
    const active = nav.querySelector(".ed-nav-link.is-active");
    const ink = document.createElement("span");
    ink.className = "ed-nav-ink";
    ink.setAttribute("aria-hidden", "true");
    const moveTo = (el, instant) => {
      if (!el) { ink.style.opacity = "0"; return; }
      if (instant) ink.style.transition = "none";
      ink.style.opacity = "1";
      ink.style.width = el.offsetWidth + "px";
      ink.style.transform = `translateX(${el.offsetLeft}px)`;
      if (instant) {
        void ink.offsetWidth;
        ink.style.transition = "";
      }
    };
    const arm = () => {
      if (!nav.offsetWidth) return;
      const firstMount = !ink.isConnected;
      if (firstMount) { nav.prepend(ink); nav.classList.add("has-ink"); }
      moveTo(active, firstMount);
    };
    links.forEach((l) => {
      l.addEventListener("mouseenter", () => {
        arm();
        links.forEach((x) => x.classList.toggle("is-hover", x === l));
        moveTo(l);
      });
    });
    nav.addEventListener("mouseleave", () => {
      links.forEach((x) => x.classList.remove("is-hover"));
      moveTo(active);
    });
    window.addEventListener("resize", () => ink.isConnected && moveTo(active), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(arm));
    else requestAnimationFrame(arm);
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.MNE_THEME.set(window.MNE_THEME.getPref(), true);
    window.updateCartCount();
    initHeaderMotion();
    window.initCustomSelects(document);
    window.initSafeImages(document);
    initMapSkeletons();

    setTimeout(() => {
      initMobileMenu();
      initGiftModalBindings();
    }, 0);

    setTimeout(() => {
      initBackToTop();
      initNewsletters();
      initScrollbarAutohide();
      initLenisScroll();
    }, 32);

    setTimeout(() => {
      window.refreshEditorialReveals(document);
      window.initSafeImages(document);
    }, 48);

    setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => window.initScrollFades(document), { timeout: 2000 });
      } else {
        window.initScrollFades(document);
      }
    }, 1200);
  });

  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    window.addEventListener(
      "load",
      function () {
        setTimeout(function () {
          navigator.serviceWorker.register("/sw.js").catch(function () {});
        }, 5000);
      },
      { once: true }
    );
  }
})();
