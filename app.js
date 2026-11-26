/**
 * app.js - Shared UI, Smooth Scroll (Lenis), Modals, Toasts, Cart & Image Helpers
 * Mon Ngon Express
 */
(function () {
  "use strict";

  document.documentElement.classList.add("editorial-js");

  const FALLBACK_IMAGE = "images/ui/fallback-food.svg";

  window.MNE_FREE_SHIPPING_THRESHOLD = 200000;
  window.MNE_DELIVERY_FEE = 15000;
  const RECENT_DISHES_KEY = "mne_recent_dishes";

  window.MNE_THEME = {
    get() {
      return document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    },
    set(mode, silent = false) {
      const next = mode === "dark" ? "dark" : "light";
      if (next === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      try {
        localStorage.setItem("mne_theme", next);
      } catch {}

      document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
        btn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
        btn.setAttribute(
          "aria-label",
          next === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Night Bistro Tối"
        );
        const label = btn.querySelector("[data-theme-label]");
        if (label) {
          label.textContent = next === "dark" ? "Chế độ: Night Bistro (Tối)" : "Chế độ: Giấy Ấm (Sáng)";
        }
        const iconEl = btn.querySelector("[data-lucide], svg");
        if (iconEl) {
          const replacement = document.createElement("i");
          replacement.setAttribute("data-lucide", next === "dark" ? "sun" : "moon");
          replacement.className = iconEl.getAttribute("class") || "h-4 w-4 shrink-0";
          iconEl.replaceWith(replacement);
        }
      });

      if (window.lucide) window.lucide.createIcons();
      if (!silent) {
        window.dispatchEvent(
          new CustomEvent("mne:theme-changed", { detail: { theme: next } })
        );
      }
      return next;
    },
    toggle() {
      const next = this.get() === "dark" ? "light" : "dark";
      return this.set(next, false);
    },
  };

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
      badge.textContent = totalItems;
      if (totalItems === 0) {
        badge.classList.add("hidden");
      } else {
        badge.classList.remove("hidden");
        if (shouldPop) {
          badge.classList.remove("mne-badge-pop");
          void badge.offsetWidth;
          badge.classList.add("mne-badge-pop");
          setTimeout(() => badge.classList.remove("mne-badge-pop"), 280);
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
          let evicted = false;
          for (const key of evictCandidates) {
            if (localStorage.getItem(key) !== null) {
              localStorage.removeItem(key);
              evicted = true;
              break;
            }
          }
          if (!evicted) {
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (
                k &&
                k !== "cart" &&
                k !== "monngon_users" &&
                k !== "monngon_current_user"
              ) {
                localStorage.removeItem(k);
                break;
              }
            }
          }
          localStorage.setItem("cart", payload);
        } catch (_retryErr) {
          // Storage full or unavailable; continue updating UI state
        }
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

  /* =========================================================
   * Toast system — with stacking (max 3) and success-persistent (5s)
   * ======================================================= */
  const MNE_TOAST_MAX = 3;
  let _toastStack = [];
  let activeToastTimer = null;

  function _dismissToast(el, timer) {
    if (timer) clearTimeout(timer);
    el.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
    el.classList.remove("translate-y-0", "opacity-100");
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 350);
    _toastStack = _toastStack.filter((t) => t.el !== el);
    _repoStack();
  }

  function _repoStack() {
    _toastStack.forEach((t, i) => { t.el.style.bottom = `${24 + i * 72}px`; });
  }

  window.showToast = function (
    titleOrMessage,
    messageArg,
    icon = "check",
    type = "success"
  ) {
    const toast = document.getElementById("toast");
    if (!toast) {
      // Dynamic stacking path (pages without #toast element)
      const hasSep = messageArg !== undefined && messageArg !== null;
      const title = hasSep ? titleOrMessage : "Thành công!";
      const message = hasSep ? messageArg : titleOrMessage;
      while (_toastStack.length >= MNE_TOAST_MAX) {
        const oldest = _toastStack.shift();
        _dismissToast(oldest.el, oldest.timer);
      }
      const el = document.createElement("div");
      el.className = "fixed bottom-6 right-6 z-[9999] bg-paper-card text-ink border border-ink px-5 py-4 rounded-[2px] shadow-ink-offset flex items-start gap-3 max-w-sm w-full translate-y-20 opacity-0 pointer-events-none transition-all duration-300";
      el.setAttribute("role", "alert");
      const safeTitle = window.escapeHtml(title);
      const safeMessage = window.escapeHtml(message);
      const safeIcon = window.escapeHtml(icon || "check");
      const iconBgCls =
        type === "error"
          ? "bg-primary-100"
          : type === "warning" || type === "info"
          ? "bg-secondary-100"
          : "bg-accent-100";
      const iconTextCls =
        type === "error"
          ? "text-primary-600"
          : type === "warning" || type === "info"
          ? "text-secondary-700"
          : "text-accent-700";
      el.innerHTML =
        `<div class="flex-shrink-0 w-9 h-9 rounded-[2px] flex items-center justify-center ${iconBgCls}">` +
        `<i data-lucide="${safeIcon}" class="h-4 w-4 ${iconTextCls}"></i></div>` +
        `<div class="flex-1 min-w-0"><p class="font-mono font-bold text-sm">${safeTitle}</p>` +
        `<p class="text-xs text-ink-muted mt-0.5 leading-snug line-clamp-2">${safeMessage}</p></div>` +
        `<button type="button" class="mne-toast-close flex-shrink-0 p-1" aria-label="Đóng"><i data-lucide="x" class="h-3.5 w-3.5"></i></button>`;
      document.body.appendChild(el);
      requestAnimationFrame(() => { requestAnimationFrame(() => { el.classList.remove("translate-y-20","opacity-0","pointer-events-none"); el.classList.add("translate-y-0","opacity-100"); if (window.lucide) window.lucide.createIcons({nodes:[el]}); }); });
      const dur = type === "success-persistent" ? 5000 : 3000;
      const timer = setTimeout(() => _dismissToast(el, null), dur);
      _toastStack.push({el, timer});
      _repoStack();
      el.querySelector(".mne-toast-close").addEventListener("click", () => _dismissToast(el, timer));
      return;
    }

    const toastTitle = document.getElementById("toast-title");
    const toastMessage = document.getElementById("toast-message");
    const toastIcon = document.getElementById("toast-icon");
    const toastIconContainer = document.getElementById("toast-icon-container");
    const closeToast = document.getElementById("close-toast");

    const hasSeparateTitle = messageArg !== undefined && messageArg !== null;
    const title = hasSeparateTitle ? titleOrMessage : "Thành công!";
    const message = hasSeparateTitle ? messageArg : titleOrMessage;

    if (toastTitle) toastTitle.textContent = title;
    if (toastMessage) toastMessage.textContent = message;

    if (toastIcon) {
      toastIcon.setAttribute("data-lucide", icon);
    }

    if (toastIconContainer && toastIcon) {
      toastIconContainer.classList.remove(
        "bg-green-100",
        "bg-accent-100",
        "bg-red-100",
        "bg-primary-100",
        "bg-yellow-100",
        "bg-secondary-100",
        "bg-amber-100"
      );
      toastIcon.classList.remove(
        "text-green-600",
        "text-accent-700",
        "text-red-600",
        "text-primary-600",
        "text-yellow-600",
        "text-secondary-700",
        "text-amber-700"
      );

      if (type === "error") {
        toastIconContainer.classList.add("bg-primary-100");
        toastIcon.classList.add("text-primary-600");
      } else if (type === "warning") {
        toastIconContainer.classList.add("bg-secondary-100");
        toastIcon.classList.add("text-secondary-700");
      } else if (type === "info") {
        toastIconContainer.classList.add("bg-secondary-100");
        toastIcon.classList.add("text-secondary-700");
      } else {
        toastIconContainer.classList.add("bg-accent-100");
        toastIcon.classList.add("text-accent-700");
      }
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }

    const hideToast = () => {
      toast.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
      toast.classList.remove("translate-y-0", "opacity-100");
    };

    toast.classList.remove("hidden", "translate-y-20", "opacity-0", "pointer-events-none");
    toast.classList.add("translate-y-0", "opacity-100");

    if (activeToastTimer) {
      clearTimeout(activeToastTimer);
    }
    const toastDuration = type === "success-persistent" ? 5000 : 4000;
    activeToastTimer = setTimeout(hideToast, toastDuration);

    if (closeToast && !closeToast.dataset.bound) {
      closeToast.dataset.bound = "true";
      closeToast.addEventListener("click", () => {
        if (activeToastTimer) clearTimeout(activeToastTimer);
        hideToast();
      });
    }
  };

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
      const wasHidden = successOverlay.classList.contains("hidden");
      if (wasHidden) successOverlay.classList.remove("hidden");
      successOverlay.style.transform = "translateY(0)";
      setTimeout(() => {
        successOverlay.style.transform = "translateY(100%)";
        if (wasHidden) successOverlay.classList.add("hidden");
      }, 2000);
    }
    if (typeof window.showToast === "function") {
      window.showToast(
        "Đã sao chép mã!",
        "Mã giảm giá đã được lưu vào khay nhớ tạm.",
        "check",
        "success"
      );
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
      if (document.execCommand("copy")) {
        showCopySuccessOverlay();
      }
    } catch (err) {
      console.error("Clipboard fallback failed:", err);
    }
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

    const card = modal.querySelector(".transform");
    const isHidden = modal.classList.contains("invisible");

    if (isHidden) {
      modal.classList.remove("invisible", "opacity-0", "pointer-events-none");
      modal.setAttribute("aria-hidden", "false");
      if (giftToggle) giftToggle.setAttribute("aria-expanded", "true");
      if (card) {
        card.classList.remove("scale-95", "scale-90");
        card.classList.add("scale-100");
      }
      if (window.lenis) window.lenis.stop();
    } else {
      modal.classList.add("opacity-0", "pointer-events-none");
      modal.setAttribute("aria-hidden", "true");
      if (giftToggle) giftToggle.setAttribute("aria-expanded", "false");
      if (card) {
        card.classList.remove("scale-100");
        card.classList.add("scale-95");
      }
      setTimeout(() => {
        modal.classList.add("invisible");
      }, 300);
      if (window.lenis) window.lenis.start();
    }
  };

  function initLenisScroll() {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (typeof Lenis !== "undefined" && !reducedMotion) {
      window.lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      });

      function raf(time) {
        window.lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    document
      .querySelectorAll(
        ".overflow-y-auto, .overflow-auto, #mobile-menu-container, #gift-tooltip"
      )
      .forEach((el) => {
        el.setAttribute("data-lenis-prevent", "");
      });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#" || href === "#main-content") return;

      anchor.addEventListener("click", (e) => {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (window.lenis) {
          window.lenis.scrollTo(target, { offset: -90 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function initMobileMenu() {
    const mobileMenuButton = document.getElementById("mobile-menu-button");
    const closeMobileMenuButton = document.getElementById("close-mobile-menu");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileMenuContainer = document.getElementById(
      "mobile-menu-container"
    );

    if (!mobileMenuButton || !mobileMenu || !mobileMenuContainer) return;

    const openMenu = () => {
      mobileMenu.classList.remove("hidden");
      mobileMenu.setAttribute("aria-hidden", "false");
      if (window.lenis) window.lenis.stop();
      setTimeout(() => {
        mobileMenuContainer.classList.remove("-translate-x-full");
      }, 10);
    };

    const closeMenu = () => {
      mobileMenuContainer.classList.add("-translate-x-full");
      mobileMenu.setAttribute("aria-hidden", "true");
      if (window.lenis) window.lenis.start();
      setTimeout(() => {
        mobileMenu.classList.add("hidden");
      }, 300);
    };

    if (!mobileMenuButton.dataset.bound) {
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
        if (window.scrollY > 300) {
          backToTopButton.classList.remove("opacity-0", "invisible", "translate-y-10");
          backToTopButton.classList.add("opacity-100", "visible");
        } else {
          backToTopButton.classList.add("opacity-0", "invisible", "translate-y-10");
          backToTopButton.classList.remove("opacity-100", "visible");
        }
      },
      { passive: true }
    );

    backToTopButton.addEventListener("click", () => {
      if (window.lenis) {
        window.lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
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
      if (backdrop) {
        backdrop.addEventListener("click", () => window.toggleGiftModal());
      }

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
          if (
            e.key === "Escape" &&
            !giftTooltip.classList.contains("invisible")
          ) {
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
          if (document.getElementById("toast")) {
            window.showToast(
              "Email chưa hợp lệ",
              "Vui lòng nhập địa chỉ email hợp lệ.",
              "alert-circle",
              "warning"
            );
          }
          input.focus();
          return;
        }

        let saved = [];
        try {
          saved =
            JSON.parse(localStorage.getItem("mne_newsletter_emails")) || [];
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
        if (document.getElementById("toast")) {
          window.showToast(
            "Đăng ký thành công!",
            "Cảm ơn bạn đã đăng ký nhận ưu đãi từ Món Ngon Express.",
            "mail-check",
            "success"
          );
        } else {
          alert("Cảm ơn bạn đã đăng ký nhận tin khuyến mãi!");
        }
      });
    });
  }

  let editorialRevealObserver = null;

  function initScrollProgress() {
    let progressBar = document.getElementById("scroll-progress");
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.id = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.prepend(progressBar);
    }

    const updateBar = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    updateBar();
    if (window.lenis && typeof window.lenis.on === "function") {
      window.lenis.on("scroll", updateBar);
    }
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar, { passive: true });
  }

  window.refreshEditorialReveals = function (root = document) {
    const items = root.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      items.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    if (!editorialRevealObserver) {
      editorialRevealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              editorialRevealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
    }

    items.forEach((el, index) => {
      if (el.classList.contains("is-revealed")) return;
      if (!el.style.getPropertyValue("--reveal-delay")) {
        const delayMs = el.dataset.revealDelay || `${(index % 4) * 65}ms`;
        el.style.setProperty("--reveal-delay", delayMs);
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        el.classList.add("is-revealed");
      } else {
        editorialRevealObserver.observe(el);
      }
    });
  };

  function initLenisParallax() {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const targets = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!targets.length) return;

    let ticking = false;
    const applyParallax = () => {
      ticking = false;
      if (window.innerWidth < 1024) {
        targets.forEach((el) => {
          el.style.transform = "";
        });
        return;
      }

      const vh = window.innerHeight;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const speed = parseFloat(el.dataset.parallax || "0.08");
        const centerDelta = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-36, Math.min(36, -centerDelta * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };

    const scheduleParallax = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyParallax);
      }
    };

    applyParallax();
    if (window.lenis && typeof window.lenis.on === "function") {
      window.lenis.on("scroll", scheduleParallax);
    }
    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.MNE_THEME.set(window.MNE_THEME.get(), true);
    initLenisScroll();
    initScrollProgress();
    initLenisParallax();
    initMobileMenu();
    initBackToTop();
    initGiftModalBindings();
    initNewsletters();
    window.refreshEditorialReveals(document);
    window.updateCartCount();
    window.initSafeImages(document);

    if (window.lucide) {
      window.lucide.createIcons();
    }
  });

  window.addEventListener("load", () => {
    if (window.AOS) {
      window.AOS.refresh();
    }
  });
})();
