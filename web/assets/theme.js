// Mesin tema (dimuat di <head> agar tidak ada kilatan warna). Meniru Theme Engine Next.js: preset → CSS variable di <html>.
(function () {
  const KEY = "wb_theme_v1";
  const clamp = (n, a = 0, b = 255) => Math.min(b, Math.max(a, n));
  const hexToRgb = h => {
    h = String(h || "").replace("#", "");
    if (h.length === 3)
      h = h
        .split("")
        .map(c => c + c)
        .join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = a => "#" + a.map(v => Math.round(clamp(v)).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => {
    const A = hexToRgb(a),
      B = hexToRgb(b);
    return toHex(A.map((v, i) => v + (B[i] - v) * t));
  };
  const rgba = (h, a) => {
    const c = hexToRgb(h);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  };
  const lum = h => {
    const c = hexToRgb(h).map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };

  // id, nama, a1, a2, a3, bg1, bg2, text, muted  (subset preset Next.js)
  const PRESETS = [
    [
      "midnight",
      "Midnight Aurora",
      "#6d5efc",
      "#38e1c6",
      "#f472b6",
      "#05060f",
      "#0f1230",
      "#eef0ff",
      "#9aa0c8"
    ],
    [
      "fluent",
      "Fluent Dark",
      "#0078d4",
      "#4cc2ff",
      "#8764b8",
      "#0b0d11",
      "#16191f",
      "#f3f2f1",
      "#a19f9d"
    ],
    ["ocean", "Ocean", "#0ea5e9", "#22d3ee", "#3b82f6", "#04121f", "#082f49", "#f8fafc", "#94a3b8"],
    [
      "aurora",
      "Aurora",
      "#10b981",
      "#22d3ee",
      "#a78bfa",
      "#060b17",
      "#0f2133",
      "#f8fafc",
      "#94a3b8"
    ],
    [
      "sunset",
      "Sunset",
      "#f97316",
      "#fb7185",
      "#fbbf24",
      "#160a0c",
      "#2b1319",
      "#f8fafc",
      "#b3a0a4"
    ],
    [
      "sakura",
      "Sakura",
      "#ec4899",
      "#f9a8d4",
      "#c084fc",
      "#140a12",
      "#2a1224",
      "#f8fafc",
      "#b8a0b2"
    ],
    ["royal", "Royal", "#7c3aed", "#c084fc", "#f0abfc", "#0b0716", "#1a1033", "#f8fafc", "#a99ec4"],
    [
      "matrix",
      "Matrix",
      "#059669",
      "#10b981",
      "#34d399",
      "#030d07",
      "#091f14",
      "#e6fff3",
      "#7fb59a"
    ],
    [
      "dracula",
      "Dracula",
      "#bd93f9",
      "#ff79c6",
      "#50fa7b",
      "#191a21",
      "#282a36",
      "#f8f8f2",
      "#a9b0d0"
    ],
    [
      "snow",
      "Snow (terang)",
      "#0284c7",
      "#0ea5e9",
      "#6366f1",
      "#e8eef6",
      "#ffffff",
      "#0f172a",
      "#475569"
    ]
  ];
  const DEFAULT = {
    theme: "midnight",
    anim: true,
    particles: true,
    blobs: true,
    smooth: true,
    sound: false
  };

  function load() {
    try {
      return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    } catch {
      return { ...DEFAULT };
    }
  }
  function save(c) {
    try {
      localStorage.setItem(KEY, JSON.stringify(c));
    } catch {}
  }

  function apply(cfg) {
    const p = PRESETS.find(x => x[0] === cfg.theme) || PRESETS[0];
    const [, , a1, a2, a3, bg1, bg2, text, muted] = p;
    const light = lum(bg2) > 0.4;
    const root = document.documentElement,
      st = root.style;
    const surface = mix(bg1, bg2, 0.6);
    const vars = {
      "--a1": a1,
      "--a2": a2,
      "--a3": a3,
      "--bg1": bg1,
      "--bg2": bg2,
      "--text": text,
      "--muted": muted,
      "--on-accent": lum(mix(a1, a3, 0.5)) > 0.42 ? "#0b1220" : "#ffffff",
      "--glass": rgba(bg2, 0.4),
      "--glass-strong": rgba(mix(bg2, text, 0.08), 0.5),
      "--border": rgba(text, 0.2),
      "--border-glow": rgba(a2, 0.38),
      "--surface": surface,
      "--surface-2": mix(bg2, text, 0.07),
      "--surface-3": mix(bg2, text, 0.16),
      "--dock-bg": rgba(mix(bg1, bg2, 0.5), 0.94),
      "--dock-border": rgba(text, 0.22),
      "--shadow-c": light ? "#334155" : "#000000",
      "--ok": light ? "#059669" : "#34d399",
      "--warn": light ? "#b45309" : "#fbbf24",
      "--err": light ? "#dc2626" : "#f87171",
      "--bg-aurora": `radial-gradient(60% 55% at 15% 10%, ${rgba(a2, 0.42)}, transparent 70%), radial-gradient(50% 50% at 88% 18%, ${rgba(a1, 0.42)}, transparent 70%), radial-gradient(65% 60% at 50% 105%, ${rgba(a3, 0.3)}, transparent 70%)`
    };
    for (const k in vars) st.setProperty(k, vars[k]);
    root.style.colorScheme = light ? "light" : "dark";
    root.dataset.anim = cfg.anim ? "on" : "off";
    root.dataset.particles = cfg.particles ? "on" : "off";
    root.dataset.blobs = cfg.blobs ? "on" : "off";
    root.dataset.light = light ? "1" : "0";
    window.dispatchEvent(new CustomEvent("wb:theme", { detail: cfg }));
  }

  const cfg = load();
  apply(cfg);
  // splash hanya pada kunjungan pertama per sesi tab (aplikasi multi-halaman → jangan ulang tiap pindah halaman)
  try {
    if (
      !sessionStorage.getItem("wb_booted") &&
      cfg.anim &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      document.documentElement.classList.add("is-loading");
  } catch {}

  window.WB_THEME = {
    PRESETS,
    get: () => ({ ...cfg }),
    set(patch) {
      Object.assign(cfg, patch);
      save(cfg);
      apply(cfg);
    },
    colors: () => {
      const p = PRESETS.find(x => x[0] === cfg.theme) || PRESETS[0];
      return { a1: p[2], a2: p[3], a3: p[4] };
    }
  };
  window.addEventListener("storage", e => {
    if (e.key === KEY) {
      Object.assign(cfg, load());
      apply(cfg);
    }
  });
})();
