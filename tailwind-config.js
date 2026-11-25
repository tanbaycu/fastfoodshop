// Shared Tailwind CSS Configuration — Editorial Culinary Magazine System
(function () {
  try {
    if (localStorage.getItem("mne_theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch {}
})();

tailwind.config = {
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Be Vietnam Pro"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      colors: {
        paper: {
          DEFAULT: "rgb(var(--rgb-paper) / <alpha-value>)",
          alt: "rgb(var(--rgb-paper-alt) / <alpha-value>)",
          card: "rgb(var(--rgb-paper-card) / <alpha-value>)",
          border: "rgb(var(--rgb-paper-border) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--rgb-ink) / <alpha-value>)",
          soft: "rgb(var(--rgb-ink-soft) / <alpha-value>)",
          muted: "rgb(var(--rgb-ink-muted) / <alpha-value>)",
          subtle: "rgb(var(--rgb-ink-subtle) / <alpha-value>)",
        },
        primary: {
          50: "#FBE9EA",
          100: "#F7D2D4",
          200: "#EEA4A8",
          300: "#E3747A",
          400: "#D94B53",
          500: "#D13039",
          600: "#C8232C",
          700: "#A61B23",
          800: "#85151C",
          900: "#631015",
          950: "#3D080B",
        },
        secondary: {
          50: "#FDF6E7",
          100: "#FAEBC8",
          200: "#F4D58D",
          300: "#EABD59",
          400: "#DFAA3A",
          500: "#C98F24",
          600: "#B7791F",
          700: "#925D18",
          800: "#744A16",
          900: "#5C3B14",
          950: "#352009",
        },
        accent: {
          50: "#EAF3EF",
          100: "#D1E6DD",
          200: "#A5CEBD",
          300: "#74B299",
          400: "#499478",
          500: "#317A5F",
          600: "#26614B",
          700: "#1E4D3B",
          800: "#173C2E",
          900: "#112E23",
          950: "#091A14",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        "slide-up": "slideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        "slide-down": "slideDown 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
        "scale-in": "scaleIn 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        "bounce-in": "bounceIn 0.5s ease-out",
        "spin-slow": "spin 8s linear infinite",
        float: "float 4s ease-in-out infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        wiggle: "wiggle 1s ease-in-out infinite",
        "bounce-slow": "bounceSlow 2.6s ease-in-out infinite",
        marquee: "marquee 34s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideDown: {
          "0%": { transform: "translateY(-16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        bounceIn: {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "70%": { transform: "scale(1.03)", opacity: "0.9" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        bounceSlow: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      boxShadow: {
        editorial: "0 14px 36px -14px rgba(24, 20, 18, 0.14)",
        "editorial-lg": "0 24px 56px -18px rgba(24, 20, 18, 0.22)",
        "ink-offset": "6px 6px 0 0 #181412",
        "ink-offset-sm": "4px 4px 0 0 #181412",
        "crimson-offset": "6px 6px 0 0 #C8232C",
        soft: "0 10px 28px -12px rgba(24, 20, 18, 0.12)",
        hover: "0 18px 36px -14px rgba(24, 20, 18, 0.18)",
        card: "0 10px 28px -12px rgba(24, 20, 18, 0.10)",
        "card-hover": "0 20px 44px -14px rgba(24, 20, 18, 0.20)",
      },
    },
  },
};
