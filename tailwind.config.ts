import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* ── Shadcn/Radix CSS-var tokens ── */
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        /* ── Atlas design palette ── */
        /* Deep peacock teal — primary brand.
           Scale steps reference CSS vars (space-separated RGB triplets)
           so the active Ritu theme can re-tint the whole site centrally.
           See globals.css for the per-season overrides. */
        teal: {
          50: "rgb(var(--c-teal-50)  / <alpha-value>)",
          100: "rgb(var(--c-teal-100) / <alpha-value>)",
          200: "rgb(var(--c-teal-200) / <alpha-value>)",
          300: "rgb(var(--c-teal-300) / <alpha-value>)",
          400: "rgb(var(--c-teal-400) / <alpha-value>)",
          500: "rgb(var(--c-teal-500) / <alpha-value>)",
          600: "rgb(var(--c-teal-600) / <alpha-value>)",
          700: "rgb(var(--c-teal-700) / <alpha-value>)", // PRIMARY
          800: "rgb(var(--c-teal-800) / <alpha-value>)",
          900: "rgb(var(--c-teal-900) / <alpha-value>)",
        },

        /* Saffron orange — CTA / accent */
        saffron: {
          50: "rgb(var(--c-saffron-50)  / <alpha-value>)",
          100: "rgb(var(--c-saffron-100) / <alpha-value>)",
          200: "rgb(var(--c-saffron-200) / <alpha-value>)",
          300: "rgb(var(--c-saffron-300) / <alpha-value>)",
          400: "rgb(var(--c-saffron-400) / <alpha-value>)",
          500: "rgb(var(--c-saffron-500) / <alpha-value>)", // PRIMARY CTA
          600: "rgb(var(--c-saffron-600) / <alpha-value>)",
          700: "rgb(var(--c-saffron-700) / <alpha-value>)",
          800: "rgb(var(--c-saffron-800) / <alpha-value>)",
          900: "rgb(var(--c-saffron-900) / <alpha-value>)",
        },

        /* Gold — decorative / highlights */
        gold: {
          50: "rgb(var(--c-gold-50)  / <alpha-value>)",
          100: "rgb(var(--c-gold-100) / <alpha-value>)",
          200: "rgb(var(--c-gold-200) / <alpha-value>)",
          300: "rgb(var(--c-gold-300) / <alpha-value>)",
          400: "rgb(var(--c-gold-400) / <alpha-value>)",
          500: "rgb(var(--c-gold-500) / <alpha-value>)", // PRIMARY GOLD
          600: "rgb(var(--c-gold-600) / <alpha-value>)",
          700: "rgb(var(--c-gold-700) / <alpha-value>)",
          800: "rgb(var(--c-gold-800) / <alpha-value>)",
          900: "rgb(var(--c-gold-900) / <alpha-value>)",
        },

        /* Ink — text / dark surfaces.
           Var-driven (like teal/saffron/gold) so a dark statement theme
           can invert it. :root in globals.css holds the warm defaults, so
           every light theme renders identically to the hardcoded values. */
        ink: {
          50: "rgb(var(--c-ink-50)  / <alpha-value>)",
          100: "rgb(var(--c-ink-100) / <alpha-value>)",
          200: "rgb(var(--c-ink-200) / <alpha-value>)",
          300: "rgb(var(--c-ink-300) / <alpha-value>)",
          400: "rgb(var(--c-ink-400) / <alpha-value>)",
          500: "rgb(var(--c-ink-500) / <alpha-value>)",
          600: "rgb(var(--c-ink-600) / <alpha-value>)",
          700: "rgb(var(--c-ink-700) / <alpha-value>)",
          800: "rgb(var(--c-ink-800) / <alpha-value>)",
          900: "rgb(var(--c-ink-900) / <alpha-value>)", // NEAR BLACK
        },

        /* Maroon — legacy, kept for legend/oral-history accents */
        maroon: {
          50: "#FDF2F8",
          100: "#FCE7F3",
          200: "#FBCFE8",
          300: "#F9A8D4",
          400: "#C2185B",
          500: "#880E4F",
          600: "#800020",
          700: "#6D001A",
          800: "#4A0012",
          900: "#2D000B",
        },
      },

      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },

      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },

      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        flicker: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.82" } },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.5s ease-out",
        flicker: "flicker 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};

export default config;
