/**
 * Món Ngon Express — Subtle Feedback, Mobile Sheet Swipe Physics & Offline Guard
 * Aligned with ui-ux skill (F22: zero 3D card tilt or hover lift; clean flat feel)
 */
(function () {
  "use strict";

  const PALETTE = ["#C8232C", "#007A55", "#BB4D00", "#2C2C2C", "#EF5350"];

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* 1. Safe Mobile Haptics */
  function haptic(kind) {
    if (prefersReducedMotion()) return;
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    try {
      if (kind === "success") navigator.vibrate([12, 35, 18]);
      else if (kind === "warning") navigator.vibrate([20, 35, 20]);
      else if (kind === "medium") navigator.vibrate(18);
      else navigator.vibrate(10);
    } catch (_) {}
  }

  /* 2. Target Cart Locator & Subtle Badge Feedback */
  function getCartTarget() {
    const mobileTab = document.getElementById("mne-tab-cart");
    if (mobileTab && window.innerWidth < 768) {
      const r = mobileTab.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return mobileTab;
    }
    const headerCart = document.querySelector('header a[href="cart.html"]');
    if (headerCart) return headerCart;
    return mobileTab || null;
  }

  function resolveSourceImage(sourceEl, explicitSrc) {
    if (explicitSrc) return explicitSrc;
    if (!sourceEl || !sourceEl.closest) return "images/banners/hero-banner.jpg";
    const card = sourceEl.closest(
      "article, .product-card, #mne-quickview-modal, #mne-drawer-upsell > div > div, .mne-search-item, main"
    );
    if (card) {
      const img = card.querySelector("#product-main-image") || card.querySelector("img");
      if (img && img.getAttribute("src")) return img.getAttribute("src");
    }
    return "images/banners/hero-banner.jpg";
  }

  function flyToCart(sourceEl, imgSrc) {
    const target = getCartTarget();
    haptic("light");
    if (!target || prefersReducedMotion()) return;

    const srcRect =
      sourceEl && typeof sourceEl.getBoundingClientRect === "function"
        ? sourceEl.getBoundingClientRect()
        : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.5, width: 32, height: 32 };
    const dstRect = target.getBoundingClientRect();
    if (!dstRect.width || !dstRect.height) return;

    const startX = srcRect.left + srcRect.width * 0.5 - 22;
    const startY = srcRect.top + srcRect.height * 0.5 - 22;
    const endX = dstRect.left + dstRect.width * 0.5 - 22;
    const endY = dstRect.top + dstRect.height * 0.5 - 22;
    const ctrlX = (startX + endX) * 0.5;
    const ctrlY = Math.min(startY, endY) - 72;

    const flyer = document.createElement("div");
    flyer.className = "mne-fly-pill";
    const img = document.createElement("img");
    img.src = resolveSourceImage(sourceEl, imgSrc);
    img.alt = "";
    img.className = "w-full h-full object-cover";
    flyer.appendChild(img);
    flyer.style.transform = `translate3d(${startX}px,${startY}px,0) scale(1)`;
    document.body.appendChild(flyer);

    const duration = 420;
    const startTime = performance.now();

    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const inv = 1 - ease;
      const x = inv * inv * startX + 2 * inv * ease * ctrlX + ease * ease * endX;
      const y = inv * inv * startY + 2 * inv * ease * ctrlY + ease * ease * endY;
      const scale = 1 - ease * 0.65;
      const opacity = t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1;

      flyer.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
      flyer.style.opacity = opacity.toFixed(2);

      if (t < 1) requestAnimationFrame(tick);
      else flyer.remove();
    }
    requestAnimationFrame(tick);
  }

  /* 3. Order Celebration Confetti (Thank-you / Order Delivered only) */
  function confetti(originEl, options) {
    if (prefersReducedMotion()) return;
    const opts = options || {};
    const canvas = document.createElement("canvas");
    canvas.className = "fixed inset-0 z-[120] pointer-events-none";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }
    ctx.scale(dpr, dpr);

    let ox = vw * 0.5;
    let oy = vh * 0.32;
    if (originEl && typeof originEl.getBoundingClientRect === "function") {
      const r = originEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        ox = r.left + r.width * 0.5;
        oy = r.top + r.height * 0.5;
      }
    }

    const count = opts.count || 28;
    const particles = [];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const speed = 5 + Math.random() * 6.5;
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 4,
        h: 4 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        color: PALETTE[i % PALETTE.length],
        alpha: 1,
      });
    }

    const started = performance.now();
    function frame(now) {
      const age = now - started;
      ctx.clearRect(0, 0, vw, vh);
      let alive = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.35;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        if (age > 720) p.alpha = Math.max(0, p.alpha - 0.05);
        if (p.alpha > 0.02 && p.y < vh + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive && age < 1300) requestAnimationFrame(frame);
      else canvas.remove();
    }
    requestAnimationFrame(frame);
  }

  /* 4. Draggable Mobile Bottom Sheet Physics */
  function ensureSheetHandle(panelEl) {
    if (!panelEl || panelEl.querySelector(".mne-sheet-handle")) return null;
    const handle = document.createElement("div");
    handle.className = "mne-sheet-handle";
    handle.setAttribute("aria-hidden", "true");
    handle.innerHTML = "<span></span>";
    panelEl.insertBefore(handle, panelEl.firstChild);
    return handle;
  }

  function enableSwipeSheet(containerEl, panelEl, onClose) {
    if (!containerEl || !panelEl || panelEl.dataset.mneSwipeBound === "1") return;
    panelEl.dataset.mneSwipeBound = "1";
    ensureSheetHandle(panelEl);

    let startY = 0;
    let startX = 0;
    let startTime = 0;
    let currentDy = 0;
    let dragging = false;
    let eligible = false;
    const backdrop = containerEl.querySelector('[id$="-backdrop"]');

    function findScrollableAncestor(target) {
      let cur = target;
      while (cur && cur !== panelEl) {
        if (cur.scrollHeight > cur.clientHeight + 2) {
          const ovY = getComputedStyle(cur).overflowY;
          if (ovY === "auto" || ovY === "scroll") return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    }

    panelEl.addEventListener(
      "touchstart",
      (e) => {
        if (window.innerWidth >= 1024 || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const hitHandle = Boolean(e.target.closest(".mne-sheet-handle"));
        const scroller = findScrollableAncestor(e.target);
        eligible = hitHandle || !scroller || scroller.scrollTop <= 2;
        dragging = false;
        currentDy = 0;
        startY = touch.clientY;
        startX = touch.clientX;
        startTime = performance.now();
      },
      { passive: true }
    );

    panelEl.addEventListener(
      "touchmove",
      (e) => {
        if (!eligible || window.innerWidth >= 1024 || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dy = touch.clientY - startY;
        const dx = touch.clientX - startX;

        if (!dragging) {
          if (dy > 8 && Math.abs(dy) > Math.abs(dx) * 1.15) {
            dragging = true;
            panelEl.style.transition = "none";
            if (backdrop) backdrop.style.transition = "none";
          } else if (dy < -8 || Math.abs(dx) > 12) {
            eligible = false;
            return;
          }
        }

        if (dragging && dy > 0) {
          currentDy = dy;
          panelEl.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`;
          if (backdrop) {
            const dim = Math.max(0.15, 1 - dy / Math.max(260, panelEl.offsetHeight));
            backdrop.style.opacity = dim.toFixed(2);
          }
        }
      },
      { passive: true }
    );

    function finishDrag() {
      if (!dragging) {
        eligible = false;
        return;
      }
      const elapsed = Math.max(16, performance.now() - startTime);
      const velocity = currentDy / elapsed;
      const shouldClose = currentDy > 95 || velocity > 0.45;

      panelEl.style.transition = "";
      panelEl.style.transform = "";
      if (backdrop) {
        backdrop.style.transition = "";
        backdrop.style.opacity = "";
      }

      dragging = false;
      eligible = false;
      currentDy = 0;

      if (shouldClose && typeof onClose === "function") {
        haptic("light");
        onClose();
      }
    }

    panelEl.addEventListener("touchend", finishDrag, { passive: true });
    panelEl.addEventListener("touchcancel", finishDrag, { passive: true });
  }

  /* 5. Offline / Online Toast Monitor */
  function initOfflineToast() {
    window.addEventListener("offline", () => {
      haptic("warning");
      if (window.showToast) {
        window.showToast(
          "Mất kết nối mạng",
          "Bản đồ và hình ảnh mới sẽ tải lại khi có mạng",
          "wifi-off",
          "warning"
        );
      }
    });
    window.addEventListener("online", () => {
      haptic("success");
      if (window.showToast) {
        window.showToast("Đã kết nối lại mạng");
      }
    });
  }

  /* 6. Global Event Hooks */
  function bindGlobalCelebrations() {
    document.addEventListener(
      "click",
      (e) => {
        const t =
          e.target && e.target.closest
            ? e.target.closest(
                "#add-to-cart, #mne-qv-add-btn, [data-search-add], [data-drawer-upsell-add], .add-to-cart-btn, [data-add-to-cart]"
              )
            : null;
        if (t) flyToCart(t);
      },
      true
    );

    window.addEventListener("mne:fly-to-cart", (e) => {
      const detail = (e && e.detail) || {};
      flyToCart(detail.sourceEl || null, detail.image || null);
    });

    window.addEventListener("mne:order-delivered", () => {
      haptic("success");
      confetti(document.getElementById("delivery-rating-card"), { count: 32 });
    });
  }

  window.MNE_FX = {
    haptic,
    flyToCart,
    confetti,
    enableSwipeSheet,
  };

  document.addEventListener("DOMContentLoaded", () => {
    initOfflineToast();
    bindGlobalCelebrations();
  });
})();
