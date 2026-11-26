/**
 * Món Ngon Express — Phosphor Icons Duotone Adapter
 * Maps legacy data-lucide icons and native data-ph attributes cleanly onto
 * @phosphor-icons/web (duotone + fill weights) without breaking existing bindings.
 */
(function () {
  "use strict";

  const ICON_MAP = {
    "alert-circle": "warning-circle",
    "alert-triangle": "warning",
    "apple": "apple-logo",
    "arrow-left": "arrow-left",
    "arrow-right": "arrow-right",
    "arrow-up-right": "arrow-up-right",
    "award": "medal",
    "banknote": "money",
    "bell-ring": "bell-ringing",
    "bike": "moped",
    "book-open": "book-open-text",
    "calendar": "calendar-dots",
    "check": "check",
    "check-circle": "check-circle",
    "check-circle-2": "check-circle",
    "chevron-down": "caret-down",
    "chevron-left": "caret-left",
    "chevron-right": "caret-right",
    "chevron-up": "caret-up",
    "clock": "clock",
    "code-2": "code",
    "coffee": "coffee",
    "copy": "copy",
    "credit-card": "credit-card",
    "crosshair": "crosshair",
    "edit-3": "pencil-simple",
    "error": "x-circle",
    "external-link": "arrow-square-out",
    "eye": "eye",
    "facebook": "facebook-logo",
    "fast-forward": "fast-forward",
    "flag": "flag-banner",
    "flame": "flame",
    "flask-conical": "flask",
    "funnel": "funnel",
    "gift": "gift",
    "github": "github-logo",
    "globe": "globe-hemisphere-east",
    "headphones": "headset",
    "heart": "heart",
    "heart-off": "heart-break",
    "home": "house",
    "ice-cream": "ice-cream",
    "info": "info",
    "instagram": "instagram-logo",
    "layout-grid": "squares-four",
    "leaf": "leaf",
    "locate-fixed": "gps-fix",
    "lock": "lock-key",
    "log-out": "sign-out",
    "mail": "envelope-simple",
    "mail-check": "envelope-open",
    "map": "map-trifold",
    "map-pin": "map-pin",
    "maximize-2": "arrows-out-simple",
    "menu": "list",
    "message-circle": "chat-circle-dots",
    "minus": "minus",
    "moon": "moon-stars",
    "navigation": "navigation-arrow",
    "package": "package",
    "phone": "phone",
    "phone-call": "phone-call",
    "pizza": "pizza",
    "play": "play",
    "plus": "plus",
    "plus-circle": "plus-circle",
    "printer": "printer",
    "receipt": "receipt",
    "refresh-cw": "arrows-clockwise",
    "repeat": "repeat",
    "rocket": "rocket-launch",
    "rotate-ccw": "arrow-counter-clockwise",
    "ruler": "ruler",
    "sandwich": "hamburger",
    "search": "magnifying-glass",
    "search-x": "magnifying-glass-minus",
    "send": "paper-plane-tilt",
    "share-2": "share-network",
    "shield-check": "shield-check",
    "shopping-bag": "bag",
    "shopping-basket": "basket",
    "shopping-cart": "shopping-cart-simple",
    "sliders": "sliders-horizontal",
    "smartphone": "device-mobile",
    "snowflake": "snowflake",
    "soup": "bowl-steam",
    "sparkles": "sparkle",
    "star": "star",
    "star-half": "star-half",
    "store": "storefront",
    "success": "check-circle",
    "sun": "sun",
    "tag": "tag",
    "thumbs-up": "thumbs-up",
    "ticket": "ticket",
    "trash": "trash",
    "trash-2": "trash",
    "truck": "truck",
    "user": "user-circle",
    "user-check": "user-check",
    "users": "users-three",
    "utensils": "fork-knife",
    "vibrate": "vibrate",
    "wifi-off": "wifi-slash",
    "x": "x",
    "x-circle": "x-circle",
    "youtube": "youtube-logo"
  };

  const SIZE_TOKENS = [
    ["10", "mne-icon-3xl"],
    ["8", "mne-icon-2xl"],
    ["7", "mne-icon-xl"],
    ["6", "mne-icon-lg"],
    ["5", "mne-icon-md"],
    ["3.5", "mne-icon-sm"],
    ["3", "mne-icon-xs"],
    ["4", "mne-icon-base"]
  ];

  const ALL_SIZE_CLASSES = SIZE_TOKENS.map(function (t) {
    return t[1];
  });

  function getPhosphorName(rawName) {
    const key = String(rawName || "").trim().toLowerCase();
    return ICON_MAP[key] || key || "sparkle";
  }

  function detectSizeClass(className) {
    const cls = String(className || "");
    for (let i = 0; i < SIZE_TOKENS.length; i++) {
      const sz = SIZE_TOKENS[i][0];
      const out = SIZE_TOKENS[i][1];
      const escaped = sz.replace(".", "\\.");
      if (new RegExp("\\b(?:h|w)-" + escaped + "\\b").test(cls)) {
        return out;
      }
    }
    return "mne-icon-base";
  }

  let isUpdating = false;

  function applyIcon(el) {
    if (!el || el.nodeType !== 1) return;
    const rawName = el.getAttribute("data-ph") || el.getAttribute("data-lucide");
    if (!rawName) return;

    const phName = getPhosphorName(rawName);
    const clsStr = typeof el.className === "string" ? el.className : "";
    const isFilled = /\bfill-(?!none\b)/.test(clsStr);
    const desiredWeight = isFilled ? "ph-fill" : "ph-duotone";
    const desiredGlyph = "ph-" + phName;
    const desiredSize = detectSizeClass(clsStr);

    // Avoid redundant DOM churn that would re-trigger observer
    if (
      el.classList.contains("mne-ph-icon") &&
      el.classList.contains(desiredWeight) &&
      el.classList.contains(desiredGlyph) &&
      el.classList.contains(desiredSize)
    ) {
      return;
    }

    const toRemove = [];
    el.classList.forEach(function (c) {
      if (c === "ph-duotone" || c === "ph-fill" || c === "ph-bold" || c.indexOf("ph-") === 0) {
        toRemove.push(c);
      }
      if (ALL_SIZE_CLASSES.indexOf(c) !== -1) {
        toRemove.push(c);
      }
    });
    for (let i = 0; i < toRemove.length; i++) {
      el.classList.remove(toRemove[i]);
    }

    el.classList.add("mne-ph-icon", desiredWeight, desiredGlyph, desiredSize);
    if (!el.hasAttribute("aria-label") && !el.hasAttribute("aria-hidden")) {
      el.setAttribute("aria-hidden", "true");
    }
  }

  function render(root) {
    const scope = root && typeof root.querySelectorAll === "function" ? root : document;
    if (!scope) return;

    isUpdating = true;
    try {
      const nodes = scope.querySelectorAll("[data-lucide], [data-ph]");
      for (let i = 0; i < nodes.length; i++) {
        applyIcon(nodes[i]);
      }
      if (root && root.nodeType === 1 && (root.hasAttribute("data-lucide") || root.hasAttribute("data-ph"))) {
        applyIcon(root);
      }
    } finally {
      isUpdating = false;
    }
  }

  let observer = null;
  function startObserver() {
    if (observer || typeof MutationObserver === "undefined" || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (isUpdating) return;
      isUpdating = true;
      try {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === "attributes" && m.target) {
            if (m.target.hasAttribute("data-lucide") || m.target.hasAttribute("data-ph")) {
              applyIcon(m.target);
            }
          } else if (m.type === "childList" && m.addedNodes) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              const node = m.addedNodes[j];
              if (node && node.nodeType === 1) {
                if (node.hasAttribute("data-lucide") || node.hasAttribute("data-ph")) {
                  applyIcon(node);
                }
                if (node.querySelectorAll) {
                  const nested = node.querySelectorAll("[data-lucide], [data-ph]");
                  for (let k = 0; k < nested.length; k++) {
                    applyIcon(nested[k]);
                  }
                }
              }
            }
          }
        }
      } finally {
        isUpdating = false;
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-lucide", "data-ph", "class"]
    });
  }

  window.MNE_ICONS = {
    map: ICON_MAP,
    getPhosphorName: getPhosphorName,
    render: render
  };

  // Backwards-compatible shim for existing page scripts calling lucide.createIcons()
  window.lucide = {
    createIcons: function (opts) {
      render((opts && opts.root) || document);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      render(document);
      startObserver();
    });
  } else {
    render(document);
    startObserver();
  }
})();
