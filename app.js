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
    if (animateGuard) {
      root.classList.add("theme-switching");
    }
    root.classList.toggle("dark", resolved === "dark");
    if (resolved === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    root.setAttribute("data-theme-pref", pref);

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

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", resolved === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", labelMap[pref] || "Đổi giao diện Sáng / Tối");
      const label = btn.querySelector("[data-theme-label]");
      if (label) label.textContent = labelMap[pref] || labelMap.system;
      const iconEl = btn.querySelector("[data-lucide], .mne-ph-icon, svg");
      if (iconEl) {
        const replacement = document.createElement("i");
        replacement.setAttribute("data-lucide", iconName);
        replacement.className = "h-4 w-4 shrink-0";
        iconEl.replaceWith(replacement);
      }
    });

    document.querySelectorAll("[data-theme-option]").forEach((opt) => {
      const val = opt.getAttribute("data-theme-option");
      const active = val === pref;
      opt.setAttribute("aria-checked", active ? "true" : "false");
      const check = opt.querySelector("[data-theme-check]");
      if (check) check.classList.toggle("opacity-0", !active);
    });

    if (window.lucide) window.lucide.createIcons();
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

  window.initScrollFades = function (root = document) {
    root.querySelectorAll("[data-scroll-fade]").forEach((scroller) => {
      if (scroller.dataset.fadeBound === "1") return;
      scroller.dataset.fadeBound = "1";
      scroller.classList.add("ui-scroll-fade");

      const wrap = scroller.closest("[data-scroll-wrap]") || scroller.parentElement;
      const prevBtn = wrap ? wrap.querySelector("[data-scroll-prev]") : null;
      const nextBtn = wrap ? wrap.querySelector("[data-scroll-next]") : null;

      const update = () => {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        const canLeft = scroller.scrollLeft > 4;
        const canRight = maxScroll > 4 && scroller.scrollLeft < maxScroll - 4;
        scroller.style.setProperty("--fade-left", canLeft ? "28px" : "0px");
        scroller.style.setProperty("--fade-right", canRight ? "28px" : "0px");
        if (prevBtn) {
          prevBtn.classList.toggle("hidden", !canLeft);
          prevBtn.style.display = canLeft ? "" : "none";
        }
        if (nextBtn) {
          nextBtn.classList.toggle("hidden", !canRight);
          nextBtn.style.display = canRight ? "" : "none";
        }
      };

      scroller.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update, { passive: true });
      window.addEventListener("load", update, { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(update).catch(() => {});
      }
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(update).observe(scroller);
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

      requestAnimationFrame(update);
      setTimeout(update, 250);
    });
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
      if (window.lucide) window.lucide.createIcons({ nodes: [trigger] });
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

  function ensureToastRegion() {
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
    entry.el.classList.remove("is-visible");
    entry.el.classList.add("is-leaving");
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

    const iconColor = isError
      ? "text-error-text"
      : isWarning
        ? "text-warning"
        : type === "info"
          ? "text-muted"
          : "text-success";

    const el = document.createElement("div");
    el.className = "mne-toast-item";
    if (isError) el.setAttribute("role", "alert");

    el.innerHTML =
      `<i data-lucide="${window.escapeHtml(iconName)}" class="h-5 w-5 shrink-0 ${iconColor}" aria-hidden="true"></i>` +
      `<div class="min-w-0 flex-1">` +
      `<p class="text-sm font-medium text-foreground text-pretty">${window.escapeHtml(title)}</p>` +
      (description
        ? `<p class="mt-0.5 text-sm text-muted text-pretty">${window.escapeHtml(description)}</p>`
        : "") +
      `</div>` +
      (isError
        ? `<button type="button" class="mne-toast-close inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-item-hover hover:text-foreground outline-none" aria-label="Đóng thông báo"><i data-lucide="x" class="h-4 w-4"></i></button>`
        : "");

    region.prepend(el);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });

    const entry = { el, timer: null, closing: false };
    toastStack.push(entry);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add("is-visible");
      });
    });

    if (!isError) {
      const duration = type === "success-persistent" ? 5000 : 3800;
      entry.timer = setTimeout(() => dismissToastItem(entry), duration);
      el.addEventListener("mouseenter", () => {
        if (entry.timer) clearTimeout(entry.timer);
      });
      el.addEventListener("mouseleave", () => {
        if (!entry.closing) {
          entry.timer = setTimeout(() => dismissToastItem(entry), 1800);
        }
      });
    } else {
      const closeBtn = el.querySelector(".mne-toast-close");
      if (closeBtn) closeBtn.addEventListener("click", () => dismissToastItem(entry));
    }
  };

  /* ========================================================================
   * 7. Safe Images, Clipboard, Gift Modal, Mobile Menu, Newsletter
   * ====================================================================== */
  window.initSafeImages = function (root = document) {
    const imgs = root.querySelectorAll("img");
    imgs.forEach((img) => {
      const markLoaded = () => {
        img.classList.remove("img-loading");
        img.classList.add("img-loaded");
        const wrapper = img.closest(".skeleton, .image-wrapper");
        if (wrapper) wrapper.classList.remove("skeleton");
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
      modal.classList.remove("invisible", "opacity-0", "pointer-events-none");
      modal.setAttribute("aria-hidden", "false");
      if (giftToggle) giftToggle.setAttribute("aria-expanded", "true");
      if (panel) {
        panel.classList.remove("scale-95", "opacity-0");
        panel.classList.add("scale-100", "opacity-100");
      }
      if (window.lenis) window.lenis.stop();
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
    if (typeof Lenis !== "undefined" && !reducedMotion) {
      window.lenis = new Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      function raf(time) {
        window.lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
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

  document.addEventListener("DOMContentLoaded", () => {
    window.MNE_THEME.set(window.MNE_THEME.getPref(), true);
    ensureToastRegion();
    initScrollbarAutohide();
    initLenisScroll();
    initMobileMenu();
    initBackToTop();
    initGiftModalBindings();
    initNewsletters();
    window.initScrollFades(document);
    window.initCustomSelects(document);
    window.refreshEditorialReveals(document);
    window.updateCartCount();
    window.initSafeImages(document);
    if (window.lucide) window.lucide.createIcons();
  });
})();
