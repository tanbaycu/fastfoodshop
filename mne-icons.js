/**
 * Món Ngon Express - Zero-Dependency Inline SVG Icon Renderer
 * Renders crisp 24x24 inline SVGs for all data-lucide / data-ph icons with
 * zero external font/CSS downloads, zero font-display blocking, and 0.000 CLS.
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
    "bookmark": "bookmark",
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
    "eye-off": "eye-slash",
    "facebook": "facebook-logo",
    "fast-forward": "fast-forward",
    "filter": "funnel",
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
    "monitor": "monitor",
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

  const SVG_PATHS = {
    "warning-circle": '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.2" r="0.6" fill="currentColor"/>',
    "warning": '<path d="M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4.2"/><circle cx="12" cy="16.8" r="0.6" fill="currentColor"/>',
    "apple-logo": '<path d="M12 7.2c1.2-1.4 3.2-1.6 4.5-.6-1.1 1-1.6 2.5-1.1 4 .4 1.3 1.4 2.2 2.6 2.5-.5 1.5-1.3 3-2.3 4.3-.9 1.1-1.9 1.1-2.8.6-.6-.3-1.2-.3-1.8 0-.9.5-1.9.5-2.8-.6-1.8-2.2-2.7-5.5-1.7-8.4.7-2 2.4-3.1 4.1-2.7.5.1.9.4 1.3.9Z"/><path d="M12.2 6.5c.2-1.6 1.2-3 2.8-3.5.1 1.6-.9 3.1-2.8 3.5Z"/>',
    "arrow-left": '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    "arrow-up-right": '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    "medal": '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>',
    "money": '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.7"/><path d="M6 9.5v.01M18 14.5v.01"/>',
    "bell-ringing": '<path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 6 2 6.5H4c.5-.5 2-2.5 2-6.5Z"/><path d="M9.5 19.5a2.7 2.7 0 0 0 5 0"/><path d="M3.5 7.5A9 9 0 0 1 6 4.5M20.5 7.5A9 9 0 0 0 18 4.5"/>',
    "moped": '<circle cx="6.5" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6.5 17h6l2.5-6h3"/><path d="M14 6h2.5l1.5 5"/><path d="M5 12h5.5"/>',
    "book-open-text": '<path d="M2.5 5.5A3.5 3.5 0 0 1 6 4h5.5v15H6a3.5 3.5 0 0 0-3.5 1.5V5.5Z"/><path d="M21.5 5.5A3.5 3.5 0 0 0 18 4h-6.5v15H18a3.5 3.5 0 0 1 3.5 1.5V5.5Z"/>',
    "bookmark": '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
    "calendar-dots": '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    "check": '<path d="m4.5 12.5 5 5 10-10"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.3 2.4 2.4 4.8-5.1"/>',
    "caret-down": '<path d="m6 9 6 6 6-6"/>',
    "caret-left": '<path d="m15 6-6 6 6 6"/>',
    "caret-right": '<path d="m9 6 6 6-6 6"/>',
    "caret-up": '<path d="m6 15 6-6 6 6"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    "code": '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
    "coffee": '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M7.5 4.5v2M11 4.5v2M14.5 4.5v2"/>',
    "copy": '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>',
    "credit-card": '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    "crosshair": '<circle cx="12" cy="12" r="7.5"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/>',
    "pencil-simple": '<path d="M4 20h4.5L19.5 9a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z"/><path d="m14.5 7 3 3"/>',
    "x-circle": '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    "arrow-square-out": '<path d="M14 4h6v6M20 4 10 14"/><path d="M18 13.5V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H11"/>',
    "eye": '<path d="M2.2 12s3.6-6.5 9.8-6.5S21.8 12 21.8 12s-3.6 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    "eye-slash": '<path d="M3 3l18 18"/><path d="M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8"/><path d="M9.4 5.8A9.8 9.8 0 0 1 12 5.5c6.2 0 9.8 6.5 9.8 6.5a17 17 0 0 1-3.3 4.1"/><path d="M6.3 7.3A17 17 0 0 0 2.2 12s3.6 6.5 9.8 6.5c1.3 0 2.5-.3 3.6-.8"/>',
    "facebook-logo": '<path d="M15 3h-3a4 4 0 0 0-4 4v3H5.5v3.5H8V21h3.5v-7.5h3L15 10h-3.5V7.5c0-.6.4-1 1-1H15V3Z"/>',
    "fast-forward": '<path d="m4 7 7 5-7 5V7Z"/><path d="m13 7 7 5-7 5V7Z"/>',
    "flag-banner": '<path d="M5 3v18"/><path d="M5 4h13.5l-2.5 4.5 2.5 4.5H5"/>',
    "flame": '<path d="M12.2 2.8c.5 3.2-2.2 4.8-2.2 7.2 0 1.4 1 2.4 2.2 2.4 1.6 0 2.6-1.3 2.5-3.1 2.4 1.6 3.8 4 3.8 6.4A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6.5c0-4.2 3.1-7.4 6.7-12.7Z"/>',
    "flask": '<path d="M9.5 3h5M10.5 3v5.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3l-5.3-9.5V3"/><path d="M7.5 15h9"/>',
    "funnel": '<path d="M3.5 5h17l-6.5 7.5V19l-4-2v-4.5L3.5 5Z"/>',
    "gift": '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/><path d="M12 8H8.5a2.2 2.2 0 1 1 0-4.4C10.8 3.6 12 6 12 8Z"/><path d="M12 8h3.5a2.2 2.2 0 1 0 0-4.4C13.2 3.6 12 6 12 8Z"/>',
    "github-logo": '<path d="M9.5 19c-4 1.2-4-2-5.5-2.5m11 4.5v-3.2a2.9 2.9 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.2a11.7 11.7 0 0 0-6.2 0C6.3 2.9 5.3 3.2 5.3 3.2a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.6c0 4.7 2.8 5.7 5.5 6a2.9 2.9 0 0 0-.8 2.2V21"/>',
    "globe-hemisphere-east": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18Z"/>',
    "headset": '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="3.5" height="6" rx="1.5"/><rect x="17.5" y="13" width="3.5" height="6" rx="1.5"/><path d="M19 19a2.5 2.5 0 0 1-2.5 2.5H13"/>',
    "heart": '<path d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.5 5 6.8 4.6c2-.2 3.8.8 5.2 2.5 1.4-1.7 3.2-2.7 5.2-2.5 3.3.4 5.1 3.8 4 6.8-1.7 4.4-9.2 9.1-9.2 9.1Z"/>',
    "heart-break": '<path d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.5 5 6.8 4.6c2-.2 3.8.8 5.2 2.5 1.4-1.7 3.2-2.7 5.2-2.5 3.3.4 5.1 3.8 4 6.8-1.7 4.4-9.2 9.1-9.2 9.1Z"/><path d="m12 7.5-1.8 3.2 2.6 2-1.5 3.3"/>',
    "house": '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>',
    "ice-cream": '<path d="M7.5 12h9l-4.5 9.5L7.5 12Z"/><path d="M7 12a5 5 0 0 1 10 0"/><path d="M9.5 7.5a2.8 2.8 0 0 1 5 0"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="0.6" fill="currentColor"/>',
    "instagram-logo": '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17" cy="7" r="0.7" fill="currentColor"/>',
    "squares-four": '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    "leaf": '<path d="M19.5 4.5C12 4.5 5.5 8.5 5.5 16c0 1.4.4 2.6 1 3.5 7.5 0 13-5.2 13-15Z"/><path d="M5 19.5 13.5 11"/>',
    "gps-fix": '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    "lock-key": '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/>',
    "sign-out": '<path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10"/><path d="M15 8l5 4-5 4"/><path d="M20 12H9.5"/>',
    "envelope-simple": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    "envelope-open": '<path d="M3 9.5 12 4l9 5.5V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19V9.5Z"/><path d="m9 13.5 2.2 2 4-4"/>',
    "map-trifold": '<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
    "map-pin": '<path d="M12 21s-6.5-5.3-6.5-11a6.5 6.5 0 1 1 13 0c0 5.7-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    "arrows-out-simple": '<path d="M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6"/>',
    "list": '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    "chat-circle-dots": '<path d="M12 3.5a8.5 8.5 0 0 1 7.3 12.8l1 4.2-4.2-1A8.5 8.5 0 1 1 12 3.5Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    "minus": '<path d="M5 12h14"/>',
    "monitor": '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>',
    "moon-stars": '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/>',
    "navigation-arrow": '<path d="m3.5 11 16.5-7-7 16.5-2.2-7.3L3.5 11Z"/>',
    "package": '<path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Z"/><path d="M4 7.2 12 11.8l8-4.6M12 11.8v9.4"/>',
    "phone": '<path d="M6.5 3.5h3l1.5 4-2 1.8a11 11 0 0 0 5.7 5.7l1.8-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>',
    "phone-call": '<path d="M6.5 3.5h3l1.5 4-2 1.8a11 11 0 0 0 5.7 5.7l1.8-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/><path d="M14.5 4.5a5 5 0 0 1 5 5M14.5 8a1.5 1.5 0 0 1 1.5 1.5"/>',
    "pizza": '<path d="M12 3 3.8 18.6a1.2 1.2 0 0 0 1.4 1.7c4.5-1.4 9.1-1.4 13.6 0a1.2 1.2 0 0 0 1.4-1.7L12 3Z"/><path d="M6.2 15.8c3.8-1 7.8-1 11.6 0"/><circle cx="11.5" cy="11" r="1" fill="currentColor"/><circle cx="14" cy="13.5" r="0.9" fill="currentColor"/>',
    "play": '<path d="M7 5.2v13.6L18.5 12 7 5.2Z"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "plus-circle": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    "printer": '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 14h10v6H7v-6Z"/>',
    "receipt": '<path d="M5 3.5v17l2.5-1.8 2.2 1.8 2.3-1.8 2.3 1.8 2.2-1.8 2.5 1.8v-17H5Z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>',
    "arrows-clockwise": '<path d="M20 4.5v5h-5"/><path d="M4 19.5v-5h5"/><path d="M19.5 9.5A8 8 0 0 0 6.2 6.8L4.5 8.5"/><path d="M4.5 14.5a8 8 0 0 0 13.3 2.7l1.7-1.7"/>',
    "repeat": '<path d="m17 3 3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="m7 21-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
    "rocket-launch": '<path d="M14.5 4.5c2.8-.6 4.8-.4 5-.2.2.2.4 2.2-.2 5-1 4.2-4.6 7.5-8.3 8.2L6.5 13c.7-3.7 4-7.3 8-8.5Z"/><path d="M8.5 15.5 5 19M14 9.5a1 1 0 1 0 0 .01"/><path d="M7.5 12.5 4 13l1.8-3.2M11.5 16.5 11 20l3.2-1.8"/>',
    "arrow-counter-clockwise": '<path d="M4 5v5h5"/><path d="M4.8 10A8 8 0 1 1 6 17.2"/>',
    "ruler": '<path d="M4 15.5 15.5 4 20 8.5 8.5 20 4 15.5Z"/><path d="m9.5 10 2 2M12.5 7l2 2M6.5 13l2 2"/>',
    "hamburger": '<path d="M4 11a8 5 0 0 1 16 0H4Z"/><path d="M3.5 14.5h17"/><path d="M5 17.5h14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/>',
    "magnifying-glass": '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    "magnifying-glass-minus": '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5M8 10.8h5.6"/>',
    "paper-plane-tilt": '<path d="m20.5 3.5-7 17-2.8-6.7L4 11 20.5 3.5Z"/><path d="m20.5 3.5-9.8 10.3"/>',
    "share-network": '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.8 10.8 6.4-3.8M8.8 13.2l6.4 3.8"/>',
    "shield-check": '<path d="M12 3 4.5 6.2V12c0 4.6 3.1 7.9 7.5 9 4.4-1.1 7.5-4.4 7.5-9V6.2L12 3Z"/><path d="m8.8 12.2 2.2 2.2 4.4-4.6"/>',
    "bag": '<path d="M5.5 8h13l1 12H4.5l1-12Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    "basket": '<path d="M3.5 10h17l-1.5 9H5l-1.5-9Z"/><path d="m7.5 10 4-6M16.5 10l-4-6M9.5 14v2M14.5 14v2"/>',
    "shopping-cart-simple": '<path d="M3 4.5h2.5l2 10.5h10.8l2-7.5H6.3"/><circle cx="9.2" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    "sliders-horizontal": '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--surface, #fff)"/><circle cx="15" cy="17" r="2" fill="var(--surface, #fff)"/>',
    "device-mobile": '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2"/><path d="M11 18h2"/>',
    "snowflake": '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="m9.5 5 2.5 2 2.5-2M9.5 19l2.5-2 2.5 2"/>',
    "bowl-steam": '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0Z"/><path d="M8.5 20.5h7"/><path d="M8.5 8.5c0-1.5 1-2 1-3.5M12 8.5c0-1.5 1-2 1-3.5M15.5 8.5c0-1.5 1-2 1-3.5"/>',
    "sparkle": '<path d="M12 3c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z"/><path d="M18.5 3.5v3M17 5h3"/>',
    "star": '<path d="M12 2.8 14.9 8.6l6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9L12 2.8Z" fill="currentColor" fill-opacity="0.18"/>',
    "star-half": '<path d="M12 2.8 9.1 8.6l-6.4.9 4.6 4.5-1.1 6.4L12 17.4V2.8Z" fill="currentColor" stroke="none"/><path d="M12 2.8 14.9 8.6l6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9L12 2.8Z"/>',
    "storefront": '<path d="M4 9.5V20h16V9.5"/><path d="M3 9.5 5 4h14l2 5.5a2.5 2.5 0 0 1-4.5 1.4 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 9.5Z"/><path d="M9.5 20v-5.5h5V20"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    "tag": '<path d="M3.5 11.5V4.5a1 1 0 0 1 1-1h7l9 9-7.5 7.5-9.5-8.5Z"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/>',
    "thumbs-up": '<path d="M7 10.5v9.5H4a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1h3Zm0 0 3.7-6.8a1.8 1.8 0 0 1 3.3 1v4.3h4.5a2 2 0 0 1 1.9 2.5l-1.4 6.2a2 2 0 0 1-1.9 1.5H7"/>',
    "ticket": '<path d="M3.5 7.5h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4v-3Z"/><path d="M10 7.5v9"/>',
    "trash": '<path d="M4 6.5h16M9.5 3.5h5M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>',
    "truck": '<path d="M2.5 6h12v11h-12V6Z"/><path d="M14.5 9.5h4.2l2.8 3.3V17h-7V9.5Z"/><circle cx="7" cy="17.8" r="2"/><circle cx="17.5" cy="17.8" r="2"/>',
    "user-circle": '<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    "user-check": '<circle cx="9.5" cy="8.5" r="3.5"/><path d="M3.5 19.5a6.5 6.5 0 0 1 12 0"/><path d="m16 11.5 2 2 3.5-3.8"/>',
    "users-three": '<circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 19.5a6 6 0 0 1 12 0"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M16.5 14.5a4.8 4.8 0 0 1 4.5 5"/>',
    "fork-knife": '<path d="M6.5 3.5v7a2.5 2.5 0 0 0 5 0v-7M9 3.5v17"/><path d="M17.5 3.5v17M17.5 3.5c2 1.2 2.8 3.6 2.8 6.5h-2.8"/>',
    "vibrate": '<rect x="7.5" y="4" width="9" height="16" rx="2"/><path d="M4.5 8v8M19.5 8v8M2 10v4M22 10v4"/>',
    "wifi-slash": '<path d="M3 3l18 18"/><path d="M5.5 9.2A11.5 11.5 0 0 1 19 8.5"/><path d="M8.5 13a7 7 0 0 1 5-1.5"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/>',
    "x": '<path d="m6 6 12 12M18 6 6 18"/>',
    "youtube-logo": '<rect x="2.8" y="5.5" width="18.4" height="13" rx="3.5"/><path d="m10.2 9.4 5 2.6-5 2.6V9.4Z" fill="currentColor" stroke="none"/>'
  };

  const FILLED_PATHS = {
    "heart": '<path d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.5 5 6.8 4.6c2-.2 3.8.8 5.2 2.5 1.4-1.7 3.2-2.7 5.2-2.5 3.3.4 5.1 3.8 4 6.8-1.7 4.4-9.2 9.1-9.2 9.1Z" fill="currentColor" stroke="currentColor"/>',
    "star": '<path d="M12 2.8 14.9 8.6l6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9L12 2.8Z" fill="currentColor" stroke="currentColor"/>',
    "bookmark": '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" fill="currentColor" stroke="currentColor"/>',
    "flame": '<path d="M12.2 2.8c.5 3.2-2.2 4.8-2.2 7.2 0 1.4 1 2.4 2.2 2.4 1.6 0 2.6-1.3 2.5-3.1 2.4 1.6 3.8 4 3.8 6.4A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6.5c0-4.2 3.1-7.4 6.7-12.7Z" fill="currentColor" stroke="none"/>',
    "play": '<path d="M7 5.2v13.6L18.5 12 7 5.2Z" fill="currentColor" stroke="currentColor"/>',
    "moon-stars": '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" fill="currentColor" stroke="none"/>',
    "sparkle": '<path d="M12 3c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z" fill="currentColor" stroke="none"/>'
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

  function buildSvgMarkup(phName, isFilled) {
    const body =
      (isFilled && FILLED_PATHS[phName]) ||
      SVG_PATHS[phName] ||
      SVG_PATHS.sparkle;
    const fillAttr = isFilled && !FILLED_PATHS[phName] ? 'fill="currentColor" fill-opacity="0.2"' : 'fill="none"';
    return (
      '<svg viewBox="0 0 24 24" width="1em" height="1em" ' +
      fillAttr +
      ' stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      body +
      "</svg>"
    );
  }

  const svgNodeCache = Object.create(null);
  let parseHost = null;

  function getCachedSvgNode(phName, isFilled) {
    const key = phName + "|" + (isFilled ? "1" : "0");
    let tpl = svgNodeCache[key];
    if (!tpl && typeof document !== "undefined" && typeof document.createElement === "function") {
      if (!parseHost) parseHost = document.createElement("div");
      parseHost.innerHTML = buildSvgMarkup(phName, isFilled);
      tpl = parseHost.firstElementChild;
      if (tpl) svgNodeCache[key] = tpl;
    }
    return tpl ? tpl.cloneNode(true) : null;
  }

  let isUpdating = false;
  const pendingNodes = new Set();
  let flushTimer = 0;

  function isIconUpToDate(el) {
    if (!el || el.nodeType !== 1) return true;
    const rawName = el.getAttribute("data-ph") || el.getAttribute("data-lucide");
    if (!rawName) return true;
    const clsStr = typeof el.className === "string" ? el.className : "";
    const rendered = el.dataset.mneRendered;
    if (!rendered) return false;
    if (rendered === rawName + "|" + clsStr) return true;
    if ((rendered === "1" || rendered === rawName) && !/\bfill-(?!none\b)/.test(clsStr)) {
      return true;
    }
    return false;
  }

  function applyIcon(el) {
    if (!el || el.nodeType !== 1) return;
    const rawName = el.getAttribute("data-ph") || el.getAttribute("data-lucide");
    if (!rawName) return;

    const clsStr = typeof el.className === "string" ? el.className : "";
    const rendered = el.dataset.mneRendered;
    if (
      rendered &&
      (rendered === rawName + "|" + clsStr ||
        ((rendered === "1" || rendered === rawName) && !/\bfill-(?!none\b)/.test(clsStr)))
    ) {
      return;
    }

    const phName = getPhosphorName(rawName);
    const isFilled = /\bfill-(?!none\b)/.test(clsStr);
    const desiredSize = detectSizeClass(clsStr);
    const renderKey = phName + "|" + (isFilled ? "1" : "0");

    for (let i = 0; i < ALL_SIZE_CLASSES.length; i++) {
      const sc = ALL_SIZE_CLASSES[i];
      if (sc !== desiredSize && el.classList.contains(sc)) {
        el.classList.remove(sc);
      }
    }

    el.classList.add("mne-ph-icon", desiredSize);
    if (el.dataset.mneIcon !== renderKey || !el.firstElementChild || el.firstElementChild.tagName.toLowerCase() !== "svg") {
      el.dataset.mneIcon = renderKey;
      const cloned = getCachedSvgNode(phName, isFilled);
      if (cloned && typeof el.replaceChildren === "function") {
        el.replaceChildren(cloned);
      } else {
        el.innerHTML = buildSvgMarkup(phName, isFilled);
      }
    }
    if (!el.hasAttribute("aria-label") && !el.hasAttribute("aria-hidden")) {
      el.setAttribute("aria-hidden", "true");
    }
    el.dataset.mneRendered = rawName + "|" + (typeof el.className === "string" ? el.className : "");
  }

  function render(root) {
    const scope = root && typeof root.querySelectorAll === "function" ? root : document;
    if (!scope) return;

    isUpdating = true;
    try {
      if (root && root.nodeType === 1 && (root.hasAttribute("data-lucide") || root.hasAttribute("data-ph"))) {
        applyIcon(root);
        pendingNodes.delete(root);
      }
      const nodes = scope.querySelectorAll("[data-lucide], [data-ph]");
      for (let i = 0; i < nodes.length; i++) {
        applyIcon(nodes[i]);
        pendingNodes.delete(nodes[i]);
      }
    } finally {
      isUpdating = false;
    }
  }

  function flushPendingIcons() {
    flushTimer = 0;
    if (!pendingNodes.size) return;
    const batch = Array.from(pendingNodes);
    pendingNodes.clear();
    isUpdating = true;
    try {
      for (let i = 0; i < batch.length; i++) {
        const node = batch[i];
        if (node && node.isConnected !== false) {
          applyIcon(node);
        }
      }
    } finally {
      isUpdating = false;
    }
  }

  function scheduleIconFlush() {
    if (flushTimer || !pendingNodes.size) return;
    flushTimer = setTimeout(flushPendingIcons, 16);
  }

  let observer = null;
  function startObserver() {
    if (observer || typeof MutationObserver === "undefined" || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (isUpdating) return;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === "attributes" && m.target) {
          if (!isIconUpToDate(m.target)) {
            pendingNodes.add(m.target);
          }
        } else if (m.type === "childList" && m.addedNodes) {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const node = m.addedNodes[j];
            if (node && node.nodeType === 1) {
              if (!isIconUpToDate(node)) {
                pendingNodes.add(node);
              }
              if (node.querySelectorAll) {
                const nested = node.querySelectorAll("[data-lucide], [data-ph]");
                for (let k = 0; k < nested.length; k++) {
                  if (!isIconUpToDate(nested[k])) {
                    pendingNodes.add(nested[k]);
                  }
                }
              }
            }
          }
        }
      }
      scheduleIconFlush();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-lucide", "data-ph"]
    });
  }

  if (typeof window !== "undefined") {
    window.MNE_ICONS = {
      map: ICON_MAP,
      getPhosphorName: getPhosphorName,
      detectSizeClass: detectSizeClass,
      buildSvg: function (rawName, isFilled) {
        return buildSvgMarkup(getPhosphorName(rawName), Boolean(isFilled));
      },
      render: render
    };

    window.lucide = {
      createIcons: function (opts) {
        if (opts && opts.nodes) {
          const list = opts.nodes;
          for (let i = 0; i < list.length; i++) {
            if (list[i]) render(list[i]);
          }
          return;
        }
        render((opts && opts.root) || document);
      }
    };

    function bindObserverOnFirstInteract() {
      let armed = false;
      const start = function () {
        if (armed) return;
        armed = true;
        startObserver();
      };
      if (typeof window.addEventListener === "function") {
        window.addEventListener("pointerdown", start, { once: true, capture: true, passive: true });
        window.addEventListener("touchstart", start, { once: true, capture: true, passive: true });
        window.addEventListener("keydown", start, { once: true, capture: true, passive: true });
      }
    }

    function initContainedPass() {
      let hadUnrendered = false;
      if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
        const unrendered = document.querySelectorAll(
          "[data-lucide]:not([data-mne-rendered]), [data-ph]:not([data-mne-rendered])"
        );
        if (unrendered.length) {
          hadUnrendered = true;
          isUpdating = true;
          try {
            for (let i = 0; i < unrendered.length; i++) {
              applyIcon(unrendered[i]);
            }
          } finally {
            isUpdating = false;
          }
        }
      }
      if (hadUnrendered) {
        setTimeout(startObserver, 800);
      } else {
        bindObserverOnFirstInteract();
      }
    }

    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initContainedPass);
      } else {
        initContainedPass();
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      ICON_MAP: ICON_MAP,
      SVG_PATHS: SVG_PATHS,
      FILLED_PATHS: FILLED_PATHS,
      getPhosphorName: getPhosphorName,
      detectSizeClass: detectSizeClass,
      buildSvgMarkup: buildSvgMarkup
    };
  }
})();
