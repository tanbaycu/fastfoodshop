/**
 * Món Ngon Express — 60fps Micro-Interactions, Mobile Gesture Physics & Haptics
 * Includes: Fly-to-Cart Bezier arc, Editorial Confetti, Tactile Ripples,
 * Desktop 3D Spotlight Tilt, Drag-to-Dismiss Bottom Sheets, and Offline Guard.
 */
(function () {
  "use strict";

  const PALETTE = ["#C8232C", "#B7791F", "#1E4D3B", "#FAF6F0", "#E04850"];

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

  /* 2. Target Cart Locator & Bounce Feedback */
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

  function bounceCartTarget(targetEl) {
    if (!targetEl) return;
    targetEl.classList.remove("mne-cart-bounce");
    void targetEl.offsetWidth;
    targetEl.classList.add("mne-cart-bounce");
    setTimeout(function () {
      targetEl.classList.remove("mne-cart-bounce");
    }, 620);
  }

  /* 3. Fly-to-Cart Parabolic Bezier Arc */
  function resolveSourceImage(sourceEl, explicitSrc) {
    if (explicitSrc) return explicitSrc;
    if (!sourceEl || !sourceEl.closest) return "images/banners/hero-banner.jpg";
    const card = sourceEl.closest(
      "article, .product-card, #mne-quickview-modal, #mne-drawer-upsell > div > div, .mne-search-item, main"
    );
    if (card) {
      const img =
        card.querySelector("#product-main-image") ||
        card.querySelector("img");
      if (img && img.getAttribute("src")) return img.getAttribute("src");
    }
    return "images/banners/hero-banner.jpg";
  }

  function flyToCart(sourceEl, imgSrc) {
    const target = getCartTarget();
    haptic("light");

    if (!target || prefersReducedMotion()) {
      bounceCartTarget(target);
      return;
    }

    const srcRect =
      sourceEl && typeof sourceEl.getBoundingClientRect === "function"
        ? sourceEl.getBoundingClientRect()
        : {
            left: window.innerWidth * 0.5,
            top: window.innerHeight * 0.5,
            width: 32,
            height: 32
          };

    const dstRect = target.getBoundingClientRect();
    if (!dstRect.width || !dstRect.height) {
      bounceCartTarget(target);
      return;
    }

    const startX = srcRect.left + srcRect.width * 0.5 - 24;
    const startY = srcRect.top + srcRect.height * 0.5 - 24;
    const endX = dstRect.left + dstRect.width * 0.5 - 24;
    const endY = dstRect.top + dstRect.height * 0.5 - 24;
    const ctrlX = (startX + endX) * 0.5;
    const ctrlY = Math.min(startY, endY) - 90;

    const flyer = document.createElement("div");
    flyer.className = "mne-fly-pill";
    const resolvedSrc = resolveSourceImage(sourceEl, imgSrc);
    const img = document.createElement("img");
    img.src = resolvedSrc;
    img.alt = "";
    img.className = "w-full h-full object-cover";
    flyer.appendChild(img);
    flyer.style.transform = "translate3d(" + startX + "px," + startY + "px,0) scale(1)";
    document.body.appendChild(flyer);

    const duration = 520;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const inv = 1 - ease;
      const x = inv * inv * startX + 2 * inv * ease * ctrlX + ease * ease * endX;
      const y = inv * inv * startY + 2 * inv * ease * ctrlY + ease * ease * endY;
      const scale = 1 - ease * 0.68;
      const opacity = t > 0.85 ? Math.max(0, (1 - t) / 0.15) : 1;

      flyer.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
      flyer.style.opacity = String(opacity.toFixed(2));

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        flyer.remove();
        bounceCartTarget(target);
      }
    }

    requestAnimationFrame(tick);
  }

  /* 4. Editorial Canvas Confetti (Strictly Culinary Palette) */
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
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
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

    const count = opts.count || 36;
    const particles = [];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 7.5;
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.24,
        color: PALETTE[i % PALETTE.length],
        alpha: 1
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
        p.vy = p.vy * 0.985 + 0.36;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        if (age > 780) {
          p.alpha = Math.max(0, p.alpha - 0.045);
        }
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

      if (alive && age < 1450) {
        requestAnimationFrame(frame);
      } else {
        canvas.remove();
      }
    }

    requestAnimationFrame(frame);
  }

  /* 5. Tactile Button Ripple Waves */
  const RIPPLE_SELECTOR =
    ".editorial-btn-primary, .editorial-btn-ink, .editorial-btn-outline, .category-btn, [data-quick-view], [data-apply-wallet-code], [data-sim-speed], [data-landmark-id], [data-tip-amount], .mne-mobile-sheet-trigger, #mne-open-filter-sheet, #mne-sticky-add-btn";

  function initRipples() {
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const btn = e.target && e.target.closest ? e.target.closest(RIPPLE_SELECTOR) : null;
      if (!btn || btn.disabled) return;
      if (e.pointerType === "touch") haptic("light");
      if (prefersReducedMotion()) return;

      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const cs = getComputedStyle(btn);
      if (cs.position === "static") btn.style.position = "relative";
      if (cs.overflow !== "hidden") btn.style.overflow = "hidden";

      const size = Math.max(rect.width, rect.height) * 1.45;
      const wave = document.createElement("span");
      wave.className = "mne-ripple-wave";
      wave.style.width = size + "px";
      wave.style.height = size + "px";
      wave.style.left = (e.clientX - rect.left - size * 0.5) + "px";
      wave.style.top = (e.clientY - rect.top - size * 0.5) + "px";
      btn.appendChild(wave);

      setTimeout(function () {
        if (wave.parentNode) wave.remove();
      }, 540);
    });
  }

  /* 6. Desktop 3D Spotlight Card Tilt (Fine Pointer Only) */
  function initCardTilt() {
    if (prefersReducedMotion()) return;
    if (typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const CARD_SELECTOR =
      "#products-grid > div, #products-grid > article, #featured-dishes-grid > article, #mne-recently-viewed article, .mne-tilt-card";

    let activeCard = null;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    function updateTilt() {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (lastX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (lastY - rect.top) / rect.height));
      const rx = ((0.5 - py) * 5).toFixed(2);
      const ry = ((px - 0.5) * 5).toFixed(2);

      activeCard.classList.add("mne-tilt-card");
      activeCard.style.setProperty("--mne-spot-x", (px * 100).toFixed(1) + "%");
      activeCard.style.setProperty("--mne-spot-y", (py * 100).toFixed(1) + "%");
      activeCard.style.transform =
        "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
    }

    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      const card = e.target && e.target.closest ? e.target.closest(CARD_SELECTOR) : null;
      if (activeCard && activeCard !== card) {
        activeCard.style.transform = "";
      }
      activeCard = card;
      if (!activeCard) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(updateTilt);
      }
    });

    document.addEventListener("pointerleave", function () {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (activeCard) {
        activeCard.style.transform = "";
        activeCard = null;
      }
    }, true);
  }

  /* 7. Draggable Mobile Bottom Sheet Physics */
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

    panelEl.addEventListener("touchstart", function (e) {
      if (window.innerWidth >= 1024 || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const hitHandle = Boolean(e.target.closest(".mne-sheet-handle"));
      const scroller = findScrollableAncestor(e.target);
      const atTop = !scroller || scroller.scrollTop <= 2;

      eligible = hitHandle || atTop;
      dragging = false;
      currentDy = 0;
      startY = touch.clientY;
      startX = touch.clientX;
      startTime = performance.now();
    }, { passive: true });

    panelEl.addEventListener("touchmove", function (e) {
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
        panelEl.style.transform = "translate3d(0," + dy.toFixed(1) + "px,0)";
        if (backdrop) {
          const dim = Math.max(0.15, 1 - dy / Math.max(260, panelEl.offsetHeight));
          backdrop.style.opacity = String(dim.toFixed(2));
        }
      }
    }, { passive: true });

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

  /* 8. Offline / Online Toast Monitor */
  function initOfflineToast() {
    window.addEventListener("offline", function () {
      haptic("warning");
      if (window.showToast) {
        window.showToast("Mất kết nối mạng", "Một số bản đồ và hình ảnh mới sẽ cần internet.", "wifi-off", "warning");
      }
    });
    window.addEventListener("online", function () {
      haptic("success");
      if (window.showToast) {
        window.showToast("Đã kết nối lại", "Mạng đã sẵn sàng, bạn có thể đặt món tiếp!", "check-circle", "success");
      }
    });
  }

  /* 9. Global Event & Delegated Add-to-Cart Hooks */
  function bindGlobalCelebrations() {
    document.addEventListener("click", function (e) {
      const t = e.target && e.target.closest ? e.target.closest(
        "#add-to-cart, #mne-qv-add-btn, [data-search-add], [data-drawer-upsell-add], .add-to-cart-btn, [data-add-to-cart]"
      ) : null;
      if (t) {
        flyToCart(t);
      }
    }, true);

    window.addEventListener("mne:fly-to-cart", function (e) {
      const detail = (e && e.detail) || {};
      flyToCart(detail.sourceEl || null, detail.image || null);
    });

    window.addEventListener("mne:voucher-updated", function (e) {
      if (e && e.detail && e.detail.code) {
        haptic("success");
        confetti(null, { count: 28 });
      }
    });

    window.addEventListener("mne:freeship-unlocked", function () {
      haptic("success");
      confetti(document.getElementById("mne-drawer-freeship"), { count: 32 });
    });

    window.addEventListener("mne:order-delivered", function () {
      haptic("success");
      confetti(document.getElementById("delivery-rating-card"), { count: 44 });
    });

    // Fresh arrival celebration on thank-you.html once per order ID
    if (window.location.pathname.indexOf("thank-you.html") !== -1) {
      setTimeout(function () {
        try {
          const raw = localStorage.getItem("lastOrder");
          if (!raw) return;
          const last = JSON.parse(raw);
          if (!last || typeof last !== "object" || !last.id) return;
          const key = "mne_celebrated_" + last.id;
          if (!sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, "1");
            haptic("success");
            const celebTarget = document.getElementById("order-id-display") || document.body;
            confetti(celebTarget, { count: 40 });
          }
        } catch (_) {}
      }, 320);
    }
  }

  window.MNE_FX = {
    haptic: haptic,
    flyToCart: flyToCart,
    confetti: confetti,
    enableSwipeSheet: enableSwipeSheet
  };

  document.addEventListener("DOMContentLoaded", function () {
    initRipples();
    initCardTilt();
    initOfflineToast();
    bindGlobalCelebrations();
  });
})();
