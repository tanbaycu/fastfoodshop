/**
 * mne-ux.js - Mini-Cart Drawer, Global Search Palette (Ctrl+K), Quick-View Modal & Mobile Tab Bar
 * Mon Ngon Express
 */
(function () {
  "use strict";

  const FALLBACK_IMAGE = "images/ui/fallback-food.svg";
  const RECENT_SEARCH_KEY = "mne_recent_searches";
  const CURRENT_FILE = (
    window.location.pathname.split("/").pop() || "index.html"
  ).toLowerCase();

  if (CURRENT_FILE === "login.html" || CURRENT_FILE === "register.html") {
    return;
  }

  const esc = (v) =>
    window.escapeHtml
      ? window.escapeHtml(v)
      : String(v == null ? "" : v)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");

  const fmt = (n) =>
    window.formatCurrency
      ? window.formatCurrency(n)
      : `${(Number(n) || 0).toLocaleString("vi-VN")}₫`;

  const catName = (code) =>
    window.getCategoryName ? window.getCategoryName(code) : code || "Món ăn";

  function debounce(fn, ms) {
    let timerId = null;
    const debounced = function (...args) {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        timerId = null;
        fn.apply(this, args);
      }, ms);
    };
    debounced.cancel = () => {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    };
    return debounced;
  }

  function normalizeVi(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  /* ========================================================================
   * Lazy Catalog Loader (products.js + shop-products.js)
   * ====================================================================== */
  let catalogPromise = null;
  const loadedScripts = new Set();

  function loadScriptOnce(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    const existing = Array.from(document.scripts).find((s) =>
      (s.getAttribute("src") || "").endsWith(src)
    );
    if (existing) {
      if (
        (src === "products.js" && window.products) ||
        (src === "shop-products.js" && window.shopProducts)
      ) {
        loadedScripts.add(src);
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        existing.addEventListener("load", () => {
          loadedScripts.add(src);
          resolve();
        });
        existing.addEventListener("error", () => resolve());
        setTimeout(resolve, 1500);
      });
    }

    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => {
        loadedScripts.add(src);
        resolve();
      };
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
  }

  function ensureCatalog() {
    if (window.products && window.shopProducts) {
      return Promise.resolve();
    }
    if (!catalogPromise) {
      const jobs = [];
      if (!window.products) jobs.push(loadScriptOnce("products.js"));
      if (!window.shopProducts) jobs.push(loadScriptOnce("shop-products.js"));
      catalogPromise = Promise.all(jobs).then(() => {});
    }
    return catalogPromise;
  }

  function getCatalogById(id) {
    if (!id) return null;
    if (window.products && window.products[id]) {
      return { id, source: "menu", sourceLabel: "Thực đơn", ...window.products[id] };
    }
    if (window.shopProducts && window.shopProducts[id]) {
      return {
        id,
        source: "shop",
        sourceLabel: "Cửa hàng",
        ...window.shopProducts[id],
      };
    }
    return null;
  }

  function getAllCatalogEntries() {
    const entries = [];
    if (window.products) {
      Object.entries(window.products).forEach(([id, item]) => {
        entries.push({
          id,
          source: "menu",
          sourceLabel: "Thực đơn",
          ...item,
        });
      });
    }
    if (window.shopProducts) {
      Object.entries(window.shopProducts).forEach(([id, item]) => {
        entries.push({
          id,
          source: "shop",
          sourceLabel: "Cửa hàng",
          ...item,
        });
      });
    }
    return entries;
  }

  /* ========================================================================
   * Shared Overlay Scroll Lock & Focus Restore
   * ====================================================================== */
  let activeOverlay = null; // 'cart' | 'search' | 'quickview' | null
  let lastFocusedEl = null;

  function lockBodyForOverlay(name) {
    if (!activeOverlay) {
      lastFocusedEl =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    }
    activeOverlay = name;
    document.body.classList.add("mne-overlay-open");
    if (window.lenis && typeof window.lenis.stop === "function") {
      window.lenis.stop();
    }
  }

  function releaseBodyIfNoOverlay() {
    activeOverlay = null;
    const giftTip = document.getElementById("gift-tooltip");
    const giftOpen = giftTip && !giftTip.classList.contains("invisible");
    const mobileDrawer = document.getElementById("mobile-menu");
    const mobileOpen = mobileDrawer && !mobileDrawer.classList.contains("hidden");

    document.body.classList.remove("mne-overlay-open");
    if (!giftOpen && !mobileOpen && window.lenis && typeof window.lenis.start === "function") {
      window.lenis.start();
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      try {
        lastFocusedEl.focus({ preventScroll: true });
      } catch {
        lastFocusedEl.focus();
      }
    }
    lastFocusedEl = null;
  }

  function closeOtherOverlays(except) {
    if (except !== "cart" && activeOverlay === "cart") {
      hideDrawerDomOnly();
    }
    if (except !== "search" && activeOverlay === "search") {
      hideSearchDomOnly();
    }
    if (except !== "quickview" && activeOverlay === "quickview") {
      hideQuickViewDomOnly();
    }
    if (except !== "voucher" && activeOverlay === "voucher") {
      hideVoucherDomOnly();
    }
    if (except !== "confirm" && activeOverlay === "confirm") {
      hideConfirmDomOnly(false);
    }
    if (except !== "filter" && activeOverlay === "filter" && filterSheetEl) {
      filterSheetEl.classList.remove("is-open");
      filterSheetEl.setAttribute("aria-hidden", "true");
      filterSheetEl.classList.add("hidden");
      if (filterBoxOriginalParent && filterBoxRef && filterBoxRef.parentNode !== filterBoxOriginalParent) {
        moveFilterBoxTo(filterBoxOriginalParent, false);
      }
    }
  }

  /* ========================================================================
   * 1. Slide-Over Mini-Cart Drawer
   * ====================================================================== */
  let drawerEl = null;

  function ensureDrawerDom() {
    if (drawerEl) return drawerEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-cart-drawer";
    wrap.className = "fixed inset-0 z-[70] hidden";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-cart-drawer-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-cart-backdrop" class="absolute inset-0 bg-ink/60"></div>
      <aside id="mne-cart-panel" class="absolute inset-y-0 right-0 w-full max-w-[440px] bg-paper flex flex-col shadow-editorial-lg">
        <div class="px-5 py-4 border-b border-ink/20 bg-paper-card flex items-center justify-between gap-3 shrink-0">
          <div>
            <p class="editorial-kicker text-[10px] text-primary-600 mb-0.5">Đơn hàng hiện tại</p>
            <div class="flex items-center gap-2.5">
              <h2 id="mne-cart-drawer-title" class="font-display font-bold text-2xl text-ink leading-none">Giỏ hàng của bạn</h2>
              <span id="mne-drawer-count" class="px-2 py-0.5 bg-ink text-paper font-mono text-xs font-bold rounded-[2px]">0</span>
            </div>
          </div>
          <button type="button" id="mne-cart-close" class="w-9 h-9 border border-ink/20 hover:border-ink hover:bg-paper-alt rounded-[2px] flex items-center justify-center text-ink transition-colors" aria-label="Đóng giỏ hàng">
            <i data-lucide="x" class="h-4 w-4"></i>
          </button>
        </div>

        <div id="mne-drawer-freeship" class="px-5 py-3.5 border-b border-ink/15 bg-paper-alt shrink-0"></div>

        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-4" data-lenis-prevent>
          <div id="mne-drawer-items" class="space-y-3"></div>
          <div id="mne-drawer-upsell" class="hidden pt-3 border-t border-ink/15"></div>
        </div>

        <div id="mne-drawer-footer" class="px-5 py-4 border-t border-ink/20 bg-paper-card shrink-0 space-y-3">
          <div class="space-y-1.5 text-sm">
            <div class="flex items-center justify-between text-ink-muted">
              <span>Tạm tính</span>
              <span id="mne-drawer-subtotal" class="font-mono font-semibold text-ink tabular-nums">0₫</span>
            </div>
            <div class="flex items-center justify-between text-ink-muted">
              <span>Phí giao hàng</span>
              <span id="mne-drawer-shipping" class="font-mono font-medium tabular-nums">0₫</span>
            </div>
            <div id="mne-drawer-voucher-row" class="hidden flex items-center justify-between text-accent-700 font-medium">
              <span id="mne-drawer-voucher-label" class="font-mono text-xs uppercase tracking-wider">Giảm giá</span>
              <span id="mne-drawer-voucher-amount" class="font-mono font-semibold tabular-nums">-0₫</span>
            </div>
            <div class="flex items-center justify-between pt-1">
              <button type="button" data-open-vouchers class="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-primary-600 hover:underline font-semibold">
                <i data-lucide="ticket" class="h-3.5 w-3.5"></i>
                <span id="mne-drawer-voucher-cta">Chọn / Đổi mã ưu đãi</span>
              </button>
            </div>
            <div class="flex items-baseline justify-between pt-2 border-t border-ink/15">
              <span class="font-display font-bold text-base text-ink">Ước tính</span>
              <span id="mne-drawer-total" class="font-mono font-bold text-xl text-primary-600 tabular-nums">0₫</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <a href="cart.html" class="editorial-btn-outline py-3 text-center font-mono text-[11px] uppercase tracking-wider font-semibold">
              Xem giỏ đầy đủ
            </a>
            <a href="checkout.html" id="mne-drawer-checkout" class="editorial-btn-primary py-3 text-center font-mono text-[11px] uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5">
              <span>Thanh toán ngay</span>
              <i data-lucide="arrow-right" class="h-3.5 w-3.5"></i>
            </a>
          </div>
        </div>
      </aside>
    `;
    document.body.appendChild(wrap);
    drawerEl = wrap;

    wrap.querySelector("#mne-cart-close").addEventListener("click", closeCartDrawer);
    wrap.querySelector("#mne-cart-backdrop").addEventListener("click", closeCartDrawer);
    if (window.MNE_FX && typeof window.MNE_FX.enableSwipeSheet === "function") {
      window.MNE_FX.enableSwipeSheet(wrap, wrap.querySelector("#mne-cart-panel"), closeCartDrawer);
    }

    wrap.addEventListener("click", (e) => {
      const qtyBtn = e.target.closest("[data-drawer-qty]");
      if (qtyBtn && window.MNE_CART) {
        const index = parseInt(qtyBtn.getAttribute("data-index"), 10);
        const delta = qtyBtn.getAttribute("data-drawer-qty") === "inc" ? 1 : -1;
        window.MNE_CART.updateQty(index, delta);
        renderCartDrawer();
        return;
      }

      const remBtn = e.target.closest("[data-drawer-remove]");
      if (remBtn && window.MNE_CART) {
        const index = parseInt(remBtn.getAttribute("data-index"), 10);
        window.MNE_CART.remove(index);
        renderCartDrawer();
        if (window.showToast) {
          window.showToast("Đã cập nhật", "Đã xóa món khỏi giỏ hàng.", "trash-2", "warning");
        }
        return;
      }

      const upsellBtn = e.target.closest("[data-drawer-upsell-add]");
      if (upsellBtn && window.MNE_CART) {
        const id = upsellBtn.getAttribute("data-drawer-upsell-add");
        const prod = getCatalogById(id);
        if (prod) {
          window.MNE_CART.add({
            id: prod.id,
            name: prod.name,
            price: prod.price,
            basePrice: prod.price,
            image: prod.image,
            category: prod.category,
            size: (prod.options && prod.options.sizes && prod.options.sizes[0] && prod.options.sizes[0].name) || "Thường",
            extras: [],
            notes: "",
            quantity: 1,
          });
          renderCartDrawer();
          if (window.showToast) {
            window.showToast("Đã thêm món kèm!", `${prod.name} đã vào giỏ hàng.`, "check", "success");
          }
        }
        return;
      }

      const openSearchBtn = e.target.closest("[data-open-search]");
      if (openSearchBtn) {
        e.preventDefault();
        openSearch();
      }
    });

    return wrap;
  }

  let prevFreeshipUnlocked = null;

  function renderCartDrawer() {
    const wrap = ensureDrawerDom();
    const cart = window.MNE_CART ? window.MNE_CART.get() : [];
    const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const threshold = window.MNE_FREE_SHIPPING_THRESHOLD || 200000;
    const subtotal = window.MNE_CART ? window.MNE_CART.subtotal(cart) : 0;
    const shipping = cart.length
      ? window.getDeliveryFee
        ? window.getDeliveryFee(subtotal, "delivery")
        : subtotal >= threshold
          ? 0
          : 15000
      : 0;
    const savedCode = (localStorage.getItem("appliedVoucher") || "").trim();
    const voucherCheck =
      cart.length && savedCode && window.calculateVoucherDiscount
        ? window.calculateVoucherDiscount(savedCode, subtotal, "delivery")
        : { valid: false, code: "", discountAmount: 0 };
    const discountAmt = voucherCheck.valid ? voucherCheck.discountAmount : 0;
    const total = Math.max(0, subtotal + shipping - discountAmt);
    const pct = cart.length ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0;
    const remaining = Math.max(0, threshold - subtotal);
    const unlocked = cart.length > 0 && subtotal >= threshold;

    if (prevFreeshipUnlocked === false && unlocked) {
      try {
        window.dispatchEvent(new CustomEvent("mne:freeship-unlocked"));
      } catch (_) {}
    }
    prevFreeshipUnlocked = unlocked;

    wrap.querySelector("#mne-drawer-count").textContent = String(totalCount);

    const freeshipBox = wrap.querySelector("#mne-drawer-freeship");
    freeshipBox.innerHTML = `
      <div class="flex items-center justify-between gap-2 text-xs mb-2">
        <span class="flex items-center gap-1.5 font-medium ${unlocked ? "text-accent-700" : "text-ink"}">
          <i data-lucide="truck" class="h-4 w-4 ${unlocked ? "text-accent-700" : "text-primary-600"}"></i>
          ${
            !cart.length
              ? `Miễn phí giao hàng cho đơn từ ${fmt(threshold)}`
              : unlocked
                ? "Chúc mừng! Đơn hàng đã được Miễn phí giao hàng"
                : `Thêm <strong class="font-mono text-primary-600">${fmt(remaining)}</strong> để được Miễn phí giao hàng`
          }
        </span>
        <span class="font-mono text-[11px] font-bold tabular-nums ${unlocked ? "text-accent-700" : "text-ink-muted"}">${pct}%</span>
      </div>
      <div class="w-full h-2 bg-paper border border-ink/20 rounded-[1px] overflow-hidden">
        <div class="mne-freeship-bar-fill h-full ${unlocked ? "bg-accent-700" : "bg-primary-600"}" style="width: ${pct}%"></div>
      </div>
    `;

    const itemsBox = wrap.querySelector("#mne-drawer-items");
    const checkoutLink = wrap.querySelector("#mne-drawer-checkout");

    if (!cart.length) {
      itemsBox.innerHTML = `
        <div class="border border-ink/20 bg-paper-card p-6 text-center rounded-[2px]">
          <img src="${FALLBACK_IMAGE}" alt="Giỏ hàng trống" class="w-16 h-16 mx-auto mb-3 opacity-80">
          <p class="font-display font-bold text-xl text-ink mb-1">Giỏ hàng đang trống</p>
          <p class="text-xs text-ink-muted mb-5 leading-relaxed">Chọn món nóng chuẩn bếp Việt hoặc tìm nhanh món yêu thích của bạn.</p>
          <div class="flex flex-col sm:flex-row gap-2.5 justify-center">
            <a href="menu.html" class="editorial-btn-primary px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider font-semibold">Khám phá thực đơn</a>
            <button type="button" data-open-search class="editorial-btn-outline px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider font-semibold">Tìm món ngay</button>
          </div>
        </div>
      `;
      checkoutLink.classList.add("opacity-50", "pointer-events-none");
      checkoutLink.setAttribute("aria-disabled", "true");
    } else {
      checkoutLink.classList.remove("opacity-50", "pointer-events-none");
      checkoutLink.removeAttribute("aria-disabled");
      itemsBox.innerHTML = cart
        .map((item, idx) => {
          const extrasStr = (item.extras || [])
            .map((e) => (typeof e === "object" && e !== null ? e.name : e))
            .filter(Boolean)
            .join(", ");
          return `
            <div class="border border-ink/20 bg-paper-card p-3.5 rounded-[2px] flex gap-3 items-start">
              <a href="product.html?id=${encodeURIComponent(item.id)}" class="w-16 h-16 border border-ink/15 bg-paper-alt rounded-[2px] overflow-hidden shrink-0">
                <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy" class="w-full h-full object-cover">
              </a>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <a href="product.html?id=${encodeURIComponent(item.id)}" class="font-display font-bold text-base text-ink hover:text-primary-600 leading-tight line-clamp-1">${esc(item.name)}</a>
                  <button type="button" data-drawer-remove data-index="${idx}" class="text-ink-muted hover:text-primary-600 p-0.5 shrink-0" aria-label="Xóa ${esc(item.name)}">
                    <i data-lucide="x" class="h-3.5 w-3.5"></i>
                  </button>
                </div>
                <p class="font-mono text-[11px] text-ink-muted mt-0.5 line-clamp-1">
                  ${esc(item.size || "Thường")}${extrasStr ? ` · +${esc(extrasStr)}` : ""}
                </p>
                ${item.notes ? `<p class="text-[11px] text-accent-700 italic mt-0.5 line-clamp-1">Ghi chú: ${esc(item.notes)}</p>` : ""}
                <div class="flex items-center justify-between mt-2.5">
                  <div class="inline-flex items-center border border-ink/25 bg-paper rounded-[2px]">
                    <button type="button" data-drawer-qty="dec" data-index="${idx}" class="w-7 h-7 flex items-center justify-center hover:bg-paper-alt text-ink" aria-label="Giảm số lượng ${esc(item.name)}">
                      <i data-lucide="minus" class="h-3 w-3"></i>
                    </button>
                    <span class="w-7 text-center font-mono text-xs font-bold tabular-nums">${item.quantity}</span>
                    <button type="button" data-drawer-qty="inc" data-index="${idx}" class="w-7 h-7 flex items-center justify-center hover:bg-paper-alt text-ink" aria-label="Tăng số lượng ${esc(item.name)}">
                      <i data-lucide="plus" class="h-3 w-3"></i>
                    </button>
                  </div>
                  <span class="font-mono font-bold text-sm text-primary-600 tabular-nums">${fmt(item.totalPrice)}</span>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Smart upsells when 0 < subtotal < 200k
    const upsellBox = wrap.querySelector("#mne-drawer-upsell");
    if (cart.length > 0 && subtotal < threshold) {
      const cartIds = new Set(cart.map((c) => c.id));
      const candidates = [
        "banh-flan",
        "ca-phe-sua-da",
        "tra-sua",
        "banh-mi-thit",
        "che-khuc-bach",
      ]
        .filter((id) => !cartIds.has(id))
        .map(getCatalogById)
        .filter(Boolean)
        .slice(0, 2);

      if (candidates.length) {
        upsellBox.classList.remove("hidden");
        upsellBox.innerHTML = `
          <p class="editorial-kicker text-[10px] text-ink-muted mb-2.5">Gợi ý ghép món để đạt Freeship</p>
          <div class="space-y-2">
            ${candidates
              .map(
                (p) => `
              <div class="flex items-center justify-between gap-2.5 p-2.5 border border-ink/15 bg-paper-card rounded-[2px]">
                <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" class="w-10 h-10 object-cover border border-ink/15 rounded-[2px] shrink-0">
                <div class="flex-1 min-w-0">
                  <p class="font-display font-bold text-sm text-ink truncate">${esc(p.name)}</p>
                  <p class="font-mono text-xs text-primary-600 font-semibold">${fmt(p.price)}</p>
                </div>
                <button type="button" data-drawer-upsell-add="${esc(p.id)}" class="editorial-btn-ink px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider shrink-0">
                  + Thêm
                </button>
              </div>
            `
              )
              .join("")}
          </div>
        `;
      } else {
        upsellBox.classList.add("hidden");
        upsellBox.innerHTML = "";
      }
    } else {
      upsellBox.classList.add("hidden");
      upsellBox.innerHTML = "";
    }

    wrap.querySelector("#mne-drawer-subtotal").textContent = fmt(subtotal);
    const shipEl = wrap.querySelector("#mne-drawer-shipping");
    if (!cart.length) {
      shipEl.textContent = "0₫";
      shipEl.className = "font-mono font-medium text-ink-muted tabular-nums";
    } else if (shipping === 0) {
      shipEl.textContent = "Miễn phí";
      shipEl.className = "font-mono font-semibold text-accent-700 tabular-nums";
    } else {
      shipEl.textContent = fmt(shipping);
      shipEl.className = "font-mono font-medium text-ink tabular-nums";
    }

    const vRow = wrap.querySelector("#mne-drawer-voucher-row");
    const vLbl = wrap.querySelector("#mne-drawer-voucher-label");
    const vAmt = wrap.querySelector("#mne-drawer-voucher-amount");
    const vCta = wrap.querySelector("#mne-drawer-voucher-cta");
    if (voucherCheck.valid && cart.length) {
      vRow.classList.remove("hidden");
      vLbl.textContent = `Ưu đãi (${voucherCheck.code})`;
      vAmt.textContent = `-${fmt(discountAmt)}`;
      vCta.textContent = `Đang dùng: ${voucherCheck.code} · Đổi mã`;
    } else {
      vRow.classList.add("hidden");
      vCta.textContent = "Chọn / Đổi mã ưu đãi";
    }

    wrap.querySelector("#mne-drawer-total").textContent = fmt(total);

    if (window.initSafeImages) window.initSafeImages(wrap);
    if (window.lucide) window.lucide.createIcons();
  }

  function hideDrawerDomOnly() {
    if (!drawerEl) return;
    drawerEl.classList.remove("is-open");
    drawerEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("mne-cart-open");
    setTimeout(() => {
      if (activeOverlay !== "cart" && drawerEl) {
        drawerEl.classList.add("hidden");
      }
    }, 260);
  }

  function openCartDrawer() {
    closeOtherOverlays("cart");
    const wrap = ensureDrawerDom();
    renderCartDrawer();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    document.body.classList.add("mne-cart-open");
    lockBodyForOverlay("cart");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const closeBtn = wrap.querySelector("#mne-cart-close");
      if (closeBtn) closeBtn.focus();
    });

    ensureCatalog().then(() => {
      if (activeOverlay === "cart") {
        renderCartDrawer();
      }
    });
  }

  function closeCartDrawer() {
    hideDrawerDomOnly();
    if (activeOverlay === "cart") {
      releaseBodyIfNoOverlay();
    }
  }

  /* ========================================================================
   * 2. Global Search Command Palette (Ctrl+K / Cmd+K / '/')
   * ====================================================================== */
  let searchModalEl = null;
  let searchScope = "all";
  let searchSelectedIdx = 0;

  function getRecentSearches() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(term) {
    const clean = String(term || "").trim();
    if (clean.length < 2) return;
    const prev = getRecentSearches().filter(
      (x) => x.toLowerCase() !== clean.toLowerCase()
    );
    prev.unshift(clean);
    localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(prev.slice(0, 5)));
  }

  function ensureSearchDom() {
    if (searchModalEl) return searchModalEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-search-modal";
    wrap.className = "fixed inset-0 z-[75] hidden flex items-start justify-center p-4 sm:pt-16";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-search-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-search-backdrop" class="absolute inset-0 bg-ink/70"></div>
      <div class="mne-modal-panel relative z-10 w-full max-w-2xl bg-paper border border-ink shadow-editorial-lg rounded-[2px] overflow-hidden flex flex-col max-h-[82vh]">
        <h2 id="mne-search-title" class="sr-only">Tìm kiếm toàn trang Món Ngon Express</h2>

        <div class="p-3.5 sm:p-4 border-b border-ink/20 bg-paper-card flex items-center gap-3">
          <i data-lucide="search" class="h-5 w-5 text-primary-600 shrink-0"></i>
          <label for="mne-search-input" class="sr-only">Tìm món ăn hoặc đặc sản</label>
          <input
            type="text"
            id="mne-search-input"
            placeholder="Tìm cơm tấm, phở bò, bún chả, nem cua bể..."
            autocomplete="off"
            class="flex-1 bg-transparent text-ink placeholder:text-ink-subtle text-sm sm:text-base font-medium focus:outline-none"
          >
          <button type="button" id="mne-search-clear" class="hidden px-2 py-1 text-xs font-mono text-ink-muted hover:text-ink border border-ink/15 rounded-[2px]">
            Xóa
          </button>
          <button type="button" id="mne-search-close" class="px-2 py-1 text-[11px] font-mono uppercase border border-ink/25 bg-paper hover:bg-ink hover:text-paper text-ink rounded-[2px] transition-colors" aria-label="Đóng tìm kiếm">
            ESC
          </button>
        </div>

        <div class="px-4 py-2.5 bg-paper-alt border-b border-ink/15 flex items-center gap-2 overflow-x-auto">
          <button type="button" class="mne-search-scope px-3 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-ink bg-ink text-paper font-semibold shrink-0" data-scope="all">
            Tất cả
          </button>
          <button type="button" class="mne-search-scope px-3 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-ink/20 bg-paper text-ink-soft hover:border-ink shrink-0" data-scope="menu">
            Thực đơn nóng
          </button>
          <button type="button" class="mne-search-scope px-3 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-ink/20 bg-paper text-ink-soft hover:border-ink shrink-0" data-scope="shop">
            Cửa hàng đặc sản
          </button>
        </div>

        <div id="mne-search-results" role="listbox" class="flex-1 overflow-y-auto p-4 space-y-4" data-lenis-prevent></div>

        <div class="px-4 py-2.5 border-t border-ink/15 bg-paper-card flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
          <span>↑↓ Di chuyển · Enter Mở món · Esc Đóng</span>
          <span>Mở nhanh: Ctrl+K hoặc /</span>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    searchModalEl = wrap;

    const input = wrap.querySelector("#mne-search-input");
    const clearBtn = wrap.querySelector("#mne-search-clear");

    wrap.querySelector("#mne-search-backdrop").addEventListener("click", closeSearch);
    wrap.querySelector("#mne-search-close").addEventListener("click", closeSearch);

    const debouncedRenderSearchResults = debounce(() => {
      renderSearchResults();
    }, 300);

    clearBtn.addEventListener("click", () => {
      debouncedRenderSearchResults.cancel();
      input.value = "";
      searchSelectedIdx = 0;
      clearBtn.classList.add("hidden");
      renderSearchResults();
      input.focus();
    });

    input.addEventListener("input", () => {
      searchSelectedIdx = 0;
      clearBtn.classList.toggle("hidden", !input.value.trim());
      debouncedRenderSearchResults();
    });

    input.addEventListener("keydown", (e) => {
      const rows = wrap.querySelectorAll(".mne-search-item");
      if (e.key === "ArrowDown" && rows.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx + 1) % rows.length;
        syncSelectedRow(rows);
      } else if (e.key === "ArrowUp" && rows.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx - 1 + rows.length) % rows.length;
        syncSelectedRow(rows);
      } else if (e.key === "Enter" && rows.length) {
        const activeRow = rows[searchSelectedIdx] || rows[0];
        const link = activeRow && activeRow.querySelector("a.mne-search-link");
        if (link) {
          e.preventDefault();
          saveRecentSearch(input.value);
          window.location.href = link.getAttribute("href");
        }
      }
    });

    wrap.addEventListener("click", (e) => {
      const scopeBtn = e.target.closest(".mne-search-scope");
      if (scopeBtn) {
        searchScope = scopeBtn.getAttribute("data-scope") || "all";
        searchSelectedIdx = 0;
        wrap.querySelectorAll(".mne-search-scope").forEach((btn) => {
          const active = btn.getAttribute("data-scope") === searchScope;
          btn.className = active
            ? "mne-search-scope px-3 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-ink bg-ink text-paper font-semibold shrink-0"
            : "mne-search-scope px-3 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-ink/20 bg-paper text-ink-soft hover:border-ink shrink-0";
        });
        renderSearchResults();
        return;
      }

      const chip = e.target.closest("[data-search-chip]");
      if (chip) {
        input.value = chip.getAttribute("data-search-chip") || "";
        clearBtn.classList.toggle("hidden", !input.value.trim());
        searchSelectedIdx = 0;
        renderSearchResults();
        input.focus();
        return;
      }

      const clearHistBtn = e.target.closest("#mne-clear-recent-search");
      if (clearHistBtn) {
        localStorage.removeItem(RECENT_SEARCH_KEY);
        renderSearchResults();
        return;
      }

      const addBtn = e.target.closest("[data-search-add]");
      if (addBtn && window.MNE_CART) {
        const id = addBtn.getAttribute("data-search-add");
        const prod = getCatalogById(id);
        if (prod) {
          saveRecentSearch(input.value || prod.name);
          window.MNE_CART.add({
            id: prod.id,
            name: prod.name,
            price: prod.price,
            basePrice: prod.price,
            image: prod.image,
            category: prod.category,
            size: (prod.options && prod.options.sizes && prod.options.sizes[0] && prod.options.sizes[0].name) || "Thường",
            extras: [],
            notes: "",
            quantity: 1,
          });
          if (window.showToast) {
            window.showToast("Đã thêm vào giỏ!", `${prod.name} đã vào giỏ hàng.`, "check", "success");
          }
        }
        return;
      }

      const qvTrigger = e.target.closest("[data-quick-view]");
      if (qvTrigger) {
        saveRecentSearch(input.value);
        // Delegated listener on document handles openQuickView
        return;
      }

      const navLink = e.target.closest("a.mne-search-link");
      if (navLink) {
        saveRecentSearch(input.value);
      }
    });

    return wrap;
  }

  function syncSelectedRow(rows) {
    rows.forEach((row, i) => {
      const isSelected = i === searchSelectedIdx;
      row.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isSelected) {
        row.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderResultRowHtml(item, idx) {
    const isSel = idx === searchSelectedIdx;
    return `
      <div class="mne-search-item flex items-center justify-between gap-3 p-2.5 border border-ink/15 bg-paper-card rounded-[2px] hover:border-ink transition-colors" role="option" aria-selected="${isSel ? "true" : "false"}">
        <a href="product.html?id=${encodeURIComponent(item.id)}" class="mne-search-link flex items-center gap-3 flex-1 min-w-0">
          <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy" class="w-12 h-12 object-cover border border-ink/15 rounded-[2px] shrink-0 bg-paper-alt">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="editorial-kicker text-[9px] px-1.5 py-0.5 ${item.source === "shop" ? "bg-accent-700 text-paper" : "bg-paper-alt text-ink-soft border border-ink/15"}">${esc(item.sourceLabel)}</span>
              <span class="font-mono text-[10px] text-ink-subtle truncate">${esc(catName(item.category))}</span>
            </div>
            <p class="font-display font-bold text-base text-ink truncate">${esc(item.name)}</p>
            <p class="text-xs text-ink-muted truncate">${esc(item.description)}</p>
          </div>
        </a>
        <div class="flex items-center gap-2 shrink-0">
          <span class="hidden sm:inline font-mono font-bold text-sm text-primary-600 tabular-nums mr-1">${fmt(item.price)}</span>
          <button type="button" data-quick-view="${esc(item.id)}" class="px-2.5 py-1.5 border border-ink/20 hover:border-ink bg-paper text-ink font-mono text-[10px] uppercase tracking-wider rounded-[2px] transition-colors">
            Xem nhanh
          </button>
          <button type="button" data-search-add="${esc(item.id)}" class="editorial-btn-ink px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider">
            + Giỏ
          </button>
        </div>
      </div>
    `;
  }

  function renderSearchResults() {
    const wrap = ensureSearchDom();
    const container = wrap.querySelector("#mne-search-results");
    const input = wrap.querySelector("#mne-search-input");
    const rawQuery = input ? input.value.trim() : "";
    const normQuery = normalizeVi(rawQuery);

    const allEntries = getAllCatalogEntries();
    if (!allEntries.length) {
      container.innerHTML = `<p class="text-center font-mono text-xs text-ink-muted py-8">Đang tải danh mục món ăn...</p>`;
      return;
    }

    const scoped = allEntries.filter(
      (item) => searchScope === "all" || item.source === searchScope
    );

    if (!normQuery) {
      const recents = getRecentSearches();
      const popular = [
        "Cơm tấm",
        "Phở bò",
        "Bún chả",
        "Trà sữa",
        "Nem cua bể",
        "Cà phê",
      ];
      const featuredIds = ["com-suon", "pho-bo", "bun-cha", "nem-cua-be-hop"];
      let featured = featuredIds
        .map((id) => scoped.find((e) => e.id === id))
        .filter(Boolean);
      if (!featured.length) featured = scoped.slice(0, 4);

      if (searchSelectedIdx >= featured.length) searchSelectedIdx = 0;

      container.innerHTML = `
        ${
          recents.length
            ? `<div>
                <div class="flex items-center justify-between mb-2">
                  <span class="editorial-kicker text-[10px] text-ink-muted">Tìm kiếm gần đây</span>
                  <button type="button" id="mne-clear-recent-search" class="font-mono text-[10px] text-ink-subtle hover:text-primary-600 uppercase">Xóa lịch sử</button>
                </div>
                <div class="flex flex-wrap gap-2">
                  ${recents
                    .map(
                      (term) =>
                        `<button type="button" data-search-chip="${esc(term)}" class="px-2.5 py-1 border border-ink/20 bg-paper-card hover:border-ink text-xs font-mono text-ink rounded-[2px] transition-colors">${esc(term)}</button>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
        <div>
          <span class="editorial-kicker text-[10px] text-ink-muted block mb-2">Từ khóa phổ biến</span>
          <div class="flex flex-wrap gap-2">
            ${popular
              .map(
                (term) =>
                  `<button type="button" data-search-chip="${esc(term)}" class="px-2.5 py-1 border border-ink/15 bg-paper-alt hover:border-primary-600 hover:text-primary-600 text-xs font-mono text-ink-soft rounded-[2px] transition-colors">${esc(term)}</button>`
              )
              .join("")}
          </div>
        </div>
        <div>
          <span class="editorial-kicker text-[10px] text-primary-600 block mb-2">Gợi ý nổi bật</span>
          <div class="space-y-2">
            ${featured.map((item, idx) => renderResultRowHtml(item, idx)).join("")}
          </div>
        </div>
      `;
    } else {
      const matches = scoped
        .map((item) => {
          const nameN = normalizeVi(item.name);
          const haystack = normalizeVi(
            [
              item.name,
              item.description,
              item.category,
              catName(item.category),
              ...(Array.isArray(item.tags) ? item.tags : []),
              ...(Array.isArray(item.ingredients) ? item.ingredients : []),
            ].join(" ")
          );
          if (!haystack.includes(normQuery)) return null;
          let score = 1;
          if (nameN.startsWith(normQuery)) score = 3;
          else if (nameN.includes(normQuery)) score = 2;
          return { item, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.item);

      if (!matches.length) {
        container.innerHTML = `
          <div class="border border-ink/20 bg-paper-card p-8 text-center rounded-[2px]">
            <p class="font-display font-bold text-xl text-ink mb-1">Không tìm thấy món phù hợp</p>
            <p class="text-xs text-ink-muted mb-4">Không có kết quả cho từ khóa "<strong>${esc(rawQuery)}</strong>". Thử từ khóa khác hoặc chuyển tab "Tất cả".</p>
            <button type="button" data-search-chip="" class="editorial-btn-outline px-4 py-2 font-mono text-xs uppercase tracking-wider">Xem gợi ý món</button>
          </div>
        `;
      } else {
        if (searchSelectedIdx >= matches.length) searchSelectedIdx = 0;
        container.innerHTML = `
          <div class="flex items-center justify-between mb-1">
            <span class="editorial-kicker text-[10px] text-ink-muted">Tìm thấy ${matches.length} kết quả</span>
          </div>
          <div class="space-y-2">
            ${matches.map((item, idx) => renderResultRowHtml(item, idx)).join("")}
          </div>
        `;
      }
    }

    if (window.initSafeImages) window.initSafeImages(container);
    if (window.lucide) window.lucide.createIcons();
  }

  function hideSearchDomOnly() {
    if (!searchModalEl) return;
    searchModalEl.classList.remove("is-open");
    searchModalEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "search" && searchModalEl) {
        searchModalEl.classList.add("hidden");
      }
    }, 240);
  }

  function openSearch() {
    closeOtherOverlays("search");
    const wrap = ensureSearchDom();
    renderSearchResults();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("search");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const input = wrap.querySelector("#mne-search-input");
      if (input) {
        input.focus();
        input.select();
      }
    });

    ensureCatalog().then(() => {
      if (activeOverlay === "search") {
        renderSearchResults();
      }
    });
  }

  function closeSearch() {
    hideSearchDomOnly();
    if (activeOverlay === "search") {
      releaseBodyIfNoOverlay();
    }
  }

  /* ========================================================================
   * 3. Quick-View Dish Customization Modal
   * ====================================================================== */
  let quickViewEl = null;
  let qvState = null;

  function getWishlistIds() {
    try {
      const list = JSON.parse(localStorage.getItem("wishlist") || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function isWishlistItem(id) {
    return getWishlistIds().includes(id);
  }

  function toggleWishlistItem(id, explicitName) {
    if (!id) return false;
    let wishlist = getWishlistIds();
    const exists = wishlist.includes(id);
    wishlist = exists
      ? wishlist.filter((x) => x !== id)
      : [...wishlist, id];
    try {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
    } catch {}
    const nextFav = !exists;
    syncPageWishlistButtons(id, nextFav);
    if (window.showToast) {
      const prod = !explicitName ? getCatalogById(id) : null;
      const label = explicitName || (prod && prod.name) || "Món ăn";
      window.showToast(
        nextFav ? "Đã yêu thích!" : "Đã bỏ yêu thích",
        nextFav
          ? `${label} đã lưu vào yêu thích.`
          : `${label} đã gỡ khỏi yêu thích.`,
        nextFav ? "heart" : "heart-off",
        nextFav ? "success" : "info"
      );
    }
    return nextFav;
  }

  function syncPageWishlistButtons(id, isFav) {
    document
      .querySelectorAll(`[data-wishlist-id="${id}"], .favorite-btn[data-id="${id}"]`)
      .forEach((btn) => {
        const icon = btn.querySelector("svg, i");
        btn.classList.toggle("text-primary-600", isFav);
        btn.classList.toggle("text-gray-700", !isFav);
        btn.setAttribute("aria-pressed", isFav ? "true" : "false");
        if (icon) {
          icon.classList.toggle("fill-primary-600", isFav);
          icon.classList.toggle("text-primary-600", isFav);
        }
      });
  }

  function ensureQuickViewDom() {
    if (quickViewEl) return quickViewEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-quickview-modal";
    wrap.className = "fixed inset-0 z-[80] hidden flex items-center justify-center p-3 sm:p-6";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-qv-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-qv-backdrop" class="absolute inset-0 bg-ink/75"></div>
      <div class="mne-modal-panel relative z-10 w-full max-w-4xl max-h-[90vh] bg-paper border border-ink shadow-editorial-lg rounded-[2px] overflow-hidden flex flex-col">
        <button type="button" id="mne-qv-close" class="absolute top-3 right-3 z-20 w-9 h-9 bg-paper-card border border-ink/25 hover:border-ink hover:bg-ink hover:text-paper text-ink rounded-[2px] flex items-center justify-center transition-colors" aria-label="Đóng xem nhanh">
          <i data-lucide="x" class="h-4 w-4"></i>
        </button>
        <div id="mne-qv-body" class="overflow-y-auto grid grid-cols-1 md:grid-cols-12" data-lenis-prevent></div>
      </div>
    `;
    document.body.appendChild(wrap);
    quickViewEl = wrap;

    wrap.querySelector("#mne-qv-close").addEventListener("click", closeQuickView);
    wrap.querySelector("#mne-qv-backdrop").addEventListener("click", closeQuickView);
    if (window.MNE_FX && typeof window.MNE_FX.enableSwipeSheet === "function") {
      window.MNE_FX.enableSwipeSheet(wrap, wrap.querySelector(".mne-modal-panel"), closeQuickView);
    }

    wrap.addEventListener("click", (e) => {
      if (!qvState) return;
      const thumb = e.target.closest("[data-qv-thumb]");
      if (thumb) {
        const src = thumb.getAttribute("data-qv-thumb");
        const mainImg = wrap.querySelector("#mne-qv-main-img");
        if (mainImg && src) mainImg.src = src;
        wrap.querySelectorAll("[data-qv-thumb]").forEach((t) => {
          t.classList.toggle("border-primary-600", t === thumb);
          t.classList.toggle("border-ink/20", t !== thumb);
        });
        return;
      }

      const sizeBtn = e.target.closest("[data-qv-size-index]");
      if (sizeBtn) {
        qvState.sizeIdx = parseInt(sizeBtn.getAttribute("data-qv-size-index"), 10) || 0;
        wrap.querySelectorAll("[data-qv-size-index]").forEach((b) => {
          const active = parseInt(b.getAttribute("data-qv-size-index"), 10) === qvState.sizeIdx;
          b.className = active
            ? "px-3 py-2 border border-primary-600 bg-primary-50 text-primary-700 font-mono text-xs font-semibold rounded-[2px] text-left"
            : "px-3 py-2 border border-ink/20 bg-paper-card text-ink-soft hover:border-ink font-mono text-xs rounded-[2px] text-left";
        });
        recomputeQuickViewPrice();
        return;
      }

      const wishBtn = e.target.closest("#mne-qv-wishlist");
      if (wishBtn) {
        const nextFav = toggleWishlistItem(
          qvState.id,
          qvState.prod && qvState.prod.name
        );
        wishBtn.setAttribute("aria-pressed", nextFav ? "true" : "false");
        wishBtn.classList.toggle("text-primary-600", nextFav);
        wishBtn.classList.toggle("border-primary-600", nextFav);
        const icon = wishBtn.querySelector("svg, i");
        if (icon) {
          icon.classList.toggle("fill-primary-600", nextFav);
          icon.classList.toggle("text-primary-600", nextFav);
        }
        return;
      }

      if (e.target.closest("#mne-qv-qty-dec")) {
        qvState.qty = Math.max(1, qvState.qty - 1);
        wrap.querySelector("#mne-qv-qty").textContent = String(qvState.qty);
        recomputeQuickViewPrice();
        return;
      }

      if (e.target.closest("#mne-qv-qty-inc")) {
        qvState.qty = Math.min(20, qvState.qty + 1);
        wrap.querySelector("#mne-qv-qty").textContent = String(qvState.qty);
        recomputeQuickViewPrice();
        return;
      }

      if (e.target.closest("#mne-qv-add-btn")) {
        const calc = recomputeQuickViewPrice();
        const notesInput = wrap.querySelector("#mne-qv-notes");
        const notes = notesInput ? notesInput.value.trim() : "";
        if (window.MNE_CART) {
          window.MNE_CART.add({
            id: qvState.id,
            name: qvState.prod.name,
            price: calc.unitPrice,
            basePrice: Number(qvState.prod.price) || 0,
            image: qvState.prod.image,
            category: qvState.prod.category,
            size: calc.sizeName,
            extras: calc.selectedExtras,
            notes,
            quantity: qvState.qty,
          });
        }
        const dishName = qvState.prod.name;
        openCartDrawer();
        if (window.showToast) {
          window.showToast(
            "Đã thêm vào giỏ!",
            `${dishName} đã được thêm vào giỏ hàng.`,
            "check",
            "success"
          );
        }
      }
    });

    wrap.addEventListener("change", (e) => {
      if (!qvState) return;
      const checkbox = e.target.closest("[data-qv-extra-index]");
      if (checkbox) {
        const idx = parseInt(checkbox.getAttribute("data-qv-extra-index"), 10);
        if (checkbox.checked) {
          qvState.extraIndices.add(idx);
        } else {
          qvState.extraIndices.delete(idx);
        }
        recomputeQuickViewPrice();
      }
    });

    return wrap;
  }

  function recomputeQuickViewPrice() {
    if (!qvState || !quickViewEl) {
      return { unitPrice: 0, lineTotal: 0, sizeName: "Thường", selectedExtras: [] };
    }
    const prod = qvState.prod;
    const sizes =
      prod.options && Array.isArray(prod.options.sizes) && prod.options.sizes.length
        ? prod.options.sizes
        : [{ name: "Thường", price: 0 }];
    const extras =
      prod.options && Array.isArray(prod.options.extras) ? prod.options.extras : [];

    const sizeObj = sizes[qvState.sizeIdx] || sizes[0] || { name: "Thường", price: 0 };
    const base = Number(prod.price) || 0;
    const sizeAdd = Number(sizeObj.price) || 0;

    let extrasAdd = 0;
    const selectedExtras = [];
    qvState.extraIndices.forEach((idx) => {
      const ex = extras[idx];
      if (ex) {
        extrasAdd += Number(ex.price) || 0;
        selectedExtras.push({ name: ex.name, price: Number(ex.price) || 0 });
      }
    });

    // Single-pass 1x pricing
    const unitPrice = base + sizeAdd + extrasAdd;
    const lineTotal = unitPrice * qvState.qty;

    const priceEl = quickViewEl.querySelector("#mne-qv-price");
    const totalEl = quickViewEl.querySelector("#mne-qv-add-total");
    if (priceEl) priceEl.textContent = fmt(lineTotal);
    if (totalEl) totalEl.textContent = fmt(lineTotal);

    return {
      unitPrice,
      lineTotal,
      sizeName: sizeObj.name || "Thường",
      selectedExtras,
    };
  }

  function renderQuickView(id, prod) {
    const wrap = ensureQuickViewDom();
    const body = wrap.querySelector("#mne-qv-body");
    const images = (
      Array.isArray(prod.images) && prod.images.length ? prod.images : [prod.image]
    ).filter(Boolean);
    const sizes =
      prod.options && Array.isArray(prod.options.sizes) && prod.options.sizes.length
        ? prod.options.sizes
        : [{ name: "Thường", price: 0 }];
    const extras =
      prod.options && Array.isArray(prod.options.extras) ? prod.options.extras : [];
    const isFav = isWishlistItem(id);

    qvState = {
      id,
      prod,
      sizeIdx: 0,
      extraIndices: new Set(),
      qty: 1,
    };

    body.innerHTML = `
      <div class="md:col-span-5 bg-paper-alt border-b md:border-b-0 md:border-r border-ink/15 p-5 flex flex-col justify-between gap-4">
        <div>
          <div class="aspect-square border border-ink/20 bg-paper-card rounded-[2px] overflow-hidden mb-3">
            <img id="mne-qv-main-img" src="${esc(images[0] || FALLBACK_IMAGE)}" alt="${esc(prod.name)}" class="w-full h-full object-cover">
          </div>
          ${
            images.length > 1
              ? `<div class="grid grid-cols-4 gap-2">
                  ${images
                    .slice(0, 4)
                    .map(
                      (img, i) => `
                    <button type="button" data-qv-thumb="${esc(img)}" class="aspect-square border ${i === 0 ? "border-primary-600" : "border-ink/20"} rounded-[2px] overflow-hidden bg-paper-card">
                      <img src="${esc(img)}" alt="${esc(prod.name)} góc ${i + 1}" loading="lazy" class="w-full h-full object-cover">
                    </button>
                  `
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
        <a href="product.html?id=${encodeURIComponent(id)}" class="editorial-link inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink hover:text-primary-600 w-fit">
          <span>Xem trang chi tiết đầy đủ</span>
          <i data-lucide="arrow-up-right" class="h-3.5 w-3.5"></i>
        </a>
      </div>

      <div class="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-4 pr-10">
            <div>
              <span class="editorial-kicker text-[10px] text-primary-600 block mb-1">${esc(catName(prod.category))}</span>
              <h2 id="mne-qv-title" class="font-display font-bold text-2xl sm:text-3xl text-ink leading-tight">${esc(prod.name)}</h2>
            </div>
            <button type="button" id="mne-qv-wishlist" class="w-9 h-9 border ${isFav ? "border-primary-600 text-primary-600" : "border-ink/20 text-ink-muted"} hover:border-primary-600 hover:text-primary-600 rounded-[2px] flex items-center justify-center shrink-0 transition-colors" aria-label="Lưu vào yêu thích" aria-pressed="${isFav ? "true" : "false"}">
              <i data-lucide="heart" class="h-4 w-4 ${isFav ? "fill-primary-600 text-primary-600" : ""}"></i>
            </button>
          </div>

          <div class="flex items-baseline justify-between gap-4 pb-3 border-b border-ink/15">
            <span id="mne-qv-price" class="font-mono font-bold text-2xl text-primary-600 tabular-nums">${fmt(prod.price)}</span>
            <span class="font-mono text-xs text-ink-muted flex items-center gap-1">
              <i data-lucide="star" class="h-3.5 w-3.5 fill-secondary-500 text-secondary-600"></i>
              ${prod.rating || 5} (${prod.reviewCount || 0} đánh giá)
            </span>
          </div>

          <p class="text-sm text-ink-muted leading-relaxed">${esc(prod.description)}</p>

          <div>
            <p class="editorial-kicker text-[10px] text-ink mb-2">Kích cỡ / Khẩu phần</p>
            <div class="grid grid-cols-2 gap-2">
              ${sizes
                .map(
                  (s, idx) => `
                <button type="button" data-qv-size-index="${idx}" class="${
                    idx === 0
                      ? "px-3 py-2 border border-primary-600 bg-primary-50 text-primary-700 font-mono text-xs font-semibold rounded-[2px] text-left"
                      : "px-3 py-2 border border-ink/20 bg-paper-card text-ink-soft hover:border-ink font-mono text-xs rounded-[2px] text-left"
                  }">
                  ${esc(s.name)}${s.price > 0 ? ` (+${fmt(s.price)})` : ""}
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          ${
            extras.length
              ? `<div>
                  <p class="editorial-kicker text-[10px] text-ink mb-2">Món thêm / Tùy chọn</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1" data-lenis-prevent>
                    ${extras
                      .map(
                        (ex, idx) => `
                      <label class="flex items-center justify-between gap-2 px-3 py-2 border border-ink/15 bg-paper-card hover:border-ink/40 rounded-[2px] cursor-pointer text-xs">
                        <span class="flex items-center gap-2 text-ink truncate">
                          <input type="checkbox" data-qv-extra-index="${idx}" class="accent-[#c8232c] rounded-[1px]">
                          <span class="truncate">${esc(ex.name)}</span>
                        </span>
                        <span class="font-mono text-[11px] text-ink-muted shrink-0">${ex.price > 0 ? `+${fmt(ex.price)}` : "0₫"}</span>
                      </label>
                    `
                      )
                      .join("")}
                  </div>
                </div>`
              : ""
          }

          <div>
            <label for="mne-qv-notes" class="editorial-kicker text-[10px] text-ink block mb-1.5">Ghi chú cho bếp</label>
            <input type="text" id="mne-qv-notes" placeholder="VD: Ít hành, không ớt, để riêng nước mắm..." class="w-full px-3.5 py-2 bg-paper-card border border-ink/25 rounded-[2px] text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink">
          </div>
        </div>

        <div class="pt-4 border-t border-ink/15 flex items-center gap-3">
          <div class="inline-flex items-center border border-ink/30 bg-paper-card rounded-[2px] shrink-0">
            <button type="button" id="mne-qv-qty-dec" class="w-10 h-11 flex items-center justify-center hover:bg-paper-alt text-ink" aria-label="Giảm số lượng">
              <i data-lucide="minus" class="h-4 w-4"></i>
            </button>
            <span id="mne-qv-qty" class="w-9 text-center font-mono text-sm font-bold tabular-nums">1</span>
            <button type="button" id="mne-qv-qty-inc" class="w-10 h-11 flex items-center justify-center hover:bg-paper-alt text-ink" aria-label="Tăng số lượng">
              <i data-lucide="plus" class="h-4 w-4"></i>
            </button>
          </div>
          <button type="button" id="mne-qv-add-btn" class="editorial-btn-primary flex-1 h-11 px-4 font-mono text-xs uppercase tracking-[0.12em] font-semibold flex items-center justify-center gap-2">
            <i data-lucide="shopping-bag" class="h-4 w-4"></i>
            <span>Thêm vào giỏ · <span id="mne-qv-add-total" class="tabular-nums">${fmt(prod.price)}</span></span>
          </button>
        </div>
      </div>
    `;

    recomputeQuickViewPrice();
    if (window.initSafeImages) window.initSafeImages(wrap);
    if (window.lucide) window.lucide.createIcons();
  }

  function hideQuickViewDomOnly() {
    if (!quickViewEl) return;
    quickViewEl.classList.remove("is-open");
    quickViewEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "quickview" && quickViewEl) {
        quickViewEl.classList.add("hidden");
      }
    }, 240);
  }

  async function openQuickView(id) {
    if (!id) return;
    await ensureCatalog();
    const prod = getCatalogById(id);
    if (!prod) {
      if (window.showToast) {
        window.showToast("Không tìm thấy món", "Dữ liệu món ăn này hiện chưa sẵn sàng.", "alert-circle", "warning");
      }
      return;
    }
    if (window.MNE_RECENT) {
      window.MNE_RECENT.add(id);
      renderRecentlyViewedStrip();
    }
    closeOtherOverlays("quickview");
    const wrap = ensureQuickViewDom();
    renderQuickView(id, prod);
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("quickview");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const closeBtn = wrap.querySelector("#mne-qv-close");
      if (closeBtn) closeBtn.focus();
    });
  }

  function closeQuickView() {
    hideQuickViewDomOnly();
    if (activeOverlay === "quickview") {
      releaseBodyIfNoOverlay();
    }
  }

  /* ========================================================================
   * 4. Header Search & Theme Triggers + Mobile Editorial Bottom Tab Bar
   * ====================================================================== */
  function injectHeaderSearchTrigger() {
    const header = document.querySelector("header");
    if (!header) return;

    const anchorTarget =
      header.querySelector("#gift-container") ||
      header.querySelector('a[href="cart.html"]');

    if (!document.getElementById("mne-theme-toggle") && anchorTarget && anchorTarget.parentNode) {
      const themeBtn = document.createElement("button");
      themeBtn.type = "button";
      themeBtn.id = "mne-theme-toggle";
      themeBtn.setAttribute("data-theme-toggle", "true");
      themeBtn.setAttribute("aria-label", "Chuyển giao diện Sáng / Tối");
      themeBtn.setAttribute("aria-pressed", "false");
      themeBtn.title = "Đổi chế độ Sáng / Night Bistro";
      themeBtn.className =
        "hidden md:inline-flex items-center justify-center p-2 rounded-[2px] border border-ink/20 bg-paper-card hover:border-ink text-ink transition-colors shrink-0";
      themeBtn.innerHTML = `<i data-lucide="moon" class="h-4 w-4 shrink-0"></i>`;
      anchorTarget.parentNode.insertBefore(themeBtn, anchorTarget);
    }

    if (!document.getElementById("mne-header-search-btn") && anchorTarget && anchorTarget.parentNode) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mne-header-search-btn";
      btn.setAttribute("data-open-search", "true");
      btn.setAttribute("aria-label", "Tìm kiếm toàn trang (Ctrl+K)");
      btn.className =
        "hidden md:inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-[2px] border border-ink/20 bg-paper-card hover:border-ink text-ink transition-colors whitespace-nowrap shrink-0";
      btn.innerHTML = `
        <i data-lucide="search" class="h-4 w-4 shrink-0"></i>
        <span class="hidden 2xl:inline text-xs font-mono text-ink-soft">Tìm món...</span>
        <kbd class="hidden lg:inline-block font-mono text-[10px] px-1.5 py-0.5 bg-paper-alt border border-ink/20 text-ink-muted">Ctrl K</kbd>
      `;
      anchorTarget.parentNode.insertBefore(btn, anchorTarget);
    }

    const mobileDrawerNav = document.querySelector("#mobile-menu-container nav");
    if (mobileDrawerNav && !document.getElementById("mne-mobile-theme-btn")) {
      const mBtn = document.createElement("button");
      mBtn.type = "button";
      mBtn.id = "mne-mobile-theme-btn";
      mBtn.setAttribute("data-theme-toggle", "true");
      mBtn.className =
        "w-full py-3.5 px-2 text-ink hover:text-primary-600 font-medium flex items-center justify-between transition-colors";
      mBtn.innerHTML = `
        <span class="flex items-center gap-3">
          <i data-lucide="moon" class="h-4 w-4 text-secondary-600"></i>
          <span data-theme-label>Chế độ: Giấy Ấm (Sáng)</span>
        </span>
        <span class="editorial-kicker text-[10px] text-ink-subtle">UI</span>
      `;
      if (!document.getElementById("mne-mobile-tracking-link") && !mobileDrawerNav.querySelector('a[href="tracking.html"]')) {
        const trackLink = document.createElement("a");
        trackLink.id = "mne-mobile-tracking-link";
        trackLink.href = "tracking.html";
        trackLink.className =
          "px-3 py-3 border-b border-ink/10 text-ink hover:text-primary-600 font-medium flex items-center justify-between transition-colors";
        trackLink.innerHTML =
          '<span>Theo dõi đơn hàng</span><span class="editorial-kicker text-[10px] text-primary-600">Radar</span>';
        mobileDrawerNav.appendChild(trackLink);
      }
      mobileDrawerNav.appendChild(mBtn);
    }
  }

  function injectMobileBottomNav() {
    if (document.getElementById("mne-mobile-bottom-nav")) return;
    const isLogged = window.Auth && typeof window.Auth.isLoggedIn === "function" && window.Auth.isLoggedIn();
    const accountHref = isLogged ? "profile.html" : "login.html";

    const isHome = CURRENT_FILE === "index.html" || CURRENT_FILE === "";
    const isMenu =
      CURRENT_FILE === "menu.html" ||
      CURRENT_FILE === "shop.html" ||
      CURRENT_FILE === "product.html";
    const isCart =
      CURRENT_FILE === "cart.html" ||
      CURRENT_FILE === "checkout.html" ||
      CURRENT_FILE === "thank-you.html";
    const isProfile =
      CURRENT_FILE === "profile.html" || CURRENT_FILE === "wishlist.html";

    const nav = document.createElement("nav");
    nav.id = "mne-mobile-bottom-nav";
    nav.setAttribute("aria-label", "Thanh điều hướng di động");
    nav.className =
      "md:hidden fixed bottom-0 left-0 right-0 z-40 bg-paper-card border-t-2 border-ink grid grid-cols-5 h-[64px]";

    const tabCls = (active) =>
      `relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono transition-colors ${
        active ? "text-primary-600 font-semibold" : "text-ink-soft hover:text-ink"
      }`;
    const bar = (active) =>
      active
        ? '<span class="absolute top-0 left-3 right-3 h-[2px] bg-primary-600" aria-hidden="true"></span>'
        : "";

    nav.innerHTML = `
      <a href="index.html" class="${tabCls(isHome)}">
        ${bar(isHome)}
        <i data-lucide="home" class="h-4 w-4"></i>
        <span>Trang chủ</span>
      </a>
      <a href="menu.html" class="${tabCls(isMenu)}">
        ${bar(isMenu)}
        <i data-lucide="utensils" class="h-4 w-4"></i>
        <span>Thực đơn</span>
      </a>
      <button type="button" id="mne-tab-search" class="${tabCls(false)}" aria-label="Mở tìm kiếm món ăn">
        <i data-lucide="search" class="h-4 w-4"></i>
        <span>Tìm kiếm</span>
      </button>
      <button type="button" id="mne-tab-cart" class="${tabCls(isCart)}" aria-label="Mở giỏ hàng">
        ${bar(isCart)}
        <span class="relative inline-flex items-center justify-center">
          <i data-lucide="shopping-bag" class="h-4 w-4"></i>
          <span id="mne-mobile-cart-badge" data-cart-badge class="hidden -top-2 -right-2.5 absolute min-w-[17px] h-[17px] px-1 flex items-center justify-center text-[9px] font-mono font-bold text-paper bg-primary-600 border border-paper rounded-[2px]">0</span>
        </span>
        <span>Giỏ hàng</span>
      </button>
      <a href="${accountHref}" class="${tabCls(isProfile)}">
        ${bar(isProfile)}
        <span class="relative inline-flex items-center justify-center">
          <i data-lucide="user" class="h-4 w-4"></i>
          <span id="mne-mobile-live-dot" class="hidden -top-1 -right-1.5 absolute w-2 h-2 rounded-full bg-accent-500 border border-paper"></span>
        </span>
        <span>Tài khoản</span>
      </a>
    `;

    document.body.appendChild(nav);
    document.body.classList.add("has-mobile-bottom-nav");

    nav.querySelector("#mne-tab-search").addEventListener("click", () => {
      openSearch();
    });

    nav.querySelector("#mne-tab-cart").addEventListener("click", () => {
      if (CURRENT_FILE === "cart.html") {
        if (window.lenis && typeof window.lenis.scrollTo === "function") {
          window.lenis.scrollTo(0);
        } else {
          window.scrollTo(0, 0);
        }
      } else {
        openCartDrawer();
      }
    });
  }

  /* ========================================================================
   * 5. Editorial Confirm Modal, 1-Click Voucher Wallet & Recently Viewed Kit
   * ====================================================================== */
  let confirmEl = null;
  let confirmResolve = null;

  function ensureConfirmDom() {
    if (confirmEl) return confirmEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-confirm-modal";
    wrap.className = "fixed inset-0 z-[90] hidden flex items-center justify-center p-4";
    wrap.setAttribute("role", "alertdialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-confirm-title");
    wrap.setAttribute("aria-describedby", "mne-confirm-msg");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-confirm-backdrop" class="absolute inset-0 bg-ink/75"></div>
      <div class="mne-modal-panel relative z-10 w-full max-w-md bg-paper-card border-2 border-ink shadow-ink-offset rounded-[2px] p-6 sm:p-7">
        <div class="flex items-start gap-4 mb-5">
          <div id="mne-confirm-icon-box" class="w-11 h-11 bg-primary-50 border border-primary-600/30 text-primary-600 rounded-[2px] flex items-center justify-center shrink-0">
            <i data-lucide="alert-triangle" class="h-5 w-5"></i>
          </div>
          <div class="flex-1 min-w-0">
            <p class="editorial-kicker text-[10px] text-primary-600 mb-1">Xác nhận thao tác</p>
            <h2 id="mne-confirm-title" class="font-display font-bold text-2xl text-ink leading-tight">Bạn có chắc chắn?</h2>
          </div>
        </div>
        <p id="mne-confirm-msg" class="text-sm text-ink-muted leading-relaxed mb-6"></p>
        <div class="grid grid-cols-2 gap-3">
          <button type="button" id="mne-confirm-cancel" class="editorial-btn-outline py-3 font-mono text-xs uppercase tracking-wider font-semibold">
            Giữ lại
          </button>
          <button type="button" id="mne-confirm-ok" class="editorial-btn-primary py-3 font-mono text-xs uppercase tracking-wider font-semibold">
            Xác nhận
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    confirmEl = wrap;

    wrap.querySelector("#mne-confirm-backdrop").addEventListener("click", () => hideConfirmDomOnly(false));
    wrap.querySelector("#mne-confirm-cancel").addEventListener("click", () => hideConfirmDomOnly(false));
    wrap.querySelector("#mne-confirm-ok").addEventListener("click", () => hideConfirmDomOnly(true));

    return wrap;
  }

  function hideConfirmDomOnly(result) {
    if (confirmEl) {
      confirmEl.classList.remove("is-open");
      confirmEl.setAttribute("aria-hidden", "true");
      setTimeout(() => {
        if (activeOverlay !== "confirm" && confirmEl) {
          confirmEl.classList.add("hidden");
        }
      }, 240);
    }
    const resolver = confirmResolve;
    confirmResolve = null;
    if (activeOverlay === "confirm") {
      releaseBodyIfNoOverlay();
    }
    if (typeof resolver === "function") {
      resolver(Boolean(result));
    }
  }

  function openConfirmModal(options = {}) {
    if (typeof confirmResolve === "function") {
      confirmResolve(false);
      confirmResolve = null;
    }
    closeOtherOverlays("confirm");
    const wrap = ensureConfirmDom();
    wrap.querySelector("#mne-confirm-title").textContent =
      options.title || "Xác nhận thao tác";
    wrap.querySelector("#mne-confirm-msg").textContent =
      options.message || "Hành động này không thể hoàn tác.";
    wrap.querySelector("#mne-confirm-cancel").textContent =
      options.cancelText || "Hủy bỏ";
    wrap.querySelector("#mne-confirm-ok").textContent =
      options.confirmText || "Xác nhận";

    if (window.lucide) window.lucide.createIcons();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("confirm");

    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const cancelBtn = wrap.querySelector("#mne-confirm-cancel");
      if (cancelBtn) cancelBtn.focus();
    });

    return new Promise((resolve) => {
      confirmResolve = resolve;
    });
  }

  let voucherModalEl = null;
  let returnToCartAfterVoucher = false;

  const PUBLIC_VOUCHER_ORDER = [
    { code: "12A4", tag: "Nổi bật", desc: "Giảm 43% cho thực khách mới" },
    { code: "SALE20", tag: "Hot", desc: "Giảm 20% trên giá trị đơn hàng" },
    { code: "GIAM20", tag: "Tiết kiệm", desc: "Giảm 20% mọi món bếp nóng" },
    { code: "GIAMGIA30K", tag: "Tiền mặt", desc: "Trừ thẳng 30.000₫ hóa đơn" },
    { code: "FREESHIP", tag: "Giao hàng", desc: "Miễn phí vận chuyển nội thành" },
    { code: "WELCOME10", tag: "Thành viên", desc: "Giảm 10% đơn đặt trực tuyến" },
    { code: "GIAM10", tag: "Ưu đãi", desc: "Giảm 10% tổng tiền món ăn" },
  ];

  function ensureVoucherDom() {
    if (voucherModalEl) return voucherModalEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-voucher-modal";
    wrap.className = "fixed inset-0 z-[85] hidden flex items-center justify-center p-4";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-voucher-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-voucher-backdrop" class="absolute inset-0 bg-ink/75"></div>
      <div class="mne-modal-panel relative z-10 w-full max-w-xl max-h-[86vh] bg-paper border-2 border-ink shadow-ink-offset rounded-[2px] overflow-hidden flex flex-col">
        <div class="px-5 py-4 border-b border-ink/20 bg-paper-card flex items-center justify-between gap-3 shrink-0">
          <div>
            <p class="editorial-kicker text-[10px] text-primary-600 mb-0.5">Ví ưu đãi 1 chạm</p>
            <h2 id="mne-voucher-title" class="font-display font-bold text-2xl text-ink leading-none">Chọn mã khuyến mãi</h2>
          </div>
          <button type="button" id="mne-voucher-close" class="w-9 h-9 border border-ink/20 hover:border-ink hover:bg-paper-alt rounded-[2px] flex items-center justify-center text-ink transition-colors" aria-label="Đóng ví voucher">
            <i data-lucide="x" class="h-4 w-4"></i>
          </button>
        </div>
        <div id="mne-voucher-list" class="flex-1 overflow-y-auto p-5 space-y-3" data-lenis-prevent></div>
        <div class="px-5 py-3 border-t border-ink/15 bg-paper-alt font-mono text-[11px] text-ink-muted flex items-center justify-between">
          <span id="mne-voucher-sub-note">Áp dụng tức thì cho giỏ hàng &amp; thanh toán</span>
          <button type="button" id="mne-voucher-clear-btn" class="hidden text-primary-600 font-semibold uppercase hover:underline">Gỡ mã hiện tại</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    voucherModalEl = wrap;

    wrap.querySelector("#mne-voucher-backdrop").addEventListener("click", () => closeVoucherWallet(true));
    wrap.querySelector("#mne-voucher-close").addEventListener("click", () => closeVoucherWallet(true));
    if (window.MNE_FX && typeof window.MNE_FX.enableSwipeSheet === "function") {
      window.MNE_FX.enableSwipeSheet(wrap, wrap.querySelector(".mne-modal-panel"), () => closeVoucherWallet(true));
    }

    wrap.querySelector("#mne-voucher-clear-btn").addEventListener("click", () => {
      localStorage.removeItem("appliedVoucher");
      window.dispatchEvent(new CustomEvent("mne:voucher-updated", { detail: { code: "" } }));
      if (window.showToast) {
        window.showToast("Đã gỡ mã", "Mã ưu đãi đã được gỡ khỏi đơn hàng.", "tag", "info");
      }
      closeVoucherWallet(true);
    });

    wrap.addEventListener("click", (e) => {
      const applyBtn = e.target.closest("[data-apply-wallet-code]");
      if (!applyBtn) return;
      const code = applyBtn.getAttribute("data-apply-wallet-code") || "";
      if (!code) return;
      localStorage.setItem("appliedVoucher", code);
      window.dispatchEvent(new CustomEvent("mne:voucher-updated", { detail: { code } }));
      if (window.showToast) {
        window.showToast("Đã áp dụng mã!", `Mã ${code} đã được áp dụng cho đơn hàng.`, "ticket", "success");
      }
      closeVoucherWallet(true);
    });

    return wrap;
  }

  function renderVoucherWallet() {
    const wrap = ensureVoucherDom();
    const listEl = wrap.querySelector("#mne-voucher-list");
    const clearBtn = wrap.querySelector("#mne-voucher-clear-btn");
    const subNote = wrap.querySelector("#mne-voucher-sub-note");

    const cart = window.MNE_CART ? window.MNE_CART.get() : [];
    const subtotal = window.MNE_CART ? window.MNE_CART.subtotal(cart) : 0;
    const activeCode = (localStorage.getItem("appliedVoucher") || "").trim().toUpperCase();

    clearBtn.classList.toggle("hidden", !activeCode);
    subNote.textContent = subtotal
      ? `Tạm tính hiện tại: ${fmt(subtotal)}`
      : "Thêm món vào giỏ để tính mức tiết kiệm chính xác";

    listEl.innerHTML = PUBLIC_VOUCHER_ORDER.map((meta) => {
      const info = window.MNE_VOUCHERS && window.MNE_VOUCHERS[meta.code];
      if (!info) return "";
      const isApplied = activeCode === meta.code;
      const preview =
        subtotal > 0 && window.calculateVoucherDiscount
          ? window.calculateVoucherDiscount(meta.code, subtotal, "delivery").discountAmount
          : 0;
      return `
        <div class="border ${isApplied ? "border-accent-700 bg-accent-50/40" : "border-ink/20 bg-paper-card hover:border-ink"} rounded-[2px] p-4 flex items-center justify-between gap-4 transition-colors">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="font-mono font-bold text-base tracking-wider text-primary-600">${esc(meta.code)}</span>
              <span class="editorial-kicker text-[9px] px-2 py-0.5 bg-paper-alt border border-ink/15 text-ink-soft rounded-[2px]">${esc(meta.tag)}</span>
              ${isApplied ? '<span class="editorial-kicker text-[9px] px-2 py-0.5 bg-accent-700 text-paper rounded-[2px]">Đang áp dụng</span>' : ""}
            </div>
            <p class="text-sm font-medium text-ink">${esc(meta.desc)}</p>
            ${
              preview > 0
                ? `<p class="font-mono text-xs text-accent-700 mt-1">Tiết kiệm dự kiến: -${fmt(preview)}</p>`
                : ""
            }
          </div>
          <button type="button" data-apply-wallet-code="${esc(meta.code)}" class="${
            isApplied
              ? "editorial-btn-outline px-3.5 py-2 font-mono text-[11px] uppercase font-semibold shrink-0"
              : "editorial-btn-primary px-3.5 py-2 font-mono text-[11px] uppercase font-semibold shrink-0"
          }">
            ${isApplied ? "Đang dùng" : "Áp dụng"}
          </button>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function hideVoucherDomOnly() {
    if (!voucherModalEl) return;
    voucherModalEl.classList.remove("is-open");
    voucherModalEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "voucher" && voucherModalEl) {
        voucherModalEl.classList.add("hidden");
      }
    }, 240);
  }

  function openVoucherWallet() {
    returnToCartAfterVoucher = activeOverlay === "cart";
    closeOtherOverlays("voucher");
    const wrap = ensureVoucherDom();
    renderVoucherWallet();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("voucher");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const closeBtn = wrap.querySelector("#mne-voucher-close");
      if (closeBtn) closeBtn.focus();
    });
  }

  function closeVoucherWallet(allowReturnToCart = false) {
    hideVoucherDomOnly();
    const shouldReopenCart = allowReturnToCart && returnToCartAfterVoucher;
    returnToCartAfterVoucher = false;
    if (activeOverlay === "voucher") {
      releaseBodyIfNoOverlay();
    }
    if (shouldReopenCart) {
      openCartDrawer();
    }
  }

  async function renderRecentlyViewedStrip() {
    if (CURRENT_FILE !== "menu.html" && CURRENT_FILE !== "product.html") return;
    if (!window.MNE_RECENT) return;

    const currentParamId =
      CURRENT_FILE === "product.html"
        ? new URLSearchParams(window.location.search).get("id")
        : null;
    const recentIds = window.MNE_RECENT.get().filter(
      (id) => id && id !== currentParamId
    );
    if (!recentIds.length) return;

    await ensureCatalog();
    const validItems = recentIds
      .map((id) => getCatalogById(id))
      .filter(Boolean)
      .slice(0, 4);
    if (!validItems.length) return;

    let section = document.getElementById("mne-recently-viewed");
    if (!section) {
      section = document.createElement("section");
      section.id = "mne-recently-viewed";
      section.className = "py-14 bg-paper-alt border-t border-ink/15";
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(section, footer);
      } else {
        document.body.appendChild(section);
      }
    }

    section.innerHTML = `
      <div class="container mx-auto px-4 lg:px-8">
        <div class="flex items-end justify-between gap-4 pb-5 mb-6 border-b border-ink/15">
          <div>
            <p class="editorial-kicker text-primary-600 mb-1">Ghi chú ẩm thực của bạn</p>
            <h2 class="font-display font-bold text-2xl sm:text-3xl text-ink">Món bạn vừa xem</h2>
          </div>
          <span class="font-mono text-xs text-ink-muted">${validItems.length} món gần đây</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${validItems
            .map(
              (item) => `
            <article class="bg-paper-card border border-ink/20 hover:border-ink rounded-[2px] overflow-hidden flex flex-col justify-between transition-colors">
              <a href="product.html?id=${encodeURIComponent(item.id)}" class="block h-36 overflow-hidden border-b border-ink/10 bg-paper">
                <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy" class="w-full h-full object-cover">
              </a>
              <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span class="editorial-kicker text-[9px] text-ink-subtle">${esc(catName(item.category))}</span>
                  <a href="product.html?id=${encodeURIComponent(item.id)}" class="block">
                    <h3 class="font-display font-bold text-lg text-ink hover:text-primary-600 line-clamp-1">${esc(item.name)}</h3>
                  </a>
                </div>
                <div class="flex items-center justify-between pt-2.5 border-t border-ink/10">
                  <span class="font-mono font-bold text-sm text-primary-600 tabular-nums">${fmt(item.price)}</span>
                  <button type="button" data-quick-view="${esc(item.id)}" class="px-2.5 py-1.5 border border-ink/20 hover:border-ink bg-paper text-ink font-mono text-[10px] uppercase tracking-wider rounded-[2px] transition-colors">
                    Xem nhanh
                  </button>
                </div>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    if (window.initSafeImages) window.initSafeImages(section);
    if (window.lucide) window.lucide.createIcons();
  }

  /* ========================================================================
   * Global Event Wiring & Initialization
   * ====================================================================== */
  let pendingWishlistClick = null;
  document.addEventListener(
    "click",
    (e) => {
      const favBtn =
        e.target && e.target.closest
          ? e.target.closest("[data-wishlist-id], .favorite-btn[data-id]")
          : null;
      if (!favBtn) {
        pendingWishlistClick = null;
        return;
      }
      let raw = null;
      try {
        raw = localStorage.getItem("wishlist");
      } catch {}
      pendingWishlistClick = { event: e, raw };
    },
    true
  );

  document.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-wishlist-id], .favorite-btn[data-id]");
    if (favBtn) {
      const id =
        favBtn.getAttribute("data-wishlist-id") ||
        favBtn.getAttribute("data-id");
      if (id) {
        let currentRaw = null;
        try {
          currentRaw = localStorage.getItem("wishlist");
        } catch {}
        const alreadyHandledByPage =
          pendingWishlistClick &&
          pendingWishlistClick.event === e &&
          pendingWishlistClick.raw !== currentRaw;
        pendingWishlistClick = null;
        if (alreadyHandledByPage) {
          syncPageWishlistButtons(id, isWishlistItem(id));
        } else {
          e.preventDefault();
          toggleWishlistItem(id);
        }
        return;
      }
    }

    const themeBtn = e.target.closest("[data-theme-toggle]");
    if (themeBtn && window.MNE_THEME) {
      e.preventDefault();
      window.MNE_THEME.toggle();
      return;
    }

    const voucherBtn = e.target.closest("[data-open-vouchers]");
    if (voucherBtn) {
      e.preventDefault();
      openVoucherWallet();
      return;
    }

    const qvBtn = e.target.closest("[data-quick-view]");
    if (qvBtn) {
      e.preventDefault();
      openQuickView(qvBtn.getAttribute("data-quick-view"));
      return;
    }

    const searchBtn = e.target.closest("[data-open-search]");
    if (searchBtn) {
      e.preventDefault();
      openSearch();
      return;
    }

    const headerCartLink = e.target.closest('header a[href="cart.html"]');
    if (headerCartLink) {
      if (
        CURRENT_FILE === "cart.html" ||
        CURRENT_FILE === "checkout.html" ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      e.preventDefault();
      openCartDrawer();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (activeOverlay === "search") {
        closeSearch();
      } else {
        openSearch();
      }
      return;
    }

    if (e.key === "/" && !activeOverlay) {
      const t = e.target;
      const isTyping =
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable);
      if (!isTyping) {
        e.preventDefault();
        openSearch();
      }
      return;
    }

    if (e.key === "Escape") {
      if (activeOverlay === "confirm") hideConfirmDomOnly(false);
      else if (activeOverlay === "voucher") closeVoucherWallet(true);
      else if (activeOverlay === "quickview") closeQuickView();
      else if (activeOverlay === "search") closeSearch();
      else if (activeOverlay === "cart") closeCartDrawer();
      else if (activeOverlay === "filter") closeFilterSheet();
    }
  });

  window.addEventListener("mne:cart-synced", () => {
    if (activeOverlay === "cart") {
      renderCartDrawer();
    }
  });

  window.addEventListener("mne:cart-updated", () => {
    if (activeOverlay === "cart") {
      renderCartDrawer();
    }
  });

  window.addEventListener("mne:voucher-updated", () => {
    if (activeOverlay === "cart") {
      renderCartDrawer();
    }
  });

  /* ========================================================================
   * 6. Mobile Filter Bottom Sheet (menu.html & shop.html)
   * ====================================================================== */
  let filterSheetEl = null;
  let filterBoxOriginalParent = null;
  let filterBoxRef = null;

  function moveFilterBoxTo(targetContainer, inSheet) {
    if (!filterBoxRef || !targetContainer) return;
    targetContainer.appendChild(filterBoxRef);
    filterBoxRef.classList.toggle("sticky", !inSheet);
    filterBoxRef.classList.toggle("top-24", !inSheet);
    filterBoxRef.classList.toggle("border-0", inSheet);
    filterBoxRef.classList.toggle("p-0", inSheet);
    filterBoxRef.classList.toggle("p-6", !inSheet);
    filterBoxRef.classList.toggle("border", !inSheet);
    filterBoxRef.classList.toggle("bg-transparent", inSheet);
    filterBoxRef.classList.toggle("bg-paper-card", !inSheet);
  }

  function closeFilterSheet() {
    if (!filterSheetEl) return;
    filterSheetEl.classList.remove("is-open");
    filterSheetEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "filter" && filterSheetEl) {
        filterSheetEl.classList.add("hidden");
        if (filterBoxOriginalParent && filterBoxRef && filterBoxRef.parentNode !== filterBoxOriginalParent) {
          moveFilterBoxTo(filterBoxOriginalParent, false);
        }
      }
    }, 280);
    if (activeOverlay === "filter") {
      releaseBodyIfNoOverlay();
    }
  }

  function openFilterSheet() {
    if (!filterSheetEl || !filterBoxRef) return;
    closeOtherOverlays("filter");
    const bodyEl = filterSheetEl.querySelector("#mne-filter-sheet-body");
    moveFilterBoxTo(bodyEl, true);
    filterSheetEl.classList.remove("hidden");
    filterSheetEl.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("filter");
    requestAnimationFrame(() => {
      filterSheetEl.classList.add("is-open");
      const closeBtn = filterSheetEl.querySelector("#mne-filter-close");
      if (closeBtn) closeBtn.focus();
    });
  }

  function initMobileFilterSheet() {
    if (CURRENT_FILE !== "menu.html" && CURRENT_FILE !== "shop.html") return;
    const aside = document.querySelector("main aside");
    const mainCol = document.querySelector("main .lg\\:col-span-9");
    if (!aside || !aside.firstElementChild || !mainCol) return;

    filterBoxOriginalParent = aside;
    filterBoxRef = aside.firstElementChild;
    aside.classList.add("hidden", "lg:block");

    // Build mobile filter trigger bar + scrollable quick category pills
    const bar = document.createElement("div");
    bar.id = "mne-mobile-filter-bar";
    bar.className = "lg:hidden mb-6 space-y-3";

    const realCatBtns = Array.from(filterBoxRef.querySelectorAll(".category-btn"));
    const pillsHtml = realCatBtns
      .map((btn) => {
        const cat = btn.getAttribute("data-category") || "all";
        const span = btn.querySelector("span");
        const label = span ? span.textContent.trim() : btn.textContent.trim();
        return `<button type="button" data-mobile-cat="${esc(cat)}" class="mne-mobile-sheet-trigger px-3.5 min-h-[44px] border border-ink/25 bg-paper-card text-ink rounded-[2px] font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors">${esc(label)}</button>`;
      })
      .join("");

    bar.innerHTML = `
      <div class="flex items-center justify-between gap-2.5">
        <button type="button" id="mne-open-filter-sheet" class="inline-flex items-center gap-2 px-4 min-h-[44px] bg-paper-card border border-ink rounded-[2px] font-mono text-xs uppercase tracking-wider font-semibold text-ink shadow-ink-offset-sm">
          <i data-lucide="sliders" class="h-4 w-4 text-primary-600"></i>
          <span>Bộ lọc &amp; Danh mục</span>
          <span id="mne-filter-badge" class="hidden min-w-[20px] h-5 px-1.5 rounded-[2px] bg-primary-600 text-paper text-[10px] font-bold inline-flex items-center justify-center">0</span>
        </button>
        <span id="mne-mobile-filter-hint" class="font-mono text-[11px] text-ink-muted">Chạm để lọc</span>
      </div>
      <div class="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1" id="mne-mobile-cat-pills" role="region" aria-label="Chọn nhanh danh mục">
        ${pillsHtml}
      </div>
    `;
    mainCol.insertBefore(bar, mainCol.firstChild);

    // Build draggable Filter Bottom Sheet
    const sheet = document.createElement("div");
    sheet.id = "mne-filter-sheet";
    sheet.className = "fixed inset-0 z-[82] hidden flex items-end justify-center lg:hidden";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "mne-filter-sheet-title");
    sheet.setAttribute("aria-hidden", "true");
    sheet.innerHTML = `
      <div id="mne-filter-backdrop" class="absolute inset-0 bg-ink/75"></div>
      <div id="mne-filter-panel" class="relative z-10 w-full bg-paper border-t-2 border-ink shadow-editorial-lg flex flex-col max-h-[86dvh] overflow-hidden">
        <div class="px-5 py-3.5 border-b border-ink/15 bg-paper-card flex items-center justify-between gap-3 shrink-0">
          <div>
            <p class="editorial-kicker text-[10px] text-primary-600 mb-0.5">Tùy chỉnh hiển thị</p>
            <h2 id="mne-filter-sheet-title" class="font-display font-bold text-xl text-ink leading-none">Bộ lọc &amp; Danh mục</h2>
          </div>
          <button type="button" id="mne-filter-close" class="w-11 h-11 border border-ink/20 hover:border-ink rounded-[2px] flex items-center justify-center text-ink transition-colors" aria-label="Đóng bộ lọc">
            <i data-lucide="x" class="h-4 w-4"></i>
          </button>
        </div>
        <div id="mne-filter-sheet-body" class="flex-1 overflow-y-auto p-5" data-lenis-prevent></div>
        <div class="px-5 py-3.5 border-t border-ink/20 bg-paper-card grid grid-cols-2 gap-3 shrink-0">
          <button type="button" id="mne-filter-reset-btn" class="editorial-btn-outline min-h-[44px] font-mono text-xs uppercase tracking-wider font-semibold">
            Đặt lại
          </button>
          <button type="button" id="mne-filter-apply-btn" class="editorial-btn-primary min-h-[44px] font-mono text-xs uppercase tracking-wider font-semibold">
            Xem kết quả
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(sheet);
    filterSheetEl = sheet;

    if (window.MNE_FX && typeof window.MNE_FX.enableSwipeSheet === "function") {
      window.MNE_FX.enableSwipeSheet(sheet, sheet.querySelector("#mne-filter-panel"), closeFilterSheet);
    }

    function syncFilterBarState() {
      const checkedCount = filterBoxRef.querySelectorAll('input[type="checkbox"]:checked').length;
      const activeBtn = filterBoxRef.querySelector(".category-btn.bg-ink, .category-btn.bg-accent-800");
      const activeCat = activeBtn ? activeBtn.getAttribute("data-category") || "all" : "all";
      const totalActive = checkedCount + (activeCat !== "all" ? 1 : 0);

      const badge = bar.querySelector("#mne-filter-badge");
      if (badge) {
        badge.textContent = String(totalActive);
        badge.classList.toggle("hidden", totalActive === 0);
      }

      bar.querySelectorAll("[data-mobile-cat]").forEach((pill) => {
        const isAct = pill.getAttribute("data-mobile-cat") === activeCat;
        pill.className = isAct
          ? "mne-mobile-sheet-trigger px-3.5 min-h-[44px] border border-ink bg-ink text-paper rounded-[2px] font-mono text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          : "mne-mobile-sheet-trigger px-3.5 min-h-[44px] border border-ink/25 bg-paper-card text-ink rounded-[2px] font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors";
      });
    }

    bar.querySelector("#mne-open-filter-sheet").addEventListener("click", openFilterSheet);
    sheet.querySelector("#mne-filter-close").addEventListener("click", closeFilterSheet);
    sheet.querySelector("#mne-filter-backdrop").addEventListener("click", closeFilterSheet);
    sheet.querySelector("#mne-filter-apply-btn").addEventListener("click", closeFilterSheet);

    sheet.querySelector("#mne-filter-reset-btn").addEventListener("click", () => {
      filterBoxRef.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
        cb.checked = false;
        cb.dispatchEvent(new Event("change", { bubbles: true }));
      });
      const allBtn = filterBoxRef.querySelector('.category-btn[data-category="all"]');
      if (allBtn) allBtn.click();
      syncFilterBarState();
    });

    bar.querySelector("#mne-mobile-cat-pills").addEventListener("click", (e) => {
      const pill = e.target.closest("[data-mobile-cat]");
      if (!pill) return;
      const cat = pill.getAttribute("data-mobile-cat");
      const target = filterBoxRef.querySelector(`.category-btn[data-category="${cat}"]`);
      if (target) target.click();
      setTimeout(syncFilterBarState, 30);
    });

    filterBoxRef.addEventListener("change", syncFilterBarState);
    filterBoxRef.addEventListener("click", (e) => {
      if (e.target.closest(".category-btn")) {
        setTimeout(syncFilterBarState, 30);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024 && activeOverlay === "filter") {
        closeFilterSheet();
      }
    });

    syncFilterBarState();
    if (window.MNE_ICONS) window.MNE_ICONS.render(bar);
    if (window.MNE_ICONS) window.MNE_ICONS.render(sheet);
  }

  /* ========================================================================
   * 7. Sticky Mobile Product Action Bar (product.html)
   * ====================================================================== */
  function initMobileProductStickyBar() {
    if (CURRENT_FILE !== "product.html") return;
    const addBtn = document.getElementById("add-to-cart");
    const priceEl = document.getElementById("product-price");
    const nameEl = document.getElementById("product-name");
    if (!addBtn || !priceEl || document.getElementById("mne-product-sticky-bar")) return;

    const bar = document.createElement("div");
    bar.id = "mne-product-sticky-bar";
    bar.className =
      "md:hidden fixed left-0 right-0 z-[39] bg-paper-card/95 backdrop-blur-md border-t-2 border-ink px-4 py-2.5 flex items-center justify-between gap-3";
    bar.innerHTML = `
      <div class="min-w-0 flex-1">
        <p id="mne-sticky-name" class="font-display font-bold text-sm text-ink truncate">${esc(nameEl ? nameEl.textContent.trim() : "Món ăn")}</p>
        <p id="mne-sticky-price" class="font-mono font-bold text-sm text-primary-600 tabular-nums">${esc(priceEl.textContent.trim())}</p>
      </div>
      <button type="button" id="mne-sticky-add-btn" class="editorial-btn-primary px-4 min-h-[44px] font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-2 shrink-0">
        <i data-lucide="shopping-cart" class="h-4 w-4"></i>
        <span>Thêm giỏ</span>
      </button>
    `;
    document.body.appendChild(bar);

    function syncProductStickyText() {
      const sName = bar.querySelector("#mne-sticky-name");
      const sPrice = bar.querySelector("#mne-sticky-price");
      if (sName && nameEl) sName.textContent = nameEl.textContent.trim();
      if (sPrice && priceEl) sPrice.textContent = priceEl.textContent.trim();
    }

    const textObs = new MutationObserver(syncProductStickyText);
    textObs.observe(priceEl, { childList: true, characterData: true, subtree: true });
    if (nameEl) {
      textObs.observe(nameEl, { childList: true, characterData: true, subtree: true });
    }

    bar.querySelector("#mne-sticky-add-btn").addEventListener("click", (e) => {
      if (window.MNE_FX && typeof window.MNE_FX.flyToCart === "function") {
        window.MNE_FX.flyToCart(e.currentTarget);
      }
      addBtn.click();
    });

    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const shouldShow = entry && !entry.isIntersecting && !activeOverlay;
          bar.classList.toggle("is-visible", Boolean(shouldShow));
          document.body.classList.toggle("mne-sticky-bar-visible", Boolean(shouldShow));
        },
        { threshold: 0.1 }
      );
      io.observe(addBtn);
    }

    if (window.MNE_ICONS) window.MNE_ICONS.render(bar);
  }

  function getLatestActiveTrackingOrder() {
    let list = [];
    try {
      const hist = JSON.parse(localStorage.getItem("orderHistory") || "[]");
      if (Array.isArray(hist)) list = hist.slice();
    } catch (_) {}
    try {
      const last = JSON.parse(localStorage.getItem("lastOrder") || "null");
      if (last && last.id && !list.some((o) => o && o.id === last.id)) {
        list.unshift(last);
      }
    } catch (_) {}
    return (
      list.find((o) => {
        if (!o || o.deliveryMethod === "pickup") return false;
        const stIdx = typeof o.stageIndex === "number" ? o.stageIndex : null;
        if (stIdx !== null) return stIdx >= 0 && stIdx < 4;
        const s = String(o.status || "").toLowerCase();
        return !s.includes("hủy") && !s.includes("hoàn tất") && !s.includes("thành công");
      }) || null
    );
  }

  function renderLiveOrderPill() {
    const excluded = new Set(["tracking.html", "checkout.html", "login.html", "register.html"]);
    const active = getLatestActiveTrackingOrder();
    const liveDot = document.getElementById("mne-mobile-live-dot");
    if (liveDot) liveDot.classList.toggle("hidden", !active);

    const existing = document.getElementById("mne-live-order-pill");
    if (excluded.has(CURRENT_FILE) || !active) {
      if (existing) existing.remove();
      return;
    }

    let pill = existing;
    if (!pill) {
      pill = document.createElement("a");
      pill.id = "mne-live-order-pill";
      pill.className =
        "fixed left-4 sm:left-6 z-40 inline-flex items-center gap-2.5 px-3.5 py-2.5 bg-ink text-paper border-2 border-primary-600 rounded-[2px] shadow-ink-offset-sm hover:bg-primary-600 transition-colors max-w-[calc(100vw-2rem)]";
      document.body.appendChild(pill);
    }

    const etaText = active.etaMinutes ? `${active.etaMinutes}p` : "Đang giao";
    pill.href = `tracking.html?id=${encodeURIComponent(active.id)}`;
    pill.innerHTML = `
      <span class="w-2.5 h-2.5 rounded-full bg-accent-400 animate-pulse shrink-0"></span>
      <span class="font-mono text-[11px] uppercase tracking-wider font-bold truncate">
        #${esc(active.id)} · ${esc(active.status || "Đang xử lý")} (${esc(etaText)})
      </span>
      <i data-lucide="navigation" class="h-3.5 w-3.5 shrink-0"></i>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  window.addEventListener("mne:order-updated", renderLiveOrderPill);
  window.addEventListener("storage", (e) => {
    if (!e || e.key === "orderHistory" || e.key === "lastOrder") {
      renderLiveOrderPill();
    }
  });

  window.MNE_UX = {
    openCartDrawer,
    closeCartDrawer,
    openSearch,
    closeSearch,
    openQuickView,
    closeQuickView,
    openVoucherWallet,
    closeVoucherWallet,
    openFilterSheet,
    closeFilterSheet,
    ensureCatalog,
    renderLiveOrderPill,
  };

  window.MNE_KIT = {
    confirm: openConfirmModal,
    openVoucherWallet,
    closeVoucherWallet,
    openFilterSheet,
    closeFilterSheet,
    renderLiveOrderPill,
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectHeaderSearchTrigger();
    injectMobileBottomNav();
    initMobileFilterSheet();
    initMobileProductStickyBar();
    if (window.MNE_THEME) window.MNE_THEME.set(window.MNE_THEME.get(), true);
    if (CURRENT_FILE === "product.html" && window.MNE_RECENT) {
      const pid = new URLSearchParams(window.location.search).get("id");
      if (pid) window.MNE_RECENT.add(pid);
    }
    renderRecentlyViewedStrip();
    renderLiveOrderPill();
    document
      .querySelectorAll("[data-wishlist-id], .favorite-btn[data-id]")
      .forEach((btn) => {
        const id =
          btn.getAttribute("data-wishlist-id") || btn.getAttribute("data-id");
        if (id) syncPageWishlistButtons(id, isWishlistItem(id));
      });
    if (window.updateCartCount) window.updateCartCount();
    if (window.lucide) window.lucide.createIcons();
  });
})();
