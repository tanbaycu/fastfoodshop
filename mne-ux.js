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
    const total = subtotal + shipping;
    const pct = cart.length ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0;
    const remaining = Math.max(0, threshold - subtotal);
    const unlocked = cart.length > 0 && subtotal >= threshold;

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

    clearBtn.addEventListener("click", () => {
      input.value = "";
      searchSelectedIdx = 0;
      clearBtn.classList.add("hidden");
      renderSearchResults();
      input.focus();
    });

    input.addEventListener("input", () => {
      searchSelectedIdx = 0;
      clearBtn.classList.toggle("hidden", !input.value.trim());
      renderSearchResults();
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

  function isWishlistItem(id) {
    try {
      const list = JSON.parse(localStorage.getItem("wishlist") || "[]");
      return Array.isArray(list) && list.includes(id);
    } catch {
      return false;
    }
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
        let wishlist = [];
        try {
          wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
          if (!Array.isArray(wishlist)) wishlist = [];
        } catch {
          wishlist = [];
        }
        const exists = wishlist.includes(qvState.id);
        wishlist = exists
          ? wishlist.filter((x) => x !== qvState.id)
          : [...wishlist, qvState.id];
        localStorage.setItem("wishlist", JSON.stringify(wishlist));
        const nextFav = !exists;
        wishBtn.setAttribute("aria-pressed", nextFav ? "true" : "false");
        wishBtn.classList.toggle("text-primary-600", nextFav);
        wishBtn.classList.toggle("border-primary-600", nextFav);
        const icon = wishBtn.querySelector("svg, i");
        if (icon) {
          icon.classList.toggle("fill-primary-600", nextFav);
          icon.classList.toggle("text-primary-600", nextFav);
        }
        syncPageWishlistButtons(qvState.id, nextFav);
        if (window.showToast) {
          window.showToast(
            nextFav ? "Đã yêu thích!" : "Đã bỏ yêu thích",
            nextFav
              ? `${qvState.prod.name} đã lưu vào yêu thích.`
              : `${qvState.prod.name} đã gỡ khỏi yêu thích.`,
            "heart",
            nextFav ? "success" : "info"
          );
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
   * 4. Header Search Injection & Mobile Editorial Bottom Tab Bar
   * ====================================================================== */
  function injectHeaderSearchTrigger() {
    const header = document.querySelector("header");
    if (!header || document.getElementById("mne-header-search-btn")) return;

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

    const giftContainer = header.querySelector("#gift-container");
    if (giftContainer && giftContainer.parentNode) {
      giftContainer.parentNode.insertBefore(btn, giftContainer);
      return;
    }

    const cartAnchor = header.querySelector('a[href="cart.html"]');
    if (cartAnchor && cartAnchor.parentNode) {
      cartAnchor.parentNode.insertBefore(btn, cartAnchor);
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
        <i data-lucide="user" class="h-4 w-4"></i>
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
   * Global Event Wiring & Initialization
   * ====================================================================== */
  document.addEventListener("click", (e) => {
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
      if (activeOverlay === "quickview") closeQuickView();
      else if (activeOverlay === "search") closeSearch();
      else if (activeOverlay === "cart") closeCartDrawer();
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

  window.MNE_UX = {
    openCartDrawer,
    closeCartDrawer,
    openSearch,
    closeSearch,
    openQuickView,
    closeQuickView,
    ensureCatalog,
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectHeaderSearchTrigger();
    injectMobileBottomNav();
    if (window.updateCartCount) window.updateCartCount();
    if (window.lucide) window.lucide.createIcons();
  });
})();
