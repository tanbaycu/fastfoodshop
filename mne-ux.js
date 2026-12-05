/**
 * mne-ux.js - Mini-Cart Drawer, Global Search Palette (Ctrl+K), Quick-View Modal,
 * 3-Mode Theme Popover, Confirm Dialog, Voucher Wallet, Mobile Bottom Nav & Filter Sheet
 * Aligned with ui-ux skill (overlay.md, choice-controls.md, quantity-input.md, shell.md)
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
    if (window.products && window.shopProducts) return Promise.resolve();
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
      return { id, source: "shop", sourceLabel: "Cửa hàng", ...window.shopProducts[id] };
    }
    return null;
  }

  function getAllCatalogEntries() {
    const entries = [];
    if (window.products) {
      Object.entries(window.products).forEach(([id, item]) => {
        entries.push({ id, source: "menu", sourceLabel: "Thực đơn", ...item });
      });
    }
    if (window.shopProducts) {
      Object.entries(window.shopProducts).forEach(([id, item]) => {
        entries.push({ id, source: "shop", sourceLabel: "Cửa hàng", ...item });
      });
    }
    return entries;
  }

  /* ========================================================================
   * Shared Overlay Scroll Lock & Focus Restore (overlay.md)
   * ====================================================================== */
  let activeOverlay = null;
  let lastFocusedEl = null;

  function lockBodyForOverlay(name) {
    if (!activeOverlay) {
      lastFocusedEl =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    activeOverlay = name;
    document.body.classList.add("mne-overlay-open");
    if (window.lenis && typeof window.lenis.stop === "function") {
      window.lenis.stop();
    }
  }

  function releaseBodyIfNoOverlay(delayMs = 0) {
    activeOverlay = null;
    const finish = () => {
      if (activeOverlay) return;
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
    };
    if (delayMs > 0) setTimeout(finish, delayMs);
    else finish();
  }

  function closeOtherOverlays(except) {
    if (except !== "cart" && activeOverlay === "cart") hideDrawerDomOnly();
    if (except !== "search" && activeOverlay === "search") hideSearchDomOnly();
    if (except !== "quickview" && activeOverlay === "quickview") hideQuickViewDomOnly();
    if (except !== "voucher" && activeOverlay === "voucher") hideVoucherDomOnly();
    if (except !== "confirm" && activeOverlay === "confirm") hideConfirmDomOnly(false);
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
   * 1. Slide-Over Mini-Cart Drawer (overlay.md: 500ms in / 350ms out, bg-black/15)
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
      <div id="mne-cart-backdrop" class="absolute inset-0 bg-black/35"></div>
      <aside id="mne-cart-panel" tabindex="-1" class="ck-panel flex flex-col outline-none">
        <span class="ck-handle" aria-hidden="true"></span>
        <div class="ck-head">
          <div class="min-w-0">
            <p class="ck-eyebrow">Phiếu gọi món · <span id="mne-drawer-count" class="tabular-nums">0 món</span></p>
            <h2 id="mne-cart-drawer-title" class="ck-title">Giỏ <span class="ed-italic">của bạn</span></h2>
          </div>
          <button type="button" id="mne-cart-close" class="ck-close" aria-label="Đóng giỏ hàng">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div id="mne-drawer-freeship" class="shrink-0 border-b border-border px-5 py-3"></div>

        <div id="mne-drawer-scroll" class="flex-1 overflow-y-auto px-5 py-4 space-y-5" data-lenis-prevent>
          <div id="mne-drawer-items"></div>
          <div id="mne-drawer-upsell" class="hidden pt-4 border-t border-border"></div>
        </div>

        <div id="mne-drawer-footer" class="ck-foot shrink-0 space-y-3">
          <div class="space-y-1.5 text-sm">
            <div class="flex items-center justify-between text-muted">
              <span>Tạm tính</span>
              <span id="mne-drawer-subtotal" class="font-medium text-foreground tabular-nums whitespace-nowrap">0₫</span>
            </div>
            <div class="flex items-center justify-between text-muted">
              <span>Phí giao hàng</span>
              <span id="mne-drawer-shipping" class="tabular-nums whitespace-nowrap">0₫</span>
            </div>
            <div id="mne-drawer-voucher-row" class="hidden flex items-center justify-between text-success">
              <span id="mne-drawer-voucher-label">Giảm giá</span>
              <span id="mne-drawer-voucher-amount" class="font-medium tabular-nums whitespace-nowrap">-0₫</span>
            </div>
            <div class="pt-1">
              <button type="button" data-open-vouchers class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline cursor-pointer outline-none">
                <i data-lucide="ticket" class="h-4 w-4"></i>
                <span id="mne-drawer-voucher-cta">Chọn mã ưu đãi</span>
              </button>
            </div>
            <div class="ck-total-row">
              <span class="text-muted">Tổng ước tính</span>
              <span id="mne-drawer-total" class="ck-total tabular-nums whitespace-nowrap">0₫</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <a href="cart.html" class="ed-pill ed-pill-line justify-center">
              Xem giỏ hàng
            </a>
            <a href="checkout.html" id="mne-drawer-checkout" class="ed-pill ed-pill-ink justify-center">
              <span>Thanh toán</span>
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
        if (window.showToast) window.showToast("Đã bỏ món khỏi giỏ hàng", null, "check-circle-2", "info");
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
          if (window.showToast) window.showToast(`Đã thêm ${prod.name}`);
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
      } catch {}
    }
    prevFreeshipUnlocked = unlocked;

    wrap.querySelector("#mne-drawer-count").textContent = `${totalCount} món`;

    const freeshipBox = wrap.querySelector("#mne-drawer-freeship");
    freeshipBox.innerHTML = `
      <div class="mb-2 flex items-center justify-between gap-2 text-xs">
        <span class="${unlocked ? "font-medium text-success" : "text-muted"}">
          ${
            !cart.length
              ? `Miễn phí giao hàng cho đơn từ ${fmt(threshold)}`
              : unlocked
                ? "Đơn hàng đã đủ điều kiện miễn phí giao hàng"
                : `Thêm <span class="font-medium text-foreground tabular-nums">${fmt(remaining)}</span> để miễn phí giao hàng`
          }
        </span>
        <span class="font-medium tabular-nums ${unlocked ? "text-success" : "text-muted"}">${pct}%</span>
      </div>
      <div class="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div class="mne-freeship-bar-fill h-full rounded-full ${unlocked ? "bg-success" : "bg-primary"}" style="width: ${pct}%"></div>
      </div>
    `;

    const itemsBox = wrap.querySelector("#mne-drawer-items");
    const checkoutLink = wrap.querySelector("#mne-drawer-checkout");

    if (!cart.length) {
      itemsBox.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12 text-center">
          <div class="mb-3 flex size-12 items-center justify-center rounded-full bg-background text-muted">
            <i data-lucide="shopping-bag" class="h-5 w-5"></i>
          </div>
          <p class="text-sm font-medium text-foreground">Giỏ hàng đang trống</p>
          <p class="mt-1 max-w-xs text-sm text-muted text-pretty">Chọn món từ thực đơn để bắt đầu đơn hàng của bạn.</p>
          <div class="mt-4 flex flex-wrap justify-center gap-2">
            <a href="menu.html" class="ed-pill ed-pill-ink">Xem thực đơn</a>
            <button type="button" data-open-search class="ed-pill ed-pill-line">Tìm món</button>
          </div>
        </div>
      `;
      checkoutLink.classList.add("opacity-50", "pointer-events-none");
      checkoutLink.setAttribute("aria-disabled", "true");
    } else {
      checkoutLink.classList.remove("opacity-50", "pointer-events-none");
      checkoutLink.removeAttribute("aria-disabled");
      itemsBox.innerHTML = `<ol class="ck-items">${cart
        .map((item, idx) => {
          const extrasStr = (item.extras || [])
            .map((e) => (typeof e === "object" && e !== null ? e.name : e))
            .filter(Boolean)
            .join(", ");
          return `
            <li class="ck-item">
              <span class="ck-num" aria-hidden="true">${String(idx + 1).padStart(2, "0")}</span>
              <a href="product.html?id=${encodeURIComponent(item.id)}" class="ck-photo">
                <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy" class="h-full w-full object-cover">
              </a>
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <a href="product.html?id=${encodeURIComponent(item.id)}" class="ck-name hover:text-primary line-clamp-2 text-pretty">${esc(item.name)}</a>
                  <button type="button" data-drawer-remove data-index="${idx}" class="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-danger-bg hover:text-danger transition-colors cursor-pointer outline-none" aria-label="Bỏ ${esc(item.name)}">
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
                  </button>
                </div>
                <p class="mt-0.5 text-xs text-muted line-clamp-1">
                  ${esc(item.size || "Thường")}${extrasStr ? ` · +${esc(extrasStr)}` : ""}
                </p>
                ${item.notes ? `<p class="mt-0.5 text-xs text-muted line-clamp-1">Ghi chú: ${esc(item.notes)}</p>` : ""}
                <div class="mt-2.5 flex items-center justify-between gap-2">
                  <div class="ck-qty">
                    <button type="button" data-drawer-qty="dec" data-index="${idx}" class="inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-foreground/5 hover:text-foreground cursor-pointer outline-none" aria-label="Giảm số lượng ${esc(item.name)}">
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>
                    </button>
                    <span class="w-7 text-center text-sm font-medium tabular-nums text-foreground">${item.quantity}</span>
                    <button type="button" data-drawer-qty="inc" data-index="${idx}" class="inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-foreground/5 hover:text-foreground cursor-pointer outline-none" aria-label="Tăng số lượng ${esc(item.name)}">
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                    </button>
                  </div>
                  <span class="ck-price tabular-nums whitespace-nowrap">${fmt(item.totalPrice)}</span>
                </div>
              </div>
            </li>
          `;
        })
        .join("")}</ol>`;
    }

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
          <p class="mb-2.5 text-xs font-medium text-muted">Gợi ý thêm để đủ Freeship</p>
          <div class="space-y-2">
            ${candidates
              .map(
                (p) => `
              <div class="flex items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface p-2.5">
                <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" class="size-11 shrink-0 rounded-lg object-cover bg-background">
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-foreground truncate">${esc(p.name)}</p>
                  <p class="text-xs text-muted tabular-nums whitespace-nowrap">${fmt(p.price)}</p>
                </div>
                <button type="button" data-drawer-upsell-add="${esc(p.id)}" class="ui-btn ui-btn-outline ui-btn-sm shrink-0">
                  Thêm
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
      shipEl.className = "text-muted tabular-nums whitespace-nowrap";
    } else if (shipping === 0) {
      shipEl.textContent = "Miễn phí";
      shipEl.className = "font-medium text-success whitespace-nowrap";
    } else {
      shipEl.textContent = fmt(shipping);
      shipEl.className = "text-foreground tabular-nums whitespace-nowrap";
    }

    const vRow = wrap.querySelector("#mne-drawer-voucher-row");
    const vLbl = wrap.querySelector("#mne-drawer-voucher-label");
    const vAmt = wrap.querySelector("#mne-drawer-voucher-amount");
    const vCta = wrap.querySelector("#mne-drawer-voucher-cta");
    if (voucherCheck.valid && cart.length) {
      vRow.classList.remove("hidden");
      vLbl.innerHTML = `Ưu đãi (<span class="font-mono">${esc(voucherCheck.code)}</span>)`;
      vAmt.textContent = `-${fmt(discountAmt)}`;
      vCta.textContent = `Đang dùng ${voucherCheck.code} · Đổi mã`;
    } else {
      vRow.classList.add("hidden");
      vCta.textContent = "Chọn mã ưu đãi";
    }

    wrap.querySelector("#mne-drawer-total").textContent = fmt(total);

    if (window.initSafeImages) window.initSafeImages(wrap);
    if (window.lucide) window.lucide.createIcons({ nodes: [wrap] });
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
    }, 360);
  }

  async function openCartDrawer() {
    if (typeof window.ensureOverlayStyles === "function") {
      await window.ensureOverlayStyles();
    }
    closeOtherOverlays("cart");
    const wrap = ensureDrawerDom();
    renderCartDrawer();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    document.body.classList.add("mne-cart-open");
    lockBodyForOverlay("cart");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const panel = wrap.querySelector("#mne-cart-panel");
      if (panel) panel.focus({ preventScroll: true });
      const scroller = wrap.querySelector("#mne-drawer-scroll");
      if (window.flashScrollbar && scroller) window.flashScrollbar(scroller);
    });

    ensureCatalog().then(() => {
      if (activeOverlay === "cart") renderCartDrawer();
    });
  }

  function closeCartDrawer() {
    hideDrawerDomOnly();
    if (activeOverlay === "cart") releaseBodyIfNoOverlay(360);
  }

  /* ========================================================================
   * 2. Global Search Command Palette (overlay.md: pinned top-[15vh], max-w-xl)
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
    wrap.className = "fixed inset-0 z-[75] hidden flex items-start justify-center p-2.5 pt-3 sm:p-4 sm:pt-[12vh]";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-search-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-search-backdrop" class="absolute inset-0 bg-black/35"></div>
      <div class="mne-modal-panel sr-panel relative z-10 flex max-h-[86dvh] sm:max-h-[76vh] w-full max-w-xl flex-col overflow-hidden">
        <h2 id="mne-search-title" class="sr-only">Tìm kiếm món ăn và đặc sản</h2>

        <div class="sr-head flex h-16 shrink-0 items-center gap-3 px-4 sm:px-5">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-muted" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <label for="mne-search-input" class="sr-only">Tìm món ăn hoặc đặc sản</label>
          <input
            type="search"
            id="mne-search-input"
            placeholder="Tìm cơm tấm, phở bò, bún chả, nem cua bể…"
            autocomplete="off"
            class="min-w-0 flex-1 bg-transparent text-base sm:text-[0.95rem] text-foreground placeholder:text-muted outline-none"
          >
          <kbd class="hidden sm:inline-flex items-center rounded-full border border-border-strong px-2.5 py-0.5 font-mono text-xs text-muted">ESC</kbd>
          <button type="button" id="mne-search-clear" class="hidden inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-item-hover hover:text-foreground cursor-pointer outline-none" aria-label="Xóa từ khóa">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          <button type="button" id="mne-search-close" class="sr-close inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong text-foreground cursor-pointer outline-none" aria-label="Đóng tìm kiếm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="sr-scopes flex shrink-0 items-center gap-1.5 px-4 sm:px-5 py-2.5">
          <button type="button" class="mne-search-scope sr-scope is-active" data-scope="all">
            Tất cả
          </button>
          <button type="button" class="mne-search-scope sr-scope" data-scope="menu">
            Thực đơn
          </button>
          <button type="button" class="mne-search-scope sr-scope" data-scope="shop">
            Cửa hàng
          </button>
        </div>

        <div id="mne-search-results" role="listbox" class="flex-1 overflow-y-auto px-3 sm:px-4 py-3 [scrollbar-gutter:stable] space-y-4" data-lenis-prevent></div>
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
    }, 180);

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
          btn.classList.toggle("is-active", active);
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
          if (window.showToast) window.showToast(`Đã thêm ${prod.name}`);
        }
        return;
      }

      if (e.target.closest("[data-quick-view]")) {
        saveRecentSearch(input.value);
        return;
      }

      if (e.target.closest("a.mne-search-link")) {
        saveRecentSearch(input.value);
      }
    });

    return wrap;
  }

  function syncSelectedRow(rows) {
    rows.forEach((row, i) => {
      const isSelected = i === searchSelectedIdx;
      row.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isSelected) row.scrollIntoView({ block: "nearest" });
    });
  }

  function renderResultRowHtml(item, idx) {
    const isSel = idx === searchSelectedIdx;
    return `
      <div class="mne-search-item sr-row flex items-center justify-between gap-3 px-2.5 py-2 transition-colors" role="option" aria-selected="${isSel ? "true" : "false"}">
        <a href="product.html?id=${encodeURIComponent(item.id)}" class="mne-search-link flex min-w-0 flex-1 items-center gap-3 outline-none">
          <span class="sr-thumb">
            <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy" class="h-full w-full object-cover">
          </span>
          <div class="min-w-0 flex-1">
            <p class="sr-name truncate text-foreground" title="${esc(item.name)}">${esc(item.name)}</p>
            <p class="sr-cat truncate">${esc(catName(item.category))}</p>
          </div>
        </a>
        <div class="flex shrink-0 items-center gap-2">
          <span class="sr-price text-foreground tabular-nums whitespace-nowrap">${fmt(item.price)}</span>
          <button type="button" data-search-add="${esc(item.id)}" class="ed-pill ed-pill-line !min-h-8 !px-3 !text-xs">
            Thêm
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
      container.innerHTML = `<p class="py-10 text-center text-sm text-muted">Đang tải danh mục món ăn…</p>`;
      return;
    }

    const scoped = allEntries.filter(
      (item) => searchScope === "all" || item.source === searchScope
    );

    if (!normQuery) {
      const recents = getRecentSearches();
      const popular = ["Cơm tấm", "Phở bò", "Bún chả", "Trà sữa", "Nem cua bể", "Cà phê"];
      const featuredIds = ["com-suon", "pho-bo", "bun-cha", "nem-cua-be-hop"];
      let featured = featuredIds
        .map((id) => scoped.find((e) => e.id === id))
        .filter(Boolean);
      if (!featured.length) featured = scoped.slice(0, 4);
      if (searchSelectedIdx >= featured.length) searchSelectedIdx = 0;

      container.innerHTML = `
        ${
          recents.length
            ? `<div class="px-2 pt-1">
                <div class="mb-2 flex items-center justify-between">
                  <span class="text-xs font-medium text-muted">Tìm gần đây</span>
                  <button type="button" id="mne-clear-recent-search" class="text-xs text-muted hover:text-foreground cursor-pointer outline-none">Xóa</button>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${recents
                    .map(
                      (term) =>
                        `<button type="button" data-search-chip="${esc(term)}" class="h-8 rounded-full border border-border-strong bg-surface px-3 text-xs text-foreground hover:bg-item-hover cursor-pointer outline-none">${esc(term)}</button>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
        <div class="px-2 pt-1">
          <span class="mb-2 block text-xs font-medium text-muted">Tìm nhanh</span>
          <div class="flex flex-wrap gap-1.5">
            ${popular
              .map(
                (term) =>
                  `<button type="button" data-search-chip="${esc(term)}" class="h-8 rounded-full border border-border-strong bg-surface px-3 text-xs text-foreground hover:bg-item-hover cursor-pointer outline-none">${esc(term)}</button>`
              )
              .join("")}
          </div>
        </div>
        <div>
          <span class="mb-1 block px-2.5 text-xs font-medium text-muted">Món nổi bật</span>
          <div class="space-y-0.5">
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
        container.innerHTML = `<p class="py-10 text-center text-sm text-muted">Không có món nào khớp. Thử gõ ngắn hơn.</p>`;
      } else {
        if (searchSelectedIdx >= matches.length) searchSelectedIdx = 0;
        container.innerHTML = `
          <p class="px-2.5 text-xs text-muted">${matches.length} kết quả</p>
          <div class="space-y-0.5">
            ${matches.map((item, idx) => renderResultRowHtml(item, idx)).join("")}
          </div>
        `;
      }
    }

    if (window.initSafeImages) window.initSafeImages(container);
    if (window.lucide) window.lucide.createIcons({ nodes: [container] });
  }

  function hideSearchDomOnly() {
    if (!searchModalEl) return;
    searchModalEl.classList.remove("is-open");
    searchModalEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "search" && searchModalEl) {
        searchModalEl.classList.add("hidden");
      }
    }, 140);
  }

  async function openSearch() {
    if (typeof window.ensureOverlayStyles === "function") {
      await window.ensureOverlayStyles();
    }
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
      const list = wrap.querySelector("#mne-search-results");
      if (window.flashScrollbar && list) window.flashScrollbar(list);
    });

    ensureCatalog().then(() => {
      if (activeOverlay === "search") renderSearchResults();
    });
  }

  function closeSearch() {
    hideSearchDomOnly();
    if (activeOverlay === "search") releaseBodyIfNoOverlay(140);
  }

  /* ========================================================================
   * 3. Quick-View Dish Customization Modal (I20: does not dismiss on backdrop)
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
    wishlist = exists ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    try {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
    } catch {}
    const nextFav = !exists;
    syncPageWishlistButtons(id, nextFav);
    if (window.showToast) {
      const prod = !explicitName ? getCatalogById(id) : null;
      const label = explicitName || (prod && prod.name) || "món ăn";
      window.showToast(
        nextFav ? `Đã lưu ${label}` : `Đã bỏ lưu ${label}`,
        null,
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
        const icon = btn.querySelector("svg, i, .mne-ph-icon");
        btn.classList.toggle("text-primary", isFav);
        btn.classList.toggle("text-muted", !isFav);
        btn.setAttribute("aria-pressed", isFav ? "true" : "false");
        if (icon) {
          icon.classList.toggle("text-primary", isFav);
        }
      });
  }

  function ensureQuickViewDom() {
    if (quickViewEl) return quickViewEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-quickview-modal";
    wrap.className = "fixed inset-0 z-[80] hidden flex items-end md:items-center justify-center p-0 md:p-6";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-qv-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-qv-backdrop" class="absolute inset-0 bg-black/45"></div>
      <div class="mne-modal-panel qv-panel relative z-10 flex w-full flex-col overflow-hidden">
        <span class="qv-handle" aria-hidden="true"></span>
        <button type="button" id="mne-qv-close" class="qv-close" aria-label="Đóng xem nhanh">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
        <div id="mne-qv-body" class="qv-body grid grid-cols-1 md:grid-cols-12" data-lenis-prevent></div>
      </div>
    `;
    document.body.appendChild(wrap);
    quickViewEl = wrap;

    wrap.querySelector("#mne-qv-close").addEventListener("click", closeQuickView);
    /* I20: Modal contains form inputs (notes/options) — do NOT dismiss on backdrop click */

    wrap.addEventListener("click", (e) => {
      if (!qvState) return;

      const thumb = e.target.closest("[data-qv-thumb]");
      if (thumb) {
        const src = thumb.getAttribute("data-qv-thumb");
        const mainImg = wrap.querySelector("#mne-qv-main-img");
        if (mainImg && src) mainImg.src = src;
        wrap.querySelectorAll("[data-qv-thumb]").forEach((t) => {
          t.classList.toggle("border-primary", t === thumb);
          t.classList.toggle("border-border-strong", t !== thumb);
        });
        return;
      }

      const wishBtn = e.target.closest("#mne-qv-wishlist");
      if (wishBtn) {
        const nextFav = toggleWishlistItem(qvState.id, qvState.prod && qvState.prod.name);
        wishBtn.setAttribute("aria-pressed", nextFav ? "true" : "false");
        wishBtn.classList.toggle("text-primary", nextFav);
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
        if (window.showToast) window.showToast(`Đã thêm ${dishName} vào giỏ`);
      }
    });

    wrap.addEventListener("change", (e) => {
      if (!qvState) return;
      const sizeRadio = e.target.closest("[data-qv-size-index]");
      if (sizeRadio) {
        qvState.sizeIdx = parseInt(sizeRadio.getAttribute("data-qv-size-index"), 10) || 0;
        recomputeQuickViewPrice();
        return;
      }
      const checkbox = e.target.closest("[data-qv-extra-index]");
      if (checkbox) {
        const idx = parseInt(checkbox.getAttribute("data-qv-extra-index"), 10);
        if (checkbox.checked) qvState.extraIndices.add(idx);
        else qvState.extraIndices.delete(idx);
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

    qvState = { id, prod, sizeIdx: 0, extraIndices: new Set(), qty: 1 };

    body.innerHTML = `
      <div class="qv-media md:col-span-5">
        <div class="qv-photo">
          <img id="mne-qv-main-img" src="${esc(images[0] || FALLBACK_IMAGE)}" alt="${esc(prod.name)}">
        </div>
        ${
          images.length > 1
            ? `<div class="qv-thumbs">
                ${images
                  .slice(0, 4)
                  .map(
                    (img, i) => `
                  <button type="button" data-qv-thumb="${esc(img)}" class="qv-thumb ${i === 0 ? "border-primary" : "border-border-strong"}" aria-label="Xem ảnh ${i + 1}">
                    <img src="${esc(img)}" alt="" loading="lazy">
                  </button>
                `
                  )
                  .join("")}
              </div>`
            : ""
        }
        <span class="qv-rating tabular-nums"><i data-lucide="star" class="h-3.5 w-3.5"></i>${prod.rating || 5} · ${prod.reviewCount || 0} đánh giá</span>
      </div>

      <div class="qv-main md:col-span-7">
        <div class="qv-scroll" data-lenis-prevent>
          <div class="flex items-start justify-between gap-3 pr-10 md:pr-12">
            <div class="min-w-0">
              <p class="qv-eyebrow">${esc(catName(prod.category))}</p>
              <h2 id="mne-qv-title" class="qv-title">${esc(prod.name)}</h2>
            </div>
          </div>
          <p class="qv-desc">${esc(prod.description)}</p>

          <fieldset class="qv-group">
            <legend class="qv-legend"><span>01</span>Khẩu phần</legend>
            <div class="qv-sizes">
              ${sizes
                .map(
                  (s, idx) => `
                <label class="qv-size">
                  <input type="radio" name="mne-qv-size" data-qv-size-index="${idx}" ${idx === 0 ? "checked" : ""} class="sr-only">
                  <span class="qv-size-name">${esc(s.name)}</span>
                  <span class="qv-size-price tabular-nums">${s.price > 0 ? `+${fmt(s.price)}` : "Giá gốc"}</span>
                </label>
              `
                )
                .join("")}
            </div>
          </fieldset>

          ${
            extras.length
              ? `<fieldset class="qv-group">
                  <legend class="qv-legend"><span>02</span>Thêm món kèm</legend>
                  <div class="qv-extras">
                    ${extras
                      .map(
                        (ex, idx) => `
                      <label class="pd-extra">
                        <input type="checkbox" data-qv-extra-index="${idx}" class="sr-only">
                        <span class="pd-extra-mark" aria-hidden="true"></span>
                        <span>${esc(ex.name)}</span>
                        <span class="pd-extra-price tabular-nums">${ex.price > 0 ? `+${fmt(ex.price)}` : "0₫"}</span>
                      </label>
                    `
                      )
                      .join("")}
                  </div>
                </fieldset>`
              : ""
          }

          <div class="qv-group">
            <label for="mne-qv-notes" class="qv-legend"><span>${extras.length ? "03" : "02"}</span>Dặn bếp</label>
            <input type="text" id="mne-qv-notes" placeholder="VD: Ít hành, không ớt..." class="ui-input">
          </div>
        </div>

        <div class="qv-bar">
          <div class="qv-bar-price">
            <span class="qv-bar-label">Tạm tính</span>
            <span id="mne-qv-price" class="qv-bar-total tabular-nums">${fmt(prod.price)}</span>
          </div>
          <div class="ui-qty shrink-0">
            <button type="button" id="mne-qv-qty-dec" class="ui-qty-btn" aria-label="Giảm số lượng"><span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></span></button>
            <span id="mne-qv-qty" class="ui-qty-input inline-flex items-center justify-center tabular-nums">1</span>
            <button type="button" id="mne-qv-qty-inc" class="ui-qty-btn" aria-label="Tăng số lượng"><span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span></button>
          </div>
          <button type="button" id="mne-qv-add-btn" class="ed-pill ed-pill-ink qv-add">
            <span>Thêm · <span id="mne-qv-add-total" class="tabular-nums">${fmt(prod.price)}</span></span>
          </button>
        </div>
        <div class="qv-foot">
          <a href="product.html?id=${encodeURIComponent(id)}" class="qv-link">Mở trang món đầy đủ</a>
          <button type="button" id="mne-qv-wishlist" class="qv-fav ${isFav ? "text-primary" : "text-muted"}" aria-label="Lưu vào yêu thích" aria-pressed="${isFav ? "true" : "false"}">
            <i data-lucide="heart" class="h-4 w-4"></i><span>Lưu món</span>
          </button>
        </div>
      </div>
    `;

    recomputeQuickViewPrice();
    if (window.initSafeImages) window.initSafeImages(wrap);
    if (window.lucide) window.lucide.createIcons({ nodes: [wrap] });
  }

  function hideQuickViewDomOnly() {
    if (!quickViewEl) return;
    quickViewEl.classList.remove("is-open");
    quickViewEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "quickview" && quickViewEl) {
        quickViewEl.classList.add("hidden");
      }
    }, 140);
  }

  async function openQuickView(id) {
    if (!id) return;
    await Promise.all([
      ensureCatalog(),
      typeof window.ensureOverlayStyles === "function"
        ? window.ensureOverlayStyles()
        : Promise.resolve(),
    ]);
    const prod = getCatalogById(id);
    if (!prod) {
      if (window.showToast) window.showToast("Không tìm thấy món ăn này", null, "alert-circle", "warning");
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
      const firstInput = wrap.querySelector("input[type='radio'], #mne-qv-notes");
      if (firstInput) firstInput.focus({ preventScroll: true });
    });
  }

  function closeQuickView() {
    hideQuickViewDomOnly();
    if (activeOverlay === "quickview") releaseBodyIfNoOverlay(140);
  }

  /* ========================================================================
   * 4. Header Search + 3-Mode Theme Popover + Mobile Bottom Nav (shell.md)
   * ====================================================================== */
  function injectHeaderSearchTrigger() {
    const header = document.querySelector("header");
    if (!header) return false;

    let didInjectTheme = false;
    const actionsGroup =
      header.querySelector("[data-header-actions]") ||
      (header.querySelector('a[href="cart.html"]') &&
        header.querySelector('a[href="cart.html"]').parentNode);

    const anchorTarget =
      header.querySelector("#gift-toggle") ||
      header.querySelector('a[href="cart.html"]');

    if (!document.getElementById("mne-header-search-btn") && actionsGroup && anchorTarget) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mne-header-search-btn";
      btn.setAttribute("data-open-search", "true");
      btn.setAttribute("aria-label", "Tìm kiếm món ăn (Ctrl+K)");
      btn.title = "Tìm kiếm (Ctrl+K)";
      btn.className =
        "inline-flex size-9 items-center justify-center rounded-lg text-sm text-foreground/75 hover:bg-foreground/5 hover:text-foreground transition-colors cursor-pointer outline-none shrink-0";
      btn.innerHTML = `<i data-lucide="search" class="h-4 w-4 shrink-0"></i>`;
      if (window.MNE_ICONS) window.MNE_ICONS.render(btn);
      actionsGroup.insertBefore(btn, anchorTarget);
    }

    let themeWrap = document.getElementById("mne-theme-menu-wrap");
    if (!themeWrap && !document.getElementById("mne-theme-toggle") && actionsGroup && anchorTarget) {
      themeWrap = document.createElement("div");
      themeWrap.className = "relative shrink-0";
      themeWrap.id = "mne-theme-menu-wrap";
      themeWrap.innerHTML = `
        <button
          type="button"
          id="mne-theme-toggle"
          data-theme-toggle="true"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-label="Đổi giao diện Sáng / Tối / Hệ thống"
          title="Giao diện"
          class="inline-flex size-9 items-center justify-center rounded-lg text-sm text-foreground/75 hover:bg-foreground/5 hover:text-foreground transition-colors cursor-pointer outline-none"
        >
          <i data-lucide="sun" class="h-4 w-4 shrink-0"></i>
        </button>
        <div
          id="mne-theme-popover"
          role="menu"
          class="ui-dropdown-menu fixed z-50 flex flex-col gap-1 w-44 rounded-2xl border border-border bg-surface-overlay p-1 shadow-popover"
        >
          <button type="button" role="menuitemradio" data-theme-option="light" aria-checked="false" class="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-foreground hover:bg-item-hover transition-colors cursor-pointer outline-none">
            <i data-lucide="sun" class="h-4 w-4 text-muted"></i>
            <span class="flex-1 text-left">Sáng</span>
            <i data-lucide="check" data-theme-check class="h-4 w-4 text-primary opacity-0"></i>
          </button>
          <button type="button" role="menuitemradio" data-theme-option="dark" aria-checked="false" class="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-foreground hover:bg-item-hover transition-colors cursor-pointer outline-none">
            <i data-lucide="moon" class="h-4 w-4 text-muted"></i>
            <span class="flex-1 text-left">Tối</span>
            <i data-lucide="check" data-theme-check class="h-4 w-4 text-primary opacity-0"></i>
          </button>
          <button type="button" role="menuitemradio" data-theme-option="system" aria-checked="false" class="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-foreground hover:bg-item-hover transition-colors cursor-pointer outline-none">
            <i data-lucide="monitor" class="h-4 w-4 text-muted"></i>
            <span class="flex-1 text-left">Hệ thống</span>
            <i data-lucide="check" data-theme-check class="h-4 w-4 text-primary opacity-0"></i>
          </button>
        </div>
      `;
      if (window.MNE_ICONS) window.MNE_ICONS.render(themeWrap);
      actionsGroup.insertBefore(themeWrap, anchorTarget);
      didInjectTheme = true;
    }

    const toggleBtn = document.getElementById("mne-theme-toggle");
    const pop = document.getElementById("mne-theme-popover");
    themeWrap = themeWrap || (toggleBtn && toggleBtn.parentElement);

    if (toggleBtn && pop && !toggleBtn.dataset.themeMenuBound) {
      toggleBtn.dataset.themeMenuBound = "1";
      const positionThemePopover = () => {
        const rect = toggleBtn.getBoundingClientRect();
        const menuW = 176;
        const left = Math.max(8, Math.min(rect.right - menuW, window.innerWidth - menuW - 8));
        pop.style.top = `${Math.round(rect.bottom + 8)}px`;
        pop.style.left = `${Math.round(left)}px`;
      };
      const setOpen = (next) => {
        if (next) positionThemePopover();
        pop.classList.toggle("is-open", next);
        toggleBtn.setAttribute("aria-expanded", String(next));
      };

      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(!pop.classList.contains("is-open"));
      });

      window.addEventListener("resize", () => {
        if (pop.classList.contains("is-open")) positionThemePopover();
      });
      window.addEventListener("scroll", () => {
        if (pop.classList.contains("is-open")) setOpen(false);
      }, { passive: true });

      pop.addEventListener("click", (e) => {
        const opt = e.target.closest("[data-theme-option]");
        if (!opt) return;
        const val = opt.getAttribute("data-theme-option");
        if (window.MNE_THEME) window.MNE_THEME.set(val, false);
        setOpen(false);
        toggleBtn.focus();
      });

      document.addEventListener("click", (e) => {
        if (themeWrap && !themeWrap.contains(e.target)) setOpen(false);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && pop.classList.contains("is-open")) {
          setOpen(false);
          toggleBtn.focus();
        }
      });
    }

    return didInjectTheme;
  }

  function injectMobileBottomNav() {
    const isLogged =
      window.Auth && typeof window.Auth.isLoggedIn === "function" && window.Auth.isLoggedIn();
    const existingNav = document.getElementById("mne-mobile-bottom-nav");
    if (existingNav) {
      if (!document.body.classList.contains("has-mobile-bottom-nav")) {
        document.body.classList.add("has-mobile-bottom-nav");
      }
      if (isLogged) {
        const accountLink = existingNav.querySelector("[data-mobile-account]");
        if (accountLink) accountLink.setAttribute("href", "profile.html");
      }
      const cartTab = existingNav.querySelector("#mne-tab-cart");
      if (cartTab && cartTab.dataset.bound !== "1") {
        cartTab.dataset.bound = "1";
        cartTab.addEventListener("click", () => {
          if (CURRENT_FILE === "cart.html") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else {
            openCartDrawer();
          }
        });
      }
      return false;
    }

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
    const isTracking = CURRENT_FILE === "tracking.html";
    const isProfile =
      CURRENT_FILE === "profile.html" || CURRENT_FILE === "wishlist.html";

    const nav = document.createElement("nav");
    nav.id = "mne-mobile-bottom-nav";
    nav.setAttribute("aria-label", "Điều hướng di động");
    nav.className = "md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5";

    const tabCls = (active) =>
      `relative flex flex-col items-center justify-center gap-1 text-xs transition-colors outline-none ${
        active ? "font-medium text-primary" : "text-muted hover:text-foreground"
      }`;

    nav.innerHTML = `
      <a href="index.html" class="${tabCls(isHome)}" ${isHome ? 'aria-current="page"' : ""}>
        <i data-lucide="home" class="h-5 w-5"></i>
        <span>Trang chủ</span>
      </a>
      <a href="menu.html" class="${tabCls(isMenu)}" ${isMenu ? 'aria-current="page"' : ""}>
        <i data-lucide="utensils" class="h-5 w-5"></i>
        <span>Thực đơn</span>
      </a>
      <a href="tracking.html" class="${tabCls(isTracking)}" ${isTracking ? 'aria-current="page"' : ""}>
        <span class="relative inline-flex items-center justify-center">
          <i data-lucide="navigation" class="h-5 w-5"></i>
          <span id="mne-mobile-live-dot" class="hidden absolute -right-1 -top-0.5 size-2 rounded-full bg-success"></span>
        </span>
        <span>Theo dõi</span>
      </a>
      <button type="button" id="mne-tab-cart" class="${tabCls(isCart)} cursor-pointer" aria-label="Mở giỏ hàng">
        <span class="relative inline-flex items-center justify-center">
          <i data-lucide="shopping-bag" class="h-5 w-5"></i>
          <span id="mne-mobile-cart-badge" data-cart-badge class="hidden absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-primary-foreground tabular-nums">0</span>
        </span>
        <span>Giỏ hàng</span>
      </button>
      <a href="${accountHref}" data-mobile-account class="${tabCls(isProfile)}" ${isProfile ? 'aria-current="page"' : ""}>
        <i data-lucide="user" class="h-5 w-5"></i>
        <span>Tài khoản</span>
      </a>
    `;

    if (window.MNE_ICONS) window.MNE_ICONS.render(nav);
    document.body.appendChild(nav);
    document.body.classList.add("has-mobile-bottom-nav");

    const cartTab = nav.querySelector("#mne-tab-cart");
    if (cartTab) {
      cartTab.dataset.bound = "1";
      cartTab.addEventListener("click", () => {
        if (CURRENT_FILE === "cart.html") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          openCartDrawer();
        }
      });
    }
    return true;
  }

  /* ========================================================================
   * 5. Confirm Dialog (overlay.md: grid-[auto_1fr], no icons on buttons, rose danger)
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
      <div id="mne-confirm-backdrop" class="absolute inset-0 bg-black/40"></div>
      <div class="mne-modal-panel cf-panel relative z-10 w-full max-w-md p-6">
        <div class="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
          <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-bg text-danger">
            <i data-lucide="alert-triangle" class="h-5 w-5"></i>
          </div>
          <div class="min-w-0">
            <h2 id="mne-confirm-title" class="ed-serif text-2xl leading-tight text-foreground text-balance">Xác nhận thao tác</h2>
            <p id="mne-confirm-msg" class="mt-2 text-sm/6 text-muted text-pretty"></p>
          </div>
        </div>
        <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" id="mne-confirm-cancel" class="ed-pill ed-pill-line justify-center w-full sm:w-auto">
            Hủy
          </button>
          <button type="button" id="mne-confirm-ok" class="ed-pill bg-danger text-white hover:opacity-90 justify-center w-full sm:w-auto">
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
      }, 140);
    }
    const resolver = confirmResolve;
    confirmResolve = null;
    if (activeOverlay === "confirm") releaseBodyIfNoOverlay(140);
    if (typeof resolver === "function") resolver(Boolean(result));
  }

  function openConfirmModal(options = {}) {
    if (typeof confirmResolve === "function") {
      confirmResolve(false);
      confirmResolve = null;
    }
    const resultPromise = new Promise((resolve) => {
      confirmResolve = resolve;
    });
    const revealConfirm = () => {
      closeOtherOverlays("confirm");
      const wrap = ensureConfirmDom();
      wrap.querySelector("#mne-confirm-title").textContent =
        options.title || "Xác nhận thao tác";
      wrap.querySelector("#mne-confirm-msg").textContent =
        options.message || "Hành động này không thể hoàn tác.";
      wrap.querySelector("#mne-confirm-cancel").textContent =
        options.cancelText || "Hủy";
      wrap.querySelector("#mne-confirm-ok").textContent =
        options.confirmText || "Xác nhận";

      if (window.lucide) window.lucide.createIcons({ nodes: [wrap] });
      wrap.classList.remove("hidden");
      wrap.setAttribute("aria-hidden", "false");
      lockBodyForOverlay("confirm");

      requestAnimationFrame(() => {
        wrap.classList.add("is-open");
        const cancelBtn = wrap.querySelector("#mne-confirm-cancel");
        if (cancelBtn) cancelBtn.focus();
      });
    };
    if (typeof window.ensureOverlayStyles === "function") {
      window.ensureOverlayStyles().then(revealConfirm);
    } else {
      revealConfirm();
    }
    return resultPromise;
  }

  /* ========================================================================
   * 6. Voucher Wallet Modal
   * ====================================================================== */
  let voucherModalEl = null;
  let returnToCartAfterVoucher = false;

  const PUBLIC_VOUCHER_ORDER = [
    { code: "12A4", stubLabel: "43%", tag: "Nổi bật", desc: "Giảm 43% cho đơn đầu tiên" },
    { code: "SALE20", stubLabel: "20%", tag: "Phổ biến", desc: "Giảm 20% trên giá trị đơn hàng" },
    { code: "GIAM20", stubLabel: "20%", tag: "Bếp nóng", desc: "Giảm 20% các món ăn nóng" },
    { code: "GIAMGIA30K", stubLabel: "30K", tag: "Tiền mặt", desc: "Trừ thẳng 30.000₫ hóa đơn" },
    { code: "FREESHIP", stubLabel: "SHIP", tag: "Giao hàng", desc: "Miễn phí vận chuyển nội thành" },
    { code: "WELCOME10", stubLabel: "10%", tag: "Thành viên", desc: "Giảm 10% đơn đặt trực tuyến" },
    { code: "GIAM10", stubLabel: "10%", tag: "Ưu đãi", desc: "Giảm 10% tổng tiền món ăn" },
  ];

  function ensureVoucherDom() {
    if (voucherModalEl) return voucherModalEl;
    const wrap = document.createElement("div");
    wrap.id = "mne-voucher-modal";
    wrap.className = "fixed inset-0 z-[85] hidden flex items-end sm:items-center justify-center p-0 sm:p-4";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "mne-voucher-title");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div id="mne-voucher-backdrop" class="absolute inset-0 bg-black/40"></div>
      <div class="mne-modal-panel vw-panel relative z-10 flex max-h-[88dvh] sm:max-h-[84vh] w-full max-w-xl flex-col overflow-hidden">
        <div class="vw-head flex shrink-0 items-start justify-between gap-3 px-5 pt-5 pb-4">
          <div class="min-w-0">
            <p class="ck-eyebrow">Sổ ưu đãi Món Ngon</p>
            <h2 id="mne-voucher-title" class="ck-title">Vé mời <span class="ed-italic">từ bếp</span></h2>
          </div>
          <button type="button" id="mne-voucher-close" class="ck-close" aria-label="Đóng ví ưu đãi">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="mne-voucher-list" class="vw-list flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3" data-lenis-prevent></div>
        <div class="vw-foot flex shrink-0 items-center justify-between gap-3 px-5 py-3.5 text-xs text-muted">
          <span id="mne-voucher-sub-note">Áp dụng tức thì cho giỏ hàng</span>
          <button type="button" id="mne-voucher-clear-btn" class="hidden font-medium text-danger hover:underline cursor-pointer outline-none">Gỡ mã hiện tại</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    voucherModalEl = wrap;

    wrap.querySelector("#mne-voucher-backdrop").addEventListener("click", () => closeVoucherWallet(true));
    wrap.querySelector("#mne-voucher-close").addEventListener("click", () => closeVoucherWallet(true));
    if (window.MNE_FX && typeof window.MNE_FX.enableSwipeSheet === "function") {
      window.MNE_FX.enableSwipeSheet(wrap, wrap.querySelector(".vw-panel"), () => closeVoucherWallet(true));
    }

    wrap.querySelector("#mne-voucher-clear-btn").addEventListener("click", () => {
      localStorage.removeItem("appliedVoucher");
      window.dispatchEvent(new CustomEvent("mne:voucher-updated", { detail: { code: "" } }));
      if (window.showToast) window.showToast("Đã gỡ mã ưu đãi", null, "tag", "info");
      closeVoucherWallet(true);
    });

    wrap.addEventListener("click", (e) => {
      const applyBtn = e.target.closest("[data-apply-wallet-code]");
      if (!applyBtn) return;
      const code = applyBtn.getAttribute("data-apply-wallet-code") || "";
      if (!code) return;
      localStorage.setItem("appliedVoucher", code);
      window.dispatchEvent(new CustomEvent("mne:voucher-updated", { detail: { code } }));
      if (window.showToast) window.showToast(`Đã áp dụng mã ${code}`);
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
      : "Thêm món vào giỏ để tính mức tiết kiệm";

    listEl.innerHTML = PUBLIC_VOUCHER_ORDER.map((meta) => {
      const info = window.MNE_VOUCHERS && window.MNE_VOUCHERS[meta.code];
      if (!info) return "";
      const isApplied = activeCode === meta.code;
      const preview =
        subtotal > 0 && window.calculateVoucherDiscount
          ? window.calculateVoucherDiscount(meta.code, subtotal, "delivery").discountAmount
          : 0;
      return `
        <div class="vw-ticket ${isApplied ? "is-applied" : ""} ${meta.code === "12A4" ? "is-featured" : ""}">
          <div class="vw-stub">
            <span class="vw-stub-val ed-serif">${esc(meta.stubLabel || "%")}</span>
            <span class="vw-stub-tag">${esc(meta.tag)}</span>
          </div>
          <div class="vw-body">
            <div class="flex flex-wrap items-center gap-2">
              <span class="vw-code font-mono">${esc(meta.code)}</span>
              ${isApplied ? '<span class="vw-active-pill">Đang dùng</span>' : ""}
            </div>
            <p class="vw-desc">${esc(meta.desc)}</p>
            ${preview > 0 ? `<p class="vw-save tabular-nums">Tiết kiệm ${fmt(preview)}</p>` : ""}
          </div>
          <div class="vw-cta">
            <button type="button" data-apply-wallet-code="${esc(meta.code)}" class="ed-pill ${isApplied ? "ed-pill-line" : "ed-pill-ink"} !min-h-9 !px-3.5 !text-xs shrink-0">
              ${isApplied ? "Đang dùng" : "Áp mã"}
            </button>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons({ nodes: [wrap] });
  }

  function hideVoucherDomOnly() {
    if (!voucherModalEl) return;
    voucherModalEl.classList.remove("is-open");
    voucherModalEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (activeOverlay !== "voucher" && voucherModalEl) {
        voucherModalEl.classList.add("hidden");
      }
    }, 140);
  }

  async function openVoucherWallet() {
    if (typeof window.ensureOverlayStyles === "function") {
      await window.ensureOverlayStyles();
    }
    returnToCartAfterVoucher = activeOverlay === "cart";
    closeOtherOverlays("voucher");
    const wrap = ensureVoucherDom();
    renderVoucherWallet();
    wrap.classList.remove("hidden");
    wrap.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("voucher");
    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      const list = wrap.querySelector("#mne-voucher-list");
      if (window.flashScrollbar && list) window.flashScrollbar(list);
    });
  }

  function closeVoucherWallet(allowReturnToCart = false) {
    hideVoucherDomOnly();
    const shouldReopenCart = allowReturnToCart && returnToCartAfterVoucher;
    returnToCartAfterVoucher = false;
    if (activeOverlay === "voucher") releaseBodyIfNoOverlay(140);
    if (shouldReopenCart) openCartDrawer();
  }

  /* ========================================================================
   * 7. Recently Viewed Strip (Unified D8 Dish Card)
   * ====================================================================== */
  async function renderRecentlyViewedStrip() {
    if (CURRENT_FILE !== "menu.html" && CURRENT_FILE !== "product.html") return;
    if (!window.MNE_RECENT) return;

    const currentParamId =
      CURRENT_FILE === "product.html"
        ? new URLSearchParams(window.location.search).get("id")
        : null;
    const recentIds = window.MNE_RECENT.get().filter((id) => id && id !== currentParamId);
    if (!recentIds.length) return;

    await ensureCatalog();
    const validItems = recentIds.map((id) => getCatalogById(id)).filter(Boolean).slice(0, 4);
    if (!validItems.length) return;

    let section = document.getElementById("mne-recently-viewed");
    if (!section) {
      section = document.createElement("section");
      section.id = "mne-recently-viewed";
      section.className = "rv-section";
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
      else document.body.appendChild(section);
    }

    section.innerHTML = `
      <div class="rv-wrap mx-auto w-full max-w-[1720px] px-4 sm:px-6">
        <div class="rv-head">
          <h2 class="ed-serif rv-title">Bạn vừa <span class="ed-italic">ngó qua</span></h2>
          <span class="rv-count tabular-nums">${String(validItems.length).padStart(2, "0")} món</span>
        </div>
        <ol class="rv-list">
          ${validItems
            .map(
              (item, i) => `
            <li class="rv-item">
              <span class="rv-num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
              <a href="product.html?id=${encodeURIComponent(item.id)}" class="rv-photo">
                <img src="${esc(item.image || FALLBACK_IMAGE)}" alt="${esc(item.name)}" loading="lazy">
              </a>
              <div class="rv-text">
                <p class="rv-cat">${esc(catName(item.category))}</p>
                <h3 class="rv-name"><a href="product.html?id=${encodeURIComponent(item.id)}">${esc(item.name)}</a></h3>
                <div class="rv-row">
                  <span class="rv-price tabular-nums">${fmt(item.price)}</span>
                  <button type="button" data-quick-view="${esc(item.id)}" class="rv-btn" aria-label="Xem nhanh ${esc(item.name)}">
                    <span>Xem nhanh</span>
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
                  </button>
                </div>
              </div>
            </li>
          `
            )
            .join("")}
        </ol>
      </div>
    `;

    if (window.initSafeImages) window.initSafeImages(section);
    if (window.lucide) window.lucide.createIcons({ nodes: [section] });
  }

  /* ========================================================================
   * 8. Mobile Filter Bottom Sheet (menu.html & shop.html)
   * ====================================================================== */
  let filterSheetEl = null;
  let filterBoxOriginalParent = null;
  let filterBoxRef = null;
  let ensureFilterSheetMounted = null;

  function moveFilterBoxTo(targetContainer, inSheet) {
    if (!filterBoxRef || !targetContainer) return;
    targetContainer.appendChild(filterBoxRef);
    filterBoxRef.classList.toggle("sticky", !inSheet);
    filterBoxRef.classList.toggle("top-20", !inSheet);
    filterBoxRef.classList.toggle("border-0", inSheet);
    filterBoxRef.classList.toggle("p-0", inSheet);
    filterBoxRef.classList.toggle("p-5", !inSheet);
    filterBoxRef.classList.toggle("border", !inSheet);
    filterBoxRef.classList.toggle("bg-transparent", inSheet);
    filterBoxRef.classList.toggle("bg-surface", !inSheet);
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
    }, 360);
    if (activeOverlay === "filter") releaseBodyIfNoOverlay(360);
  }

  async function openFilterSheet() {
    if (typeof window.ensureOverlayStyles === "function") {
      await window.ensureOverlayStyles();
    }
    if (!filterSheetEl && typeof ensureFilterSheetMounted === "function") {
      ensureFilterSheetMounted();
    }
    if (!filterSheetEl || !filterBoxRef) return;
    closeOtherOverlays("filter");
    const bodyEl = filterSheetEl.querySelector("#mne-filter-sheet-body");
    moveFilterBoxTo(bodyEl, true);
    filterSheetEl.classList.remove("hidden");
    filterSheetEl.setAttribute("aria-hidden", "false");
    lockBodyForOverlay("filter");
    requestAnimationFrame(() => {
      filterSheetEl.classList.add("is-open");
      const panel = filterSheetEl.querySelector("#mne-filter-panel");
      if (panel) panel.focus({ preventScroll: true });
    });
  }

  function initMobileFilterSheet() {
    if (CURRENT_FILE !== "menu.html" && CURRENT_FILE !== "shop.html") return;
    const aside = document.querySelector("main aside");
    const mainCol = document.querySelector("main .lg\\:col-span-9");
    if (!aside || !aside.firstElementChild || !mainCol) return;

    filterBoxOriginalParent = aside;
    filterBoxRef = aside.firstElementChild;
    if (!aside.classList.contains("hidden")) {
      aside.classList.add("hidden", "lg:block");
    }

    let bar = document.getElementById("mne-mobile-filter-bar");
    const isPreRendered = Boolean(bar);
    if (bar && bar.dataset.bound === "1") return;

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mne-mobile-filter-bar";
      bar.className = "lg:hidden mb-4 space-y-3 min-w-0";

      const realCatBtns = Array.from(filterBoxRef.querySelectorAll(".category-btn"));
      const pillsHtml = realCatBtns
        .map((btn) => {
          const cat = btn.getAttribute("data-category") || "all";
          const span = btn.querySelector("span");
          const label = span ? span.textContent.trim() : btn.textContent.trim();
          return `<button type="button" data-mobile-cat="${esc(cat)}" class="mne-mobile-sheet-trigger h-9 shrink-0 rounded-full border border-border-strong bg-surface px-3.5 text-sm font-medium text-foreground cursor-pointer outline-none transition-colors">${esc(label)}</button>`;
        })
        .join("");

      bar.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <button type="button" id="mne-open-filter-sheet" class="ui-btn ui-btn-outline h-10">
            <i data-lucide="sliders" class="h-4 w-4 text-muted"></i>
            <span>Bộ lọc</span>
            <span id="mne-filter-badge" class="hidden inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums">0</span>
          </button>
        </div>
        <div data-scroll-fade class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1" id="mne-mobile-cat-pills" role="region" aria-label="Danh mục nhanh">
          ${pillsHtml}
        </div>
      `;
      if (window.MNE_ICONS) window.MNE_ICONS.render(bar);
      mainCol.insertBefore(bar, mainCol.firstChild);
    }
    bar.dataset.bound = "1";

    function syncFilterBarState() {
      const checkedCount = filterBoxRef.querySelectorAll('input[type="checkbox"]:checked').length;
      const activeBtn = filterBoxRef.querySelector('.category-btn[data-active="true"], .category-btn.is-active');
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
          ? "mne-mobile-sheet-trigger h-9 shrink-0 rounded-full border border-transparent bg-foreground px-3.5 text-sm font-medium text-background cursor-pointer outline-none transition-colors"
          : "mne-mobile-sheet-trigger h-9 shrink-0 rounded-full border border-border-strong bg-surface px-3.5 text-sm font-medium text-foreground hover:bg-button-hover cursor-pointer outline-none transition-colors";
      });
    }

    ensureFilterSheetMounted = function () {
      if (filterSheetEl) return filterSheetEl;
      const sheet = document.createElement("div");
      sheet.id = "mne-filter-sheet";
      sheet.className = "fixed inset-0 z-[82] hidden flex items-end justify-center lg:hidden";
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-modal", "true");
      sheet.setAttribute("aria-labelledby", "mne-filter-sheet-title");
      sheet.setAttribute("aria-hidden", "true");
      sheet.innerHTML = `
        <div id="mne-filter-backdrop" class="absolute inset-0 bg-black/35"></div>
        <div id="mne-filter-panel" tabindex="-1" class="relative z-10 flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-surface shadow-modal outline-none">
          <div class="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-5">
            <h2 id="mne-filter-sheet-title" class="ed-serif text-2xl text-foreground">Bộ lọc <span class="ed-italic">thực đơn</span></h2>
            <button type="button" id="mne-filter-close" class="ck-close" aria-label="Đóng bộ lọc">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div id="mne-filter-sheet-body" class="flex-1 overflow-y-auto p-5" data-lenis-prevent></div>
          <div class="grid shrink-0 grid-cols-2 gap-3 border-t border-border bg-surface px-5 py-3.5">
            <button type="button" id="mne-filter-reset-btn" class="ed-pill ed-pill-line justify-center">
              Đặt lại
            </button>
            <button type="button" id="mne-filter-apply-btn" class="ed-pill ed-pill-ink justify-center">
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
      return sheet;
    };

    const openBtn = bar.querySelector("#mne-open-filter-sheet");
    if (openBtn) openBtn.addEventListener("click", openFilterSheet);

    const pillsWrap = bar.querySelector("#mne-mobile-cat-pills");
    if (pillsWrap) {
      pillsWrap.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-mobile-cat]");
        if (!pill) return;
        const cat = pill.getAttribute("data-mobile-cat");
        const target = filterBoxRef.querySelector(`.category-btn[data-category="${cat}"]`);
        if (target) target.click();
        setTimeout(syncFilterBarState, 30);
      });
    }

    filterBoxRef.addEventListener("change", syncFilterBarState);
    filterBoxRef.addEventListener("click", (e) => {
      if (e.target.closest(".category-btn")) setTimeout(syncFilterBarState, 30);
    });

    window.addEventListener(
      "resize",
      () => {
        const isLg =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(min-width: 1024px)").matches;
        if (isLg && activeOverlay === "filter") closeFilterSheet();
      },
      { passive: true }
    );

    if (!isPreRendered) {
      syncFilterBarState();
    } else {
      const checkedCount = filterBoxRef.querySelectorAll('input[type="checkbox"]:checked').length;
      const activeBtn = filterBoxRef.querySelector('.category-btn[data-active="true"], .category-btn.is-active');
      const activeCat = activeBtn ? activeBtn.getAttribute("data-category") || "all" : "all";
      if (checkedCount > 0 || activeCat !== "all") {
        syncFilterBarState();
      }
    }
    setTimeout(() => {
      if (window.initScrollFades) window.initScrollFades(bar);
    }, 1200);
  }

  /* ========================================================================
   * 9. Sticky Mobile Product Bar & Live Order Pill
   * ====================================================================== */
  function isMobileViewport() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 767px)").matches
    );
  }

  let productStickyScheduled = false;

  function scheduleMobileProductStickyBar() {
    if (CURRENT_FILE !== "product.html" || productStickyScheduled) return;
    if (document.getElementById("mne-product-sticky-bar")) return;
    productStickyScheduled = true;

    let mounted = false;
    const mountOnScroll = () => {
      if (mounted || !isMobileViewport()) return;
      mounted = true;
      window.removeEventListener("scroll", mountOnScroll);
      window.removeEventListener("touchmove", mountOnScroll);
      window.removeEventListener("wheel", mountOnScroll);
      initMobileProductStickyBar();
    };

    const armScrollTriggers = () => {
      if (mounted || !isMobileViewport()) return;
      window.addEventListener("scroll", mountOnScroll, { once: true, passive: true });
      window.addEventListener("touchmove", mountOnScroll, { once: true, passive: true });
      window.addEventListener("wheel", mountOnScroll, { once: true, passive: true });
    };

    if (isMobileViewport()) {
      armScrollTriggers();
    } else if (typeof window.matchMedia === "function") {
      const mql = window.matchMedia("(max-width: 767px)");
      const onViewportChange = (e) => {
        if (e.matches) {
          if (typeof mql.removeEventListener === "function") {
            mql.removeEventListener("change", onViewportChange);
          }
          armScrollTriggers();
        }
      };
      if (typeof mql.addEventListener === "function") {
        mql.addEventListener("change", onViewportChange);
      } else {
        const onResizeToMobile = () => {
          if (isMobileViewport()) {
            window.removeEventListener("resize", onResizeToMobile);
            armScrollTriggers();
          }
        };
        window.addEventListener("resize", onResizeToMobile, { passive: true });
      }
    }
  }

  function initMobileProductStickyBar() {
    if (CURRENT_FILE !== "product.html" || !isMobileViewport()) return;
    const addBtn = document.getElementById("add-to-cart");
    const priceEl = document.getElementById("product-price");
    const nameEl = document.getElementById("product-name");
    if (!addBtn || !priceEl || document.getElementById("mne-product-sticky-bar")) return;

    const bar = document.createElement("div");
    bar.id = "mne-product-sticky-bar";
    bar.className =
      "md:hidden fixed inset-x-0 z-[39] flex items-center justify-between gap-3 border-t border-border-strong bg-surface px-4 py-2.5 shadow-popover";
    bar.innerHTML = `
      <div class="min-w-0 flex-1">
        <p id="mne-sticky-name" class="ed-serif truncate text-base text-foreground">${esc(nameEl ? nameEl.textContent.trim() : "Món ăn")}</p>
        <p id="mne-sticky-price" class="ed-serif text-lg text-primary tabular-nums whitespace-nowrap">${esc(priceEl.textContent.trim())}</p>
      </div>
      <button type="button" id="mne-sticky-add-btn" class="ed-pill ed-pill-ink !min-h-11 shrink-0 px-4">
        Thêm vào giỏ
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
    if (nameEl) textObs.observe(nameEl, { childList: true, characterData: true, subtree: true });

    bar.querySelector("#mne-sticky-add-btn").addEventListener("click", (e) => {
      if (window.MNE_FX && typeof window.MNE_FX.flyToCart === "function") {
        window.MNE_FX.flyToCart(e.currentTarget);
      }
      addBtn.click();
    });

    let addBtnScrolledPast = false;
    let inputFocused = false;

    function updateStickyVisibility() {
      const shouldShow = addBtnScrolledPast && !activeOverlay && !inputFocused;
      bar.classList.toggle("is-visible", Boolean(shouldShow));
      document.body.classList.toggle("mne-sticky-bar-visible", Boolean(shouldShow));
    }

    document.addEventListener("focusin", (e) => {
      if (e.target && e.target.matches && e.target.matches("input, textarea, select")) {
        inputFocused = true;
        updateStickyVisibility();
      }
    });
    document.addEventListener("focusout", () => {
      setTimeout(() => {
        const ae = document.activeElement;
        inputFocused = Boolean(ae && ae.matches && ae.matches("input, textarea, select"));
        updateStickyVisibility();
      }, 60);
    });

    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          addBtnScrolledPast = Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.top < 0);
          updateStickyVisibility();
        },
        { threshold: 0.1 }
      );
      io.observe(addBtn);
    }
  }

  function getLatestActiveTrackingOrder() {
    let list = [];
    try {
      const hist = JSON.parse(localStorage.getItem("orderHistory") || "[]");
      if (Array.isArray(hist)) list = hist.slice();
    } catch {}
    try {
      const last = JSON.parse(localStorage.getItem("lastOrder") || "null");
      if (last && last.id && !list.some((o) => o && o.id === last.id)) {
        list.unshift(last);
      }
    } catch {}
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
    const excluded = new Set(["tracking.html", "checkout.html", "thank-you.html", "login.html", "register.html"]);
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
        "fixed left-4 sm:left-6 z-40 inline-flex h-10 max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border border-border-strong bg-surface-overlay px-4 text-sm font-medium text-foreground shadow-popover hover:bg-surface-hover transition-colors";
      document.body.appendChild(pill);
    }

    const etaText = active.etaMinutes ? `${active.etaMinutes} phút` : "Đang giao";
    pill.href = `tracking.html?id=${encodeURIComponent(active.id)}`;
    pill.innerHTML = `
      <span class="size-2 shrink-0 rounded-full bg-success animate-pulse"></span>
      <span class="truncate">
        <span class="font-mono text-xs text-muted">#${esc(active.id)}</span>
        <span class="mx-1 text-muted">·</span>
        <span>${esc(active.status || "Đang giao")} (${esc(etaText)})</span>
      </span>
      <i data-lucide="chevron-right" class="h-4 w-4 shrink-0 text-muted"></i>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [pill] });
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
      const id = favBtn.getAttribute("data-wishlist-id") || favBtn.getAttribute("data-id");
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
      if (activeOverlay === "search") closeSearch();
      else openSearch();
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
    if (activeOverlay === "cart") renderCartDrawer();
  });

  window.addEventListener("mne:cart-updated", () => {
    if (activeOverlay === "cart") renderCartDrawer();
  });

  window.addEventListener("mne:voucher-updated", () => {
    if (activeOverlay === "cart") renderCartDrawer();
  });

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
    if (CURRENT_FILE === "menu.html" || CURRENT_FILE === "shop.html") {
      const aside = document.querySelector("main aside");
      if (aside && !aside.classList.contains("hidden")) {
        aside.classList.add("hidden", "lg:block");
      }
    }

    setTimeout(() => {
      const didInjectTheme = injectHeaderSearchTrigger();
      if (didInjectTheme && window.MNE_THEME) {
        window.MNE_THEME.set(window.MNE_THEME.getPref(), true);
      }
    }, 0);

    setTimeout(() => {
      const didInjectNav = injectMobileBottomNav();
      if (didInjectNav && window.updateCartCount) window.updateCartCount();
    }, 70);

    setTimeout(() => {
      initMobileFilterSheet();
      scheduleMobileProductStickyBar();
    }, 150);

    setTimeout(() => {
      let rawRecent = null;
      let rawHist = null;
      let rawLast = null;
      let rawWish = null;
      try {
        rawRecent = localStorage.getItem("mne_recent_dishes");
        rawHist = localStorage.getItem("orderHistory");
        rawLast = localStorage.getItem("lastOrder");
        rawWish = localStorage.getItem("wishlist");
      } catch {}

      if (CURRENT_FILE === "product.html" && window.MNE_RECENT) {
        const pid = new URLSearchParams(window.location.search).get("id");
        if (pid) window.MNE_RECENT.add(pid);
      }
      if (rawRecent && rawRecent !== "[]") {
        renderRecentlyViewedStrip();
      }
      if ((rawHist && rawHist !== "[]") || (rawLast && rawLast !== "null")) {
        renderLiveOrderPill();
      }
      if (rawWish && rawWish !== "[]") {
        const favIds = getWishlistIds();
        for (let i = 0; i < favIds.length; i++) {
          syncPageWishlistButtons(favIds[i], true);
        }
      }
    }, 210);
  });
})();
