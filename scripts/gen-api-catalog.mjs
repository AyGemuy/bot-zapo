// Membangun scripts/api-catalog.json dari kode sumber pages/api milik wudysoft (analisis statis AST).
//   node scripts/gen-api-catalog.mjs <folder pages/api> [keluaran=scripts/api-catalog.json] [folder plugins=plugins]
// Tiap keluarga ditandai `known` (bentuk respons dikenali dari kode: ada kunci result/url/image/…) dan `covered` (sudah dipakai plugin lama).
// Katalog = daftar "keluarga" endpoint (mis. ai/nano-banana dengan versi 2..73) + parameter, parameter wajib, action, dan metode.
import fs from "node:fs";
import path from "node:path";

import * as acorn from "acorn";
import * as walk from "acorn-walk";

const [, , dirArg, outArg = "scripts/api-catalog.json", pluginsArg = "src/plugins"] = process.argv;
if (!dirArg)
  throw new Error("pemakaian: node scripts/gen-api-catalog.mjs <folder pages/api> [keluaran]");
const ROOT = path.resolve(dirArg);
const SKIP_DIRS = new Set([
  "auth",
  "stats",
  "avatar",
  "playground",
  "hook",
  "system",
  "media",
  "general"
]);

const files = (d = ROOT) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? files(p) : e.name.endsWith(".js") ? [p] : [];
  });

const src = n => (n.type === "Identifier" ? n.name : "");
const isReqSrc = n =>
  n &&
  n.type === "MemberExpression" &&
  src(n.object) === "req" &&
  ["query", "body"].includes(src(n.property));
const containsReqSrc = n => {
  let hit = false;
  walk.simple(n, { MemberExpression: m => (isReqSrc(m) ? (hit = true) : 0) });
  return hit;
};

const USEFUL =
  /^(result|results|url|urls|image|images|imageUrl|img|photo|video|videoUrl|audio|audioUrl|music|text|answer|response|message|content|output|data|link|download|downloadUrl|file|files|items|list|title|reply|caption|description|translation|transcript|lyrics|images_url|src|poster)$/i;
const KIND = [
  ["image", /image|img|photo|picture|poster|thumbnail|png|jpg/i],
  ["video", /video|mp4|clip/i],
  ["audio", /audio|music|mp3|song|voice|sound/i],
  [
    "text",
    /^(text|answer|response|message|content|reply|caption|translation|transcript|lyrics|description)$/i
  ]
];
/** Bentuk respons sukses: kunci-kunci objek yang dikembalikan, ditelusuri dari res.json(...) lewat variabel / method class di berkas yang sama. */
function responseKeys(ast, handler) {
  const methods = new Map();
  walk.simple(ast, { MethodDefinition: m => methods.set(src(m.key), m.value) });
  const keysOfObj = o =>
    o.properties
      .filter(p => p.type === "Property" && !p.computed)
      .map(p => p.key.name ?? p.key.value)
      .filter(Boolean);
  const hasSpread = o => o.properties.some(p => p.type === "SpreadElement");
  const returnsOf = fn => {
    const rs = [];
    const visit = n => {
      if (!n || typeof n.type !== "string") return;
      if (n.type === "ReturnStatement" && n.argument) rs.push(n.argument);
      if (n !== fn && /Function/.test(n.type)) return;
      for (const k of Object.keys(n)) {
        const v = n[k];
        if (Array.isArray(v)) v.forEach(visit);
        else if (v && typeof v.type === "string") visit(v);
      }
    };
    visit(fn.body);
    return rs;
  };
  const locals = (fn, name) => {
    let init = null;
    walk.simple(fn.body, {
      VariableDeclarator: d => (src(d.id) === name && d.init ? (init ??= d.init) : 0)
    });
    return init;
  };
  const keys = new Set();
  const resolve = (node, scope, depth = 0) => {
    if (!node || depth > 4) return;
    if (node.type === "AwaitExpression") return resolve(node.argument, scope, depth);
    if (node.type === "ObjectExpression") {
      keysOfObj(node).forEach(k => keys.add(k));
      for (const p of node.properties)
        if (p.type === "SpreadElement") resolve(p.argument, scope, depth + 1);
      return;
    }
    if (node.type === "Identifier") return resolve(locals(scope, node.name), scope, depth + 1);
    if (node.type === "CallExpression" && node.callee.type === "MemberExpression") {
      const m = methods.get(src(node.callee.property));
      if (m) for (const r of returnsOf(m)) resolve(r, m, depth + 1);
    }
    if (node.type === "ConditionalExpression") {
      resolve(node.consequent, scope, depth + 1);
      resolve(node.alternate, scope, depth + 1);
    }
  };
  walk.simple(handler.body, {
    CallExpression: c => {
      if (c.callee.type !== "MemberExpression" || src(c.callee.property) !== "json") return;
      const st = c.callee.object;
      if (
        st.type === "CallExpression" &&
        src(st.callee.property) === "status" &&
        st.arguments[0]?.value === 200
      )
        resolve(c.arguments[0], handler);
    }
  });
  return [...keys];
}
function kindOf(keys) {
  const useful = keys.filter(k => USEFUL.test(k));
  if (!useful.length) return null;
  for (const [kind, re] of KIND) if (useful.some(k => re.test(k))) return kind;
  return "data";
}

function analyze(code) {
  let ast;
  try {
    ast = acorn.parse(code, { ecmaVersion: 2023, sourceType: "module" });
  } catch {
    return null;
  }
  const aliases = new Set();
  const params = new Set();
  const required = new Set();
  const actions = new Set();
  let handler = null;
  walk.simple(ast, {
    FunctionDeclaration: n => {
      if (n.id?.name === "handler" || (n.params.length >= 2 && src(n.params[0]) === "req"))
        handler ??= n;
    }
  });
  if (!handler) return null;
  const body = handler.body;
  // variabel yang menampung req.query / req.body (termasuk hasil destructuring)
  walk.simple(body, {
    VariableDeclarator: d => {
      if (!d.init || !containsReqSrc(d.init)) return;
      if (d.id.type === "Identifier") aliases.add(d.id.name);
      if (d.id.type === "ObjectPattern")
        for (const p of d.id.properties)
          if (p.type === "Property" && p.key.type === "Identifier") params.add(p.key.name);
    }
  });
  walk.simple(body, {
    MemberExpression: m => {
      if (m.computed) return;
      const name = src(m.property);
      if (isReqSrc(m.object)) params.add(name);
      else if (m.object.type === "Identifier" && aliases.has(m.object.name)) params.add(name);
    }
  });
  const paramOf = n => {
    if (n?.type === "Identifier" && params.has(n.name)) return n.name;
    if (
      n?.type === "MemberExpression" &&
      !n.computed &&
      (aliases.has(src(n.object)) || isReqSrc(n.object))
    )
      return src(n.property);
    return null;
  };
  const missing = t => {
    // !x | !a.x | (!x || !y) → semua wajib
    if (t.type === "UnaryExpression" && t.operator === "!")
      return [paramOf(t.argument)].filter(Boolean);
    if (t.type === "LogicalExpression" && t.operator === "||")
      return [...missing(t.left), ...missing(t.right)];
    return [];
  };
  const returns400 = n => {
    let ok = false;
    walk.simple(n, {
      CallExpression: c => {
        if (
          c.callee.type === "MemberExpression" &&
          src(c.callee.property) === "status" &&
          c.arguments[0]?.value === 400
        )
          ok = true;
      }
    });
    return ok;
  };
  // wajib: hanya if tingkat atas handler / try-block tingkat atas (bukan di dalam case action)
  const top = [];
  for (const s of body.body) {
    if (s.type === "TryStatement") top.push(...s.block.body);
    else top.push(s);
  }
  for (const s of top)
    if (s.type === "IfStatement" && returns400(s.consequent))
      for (const p of missing(s.test)) required.add(p);
  walk.simple(body, {
    SwitchCase: c => {
      if (c.test?.type === "Literal" && typeof c.test.value === "string") actions.add(c.test.value);
    }
  });
  let methods = "any";
  const text = code.slice(body.start, body.end);
  if (
    /req\.method\s*!==?\s*["']POST["']/.test(text) &&
    !/req\.method\s*===?\s*["']GET["']/.test(text)
  )
    methods = "post";
  if (/req\.method\s*!==?\s*["']GET["']/.test(text) && !/["']POST["']/.test(text)) methods = "get";
  return {
    respKeys: responseKeys(ast, handler),
    params: [...params].filter(p => p && !["method"].includes(p)),
    required: [...required],
    actions: params.has("action") ? [...actions] : [],
    methods
  };
}

const fam = new Map();
let skipped = 0;
for (const file of files()) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/").replace(/\.js$/, "");
  const parts = rel.split("/");
  if (parts.length < 2 || SKIP_DIRS.has(parts[0]) || /[[\]]/.test(rel)) {
    skipped++;
    continue;
  }
  if (process.env.DBG) console.error(rel);
  const info = analyze(fs.readFileSync(file, "utf8"));
  if (!info) {
    skipped++;
    continue;
  }
  const m = rel.match(/^(.*)\/v(\d+)$/);
  const id = m ? m[1] : rel;
  const f = fam.get(id) ?? {
    id,
    cat: parts[0],
    name: id.split("/").slice(1).join("-"),
    versions: [],
    vparams: {},
    params: new Set(),
    reqs: null,
    actions: new Set(),
    methods: new Set()
  };
  if (m) f.versions.push(Number(m[2]));
  info.params.forEach(p => f.params.add(p));
  info.actions.forEach(a => f.actions.add(a));
  info.respKeys.forEach(k => (f.resp ??= new Set()).add(k));
  f.methods.add(info.methods);
  f.reqs = f.reqs ? f.reqs.filter(r => info.required.includes(r)) : info.required;
  fam.set(id, f);
}

const RESULT_KEY =
  /^(result|results|url|urls|image|images|imageUrl|video|videoUrl|audio|audioUrl|text|answer|output|data|download|downloadUrl|link|lyrics|translation|transcript)$/i;
const pluginSrc = fs.existsSync(pluginsArg)
  ? (function readAll(d) {
      return fs
        .readdirSync(d, { withFileTypes: true })
        .map(e =>
          e.isDirectory()
            ? readAll(path.join(d, e.name))
            : e.name.endsWith(".js") && !path.join(d, e.name).includes(`${path.sep}api${path.sep}`)
              ? fs.readFileSync(path.join(d, e.name), "utf8")
              : ""
        )
        .join("\n");
    })(pluginsArg)
  : "";
const covered = f =>
  pluginSrc.includes(`/api/${f.id}`) ||
  pluginSrc.includes(`/api/${f.id.split("/").slice(0, 2).join("/")}`);
const out = [...fam.values()]
  .map(f => ({
    id: f.id,
    cat: f.cat,
    name: f.name,
    ...(f.versions.length ? { versions: f.versions.sort((a, b) => a - b) } : {}),
    params: [...f.params].filter(p => !f.reqs?.includes(p) || true),
    required: f.reqs ?? [],
    ...(f.actions.size ? { actions: [...f.actions] } : {}),
    ...(f.resp ? { resp: [...f.resp].slice(0, 12), kind: kindOf([...f.resp]) } : {}),
    known: [...(f.resp ?? [])].some(k => RESULT_KEY.test(k)),
    covered: covered(f),
    ...(f.methods.size === 1 && !f.methods.has("any") ? { method: [...f.methods][0] } : {})
  }))
  .sort((a, b) => a.id.localeCompare(b.id));
fs.mkdirSync(path.dirname(path.resolve(outArg)), { recursive: true });
fs.writeFileSync(outArg, JSON.stringify(out));
console.log(
  `${out.length} keluarga, ${out.reduce((n, f) => n + (f.versions?.length || 1), 0)} endpoint, ${skipped} dilewati → ${outArg}`
);
