// Shared Tailwind CSS Configuration - Món Ngon Express (Clean Flat UI-UX System)
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  try {
    var pref = localStorage.getItem("mne_theme") || "system";
    var prefersDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = pref === "dark" || (pref !== "light" && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.documentElement.setAttribute("data-theme-pref", pref);
  } catch (_) {}
})();

(function () {
  var mneTailwindConfig = {
    content: ["./*.html", "./*.js"],
    darkMode: ["class", '[data-theme="dark"]'],
    theme: {
      extend: {
        fontFamily: {
          sans: ["ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "Roboto", "sans-serif"],
          display: ["ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "Roboto", "sans-serif"],
          mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
        },
        colors: {
          /* Core UI-UX Skill Semantic Tokens */
          background: "var(--background)",
          "background-hover": "var(--background-hover)",
          surface: "var(--surface)",
          "surface-hover": "var(--surface-hover)",
          "surface-overlay": "var(--surface-overlay)",
          "item-hover": "var(--item-hover)",
          foreground: "rgb(var(--rgb-foreground) / <alpha-value>)",
          muted: "rgb(var(--rgb-muted) / <alpha-value>)",
          border: "var(--border)",
          "border-strong": "var(--border-strong)",
          "tab-rail": "var(--tab-rail)",
          "tab-selected": "var(--tab-selected)",
          primary: {
            DEFAULT: "var(--primary)",
            hover: "var(--primary-hover)",
            foreground: "var(--primary-foreground)",
            light: "var(--primary-light)",
            50: "#FBE9EA",
            100: "#F7D2D4",
            200: "#EEA4A8",
            300: "#E3747A",
            400: "#EF5350",
            500: "#D13039",
            600: "var(--primary)",
            700: "var(--primary-hover)",
            800: "#85151C",
            900: "#631015",
            950: "#3D080B",
          },
          secondary: {
            DEFAULT: "var(--secondary)",
            hover: "var(--secondary-hover)",
            50: "#FFFBEB",
            100: "#FEF3C7",
            200: "#FDE68A",
            300: "#FCD34D",
            400: "#FBBF24",
            500: "#F59E0B",
            600: "#D97706",
            700: "#BB4D00",
            800: "#92400E",
            900: "#78350F",
          },
          "button-hover": "var(--button-hover)",
          danger: "var(--danger)",
          "danger-bg": "var(--danger-bg)",
          "danger-bg-hover": "var(--danger-bg-hover)",
          error: "var(--error)",
          "error-bg": "var(--error-bg)",
          "error-text": "var(--error-text)",
          "error-strong": "var(--error-strong)",
          success: "var(--success)",
          "success-bg": "var(--success-bg)",
          warning: "var(--warning)",
          "warning-bg": "var(--warning-bg)",
          neutral: "var(--neutral)",
          "neutral-bg": "var(--neutral-bg)",

          /* Compatibility aliases mapped cleanly to new design tokens */
          paper: {
            DEFAULT: "var(--background)",
            alt: "var(--item-hover)",
            card: "var(--surface)",
            border: "var(--border-strong)",
          },
          ink: {
            DEFAULT: "rgb(var(--rgb-foreground) / <alpha-value>)",
            soft: "rgb(var(--rgb-foreground) / <alpha-value>)",
            muted: "rgb(var(--rgb-muted) / <alpha-value>)",
            subtle: "rgb(var(--rgb-muted) / <alpha-value>)",
          },
          accent: {
            50: "var(--success-bg)",
            100: "var(--success-bg)",
            400: "var(--success)",
            500: "var(--success)",
            600: "var(--success)",
            700: "var(--success)",
            800: "var(--success)",
          },
        },
        borderColor: {
          focus: "var(--border-focus)",
        },
        ringColor: {
          focus: "var(--ring-focus)",
        },
        boxShadow: {
          popover: "var(--shadow-popover)",
          modal: "var(--shadow-modal)",
        },
        animation: {
          "progress-slide": "progressSlide 1.2s ease-in-out infinite",
        },
        keyframes: {
          progressSlide: {
            from: { transform: "translateX(-100%)" },
            to: { transform: "translateX(300%)" },
          },
        },
      },
    },
  };

  if (typeof window !== "undefined" && window.tailwind) {
    window.tailwind.config = mneTailwindConfig;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = mneTailwindConfig;
  }
})();
