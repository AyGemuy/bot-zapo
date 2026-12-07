// Tema konsol (warna 256, latar teks, bar, spinner) — dipakai panel startup, pill/kartu log, dan banner siap.
function noColor() {
  return !process.stdout.isTTY || !!process.env.NO_COLOR;
}
function mk(p, extra = {}) {
  return {
    palette: p,
    bar: ["█", "░"],
    spin: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
    box: ["╭", "╮", "╰", "╯", "─", "│"],
    grad: [99, 105, 111, 117, 123],
    chip: true,
    ...extra
  };
}
const CONSOLE_THEMES = {
  trending: {
    name: "Trending",
    ...mk(
      { red: 204, green: 78, yellow: 221, blue: 75, magenta: 177, cyan: 87, gray: 245, white: 255 },
      { bar: ["━", "─"], grad: [201, 165, 129, 93, 57, 51] }
    )
  },
  modern: {
    name: "Modern",
    ...mk(
      {
        red: 203,
        green: 114,
        yellow: 179,
        blue: 69,
        magenta: 140,
        cyan: 80,
        gray: 244,
        white: 252
      },
      { grad: [39, 45, 81, 117, 153] }
    )
  },
  neon: {
    name: "Neon",
    ...mk(
      { red: 197, green: 46, yellow: 226, blue: 39, magenta: 201, cyan: 51, gray: 242, white: 231 },
      { bar: ["▰", "▱"], grad: [201, 207, 213, 219, 225], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  // Pasangan tema bot (WhatsApp) → konsol, supaya log dan pesan WhatsApp satu gaya
  soft: {
    name: "Soft",
    ...mk(
      {
        red: 217,
        green: 151,
        yellow: 223,
        blue: 111,
        magenta: 183,
        cyan: 152,
        gray: 245,
        white: 255
      },
      { bar: ["▰", "▱"], grad: [217, 218, 219, 183, 147], box: ["╭", "╮", "╰", "╯", "─", "┃"] }
    )
  },
  neoxr: {
    name: "Neoxr",
    ...mk(
      { red: 196, green: 40, yellow: 220, blue: 33, magenta: 129, cyan: 45, gray: 243, white: 255 },
      { bar: ["▮", "▯"], grad: [196, 202, 208, 214, 220], box: ["╔", "╗", "╚", "╝", "═", "║"] }
    )
  },
  arrow: {
    name: "Arrow",
    ...mk(
      { red: 203, green: 77, yellow: 185, blue: 74, magenta: 139, cyan: 80, gray: 244, white: 253 },
      { bar: ["▸", "·"], grad: [74, 80, 86, 122, 158] }
    )
  },
  royal: {
    name: "Royal",
    ...mk(
      { red: 160, green: 71, yellow: 220, blue: 62, magenta: 97, cyan: 74, gray: 245, white: 230 },
      { bar: ["═", "─"], grad: [94, 136, 178, 220, 222], box: ["╔", "╗", "╚", "╝", "═", "║"] }
    )
  },
  tech: {
    name: "Tech",
    ...mk(
      { red: 203, green: 48, yellow: 191, blue: 39, magenta: 135, cyan: 51, gray: 242, white: 231 },
      { bar: ["■", "□"], grad: [22, 28, 34, 40, 46], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  glass: {
    name: "Glass",
    ...mk(
      {
        red: 211,
        green: 121,
        yellow: 229,
        blue: 117,
        magenta: 183,
        cyan: 159,
        gray: 249,
        white: 255
      },
      { bar: ["▓", "░"], grad: [195, 159, 123, 117, 111] }
    )
  },
  aurora: {
    name: "Aurora",
    ...mk(
      { red: 204, green: 84, yellow: 227, blue: 69, magenta: 171, cyan: 86, gray: 244, white: 255 },
      { bar: ["━", "╌"], grad: [48, 42, 36, 99, 135, 171] }
    )
  },
  cyber: {
    name: "Cyber",
    ...mk(
      { red: 197, green: 46, yellow: 226, blue: 27, magenta: 201, cyan: 51, gray: 240, white: 231 },
      { bar: ["▰", "▱"], grad: [201, 165, 129, 51, 45], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  classic: {
    name: "Klasik",
    ...mk(
      { red: 1, green: 2, yellow: 3, blue: 4, magenta: 5, cyan: 6, gray: 8, white: 7 },
      {
        bar: ["#", "-"],
        spin: ["|", "/", "-", "\\"],
        grad: [6, 6, 6],
        box: ["+", "+", "+", "+", "-", "|"],
        chip: false
      }
    )
  },
  mono: {
    name: "Monokrom",
    ...mk(
      {},
      {
        bar: ["=", "."],
        spin: ["-", "\\", "|", "/"],
        grad: [],
        box: ["+", "+", "+", "+", "-", "|"],
        chip: false
      }
    ),
    mono: true
  }
};
const CONSOLE_THEME_IDS = Object.keys(CONSOLE_THEMES);
let current = CONSOLE_THEMES[process.env.LOG_THEME] ? process.env.LOG_THEME : "trending";
function getConsoleTheme() {
  return { id: current, ...CONSOLE_THEMES[current] };
}
function setConsoleTheme(id) {
  if (CONSOLE_THEMES[id]) current = id;
  return current;
}
function colorOn() {
  return !noColor() && !CONSOLE_THEMES[current].mono;
}
const RESET = "\x1b[0m";
function n(name) {
  return CONSOLE_THEMES[current].palette[name];
}
/** Teks berwarna (nama palet atau nomor 256). */
function fg(name, s, bold = false) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[${bold ? "1;" : ""}38;5;${typeof name === "number" ? name : n(name)}m${s}${RESET}`
    : bold && colorOn()
      ? `\x1b[1m${s}${RESET}`
      : String(s);
}
/** Chip dengan LATAR berwarna (teks gelap) — gaya "badge". */
function chip(name, s) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[1;38;5;16;48;5;${n(name)}m ${s} ${RESET}`
    : `[${s}]`;
}
/** Teks dengan latar gelap tipis (untuk isi pesan). */
function tint(name, s) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[38;5;${n(name)};48;5;236m ${s} ${RESET}`
    : String(s);
}
function dim(s) {
  return colorOn() ? `\x1b[2m${s}${RESET}` : String(s);
}
function bold(s) {
  return colorOn() ? `\x1b[1m${s}${RESET}` : String(s);
}
/** Gradien horizontal per karakter. */
function gradient(s) {
  const g = CONSOLE_THEMES[current].grad;
  if (!colorOn() || !g.length) return String(s);
  const a = [...String(s)];
  return (
    a
      .map((ch, i) =>
        ch === " " ? ch : `\x1b[38;5;${g[Math.floor((i / Math.max(a.length, 1)) * g.length)]}m${ch}`
      )
      .join("") + RESET
  );
}

export {
  CONSOLE_THEMES,
  CONSOLE_THEME_IDS,
  getConsoleTheme,
  setConsoleTheme,
  colorOn,
  fg,
  chip,
  tint,
  dim,
  bold,
  gradient
};
