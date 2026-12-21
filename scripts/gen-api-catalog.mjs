// Membangun scripts/api-catalog.json dari kode sumber pages/api milik wudysoft (analisis statis AST).
//   node scripts/gen-api-catalog.mjs <folder pages/api> [keluaran=scripts/api-catalog.json] [folder plugins=plugins]
// Tiap keluarga ditandai `known` (bentuk respons dikenali dari kode: ada kunci result/url/image/…) dan `covered` (sudah dipakai plugin lama).
// Katalog = daftar "keluarga" endpoint (mis. ai/nano-banana dengan versi 2..73) + parameter, parameter wajib, action, dan metode.
import fs from "node:fs";
import path from "node:path";

import * as acorn from "acorn";
import * as walk from "acorn-walk";

import { BLOCK } from "./api-block.mjs";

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
      const is200 =
        st.type === "CallExpression" &&
        src(st.callee.property) === "status" &&
        st.arguments[0]?.value === 200;
      if (is200 || src(st) === "res") resolve(c.arguments[0], handler);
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

/** Nilai literal dari node AST (metadata route). */
function lit(n) {
  if (n.type === "Literal") return n.value;
  if (n.type === "ArrayExpression") return n.elements.map(e => (e ? lit(e) : undefined));
  if (n.type === "ObjectExpression")
    return Object.fromEntries(
      n.properties
        .filter(p => p.type === "Property" && !p.computed && !/Function/.test(p.value.type))
        .map(p => [p.key.name ?? p.key.value, lit(p.value)])
    );
  return undefined;
}

/** Route format `export default { name, required, methods, ..., async execute() {} }`. */
function analyze(code) {
  let ast;
  try {
    ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "module" });
  } catch {
    return null;
  }
  const def = ast.body.find(n => n.type === "ExportDefaultDeclaration")?.declaration;
  if (def?.type !== "ObjectExpression") return null;
  const handler = def.properties.find(p => p.key?.name === "execute")?.value;
  if (!handler) return null;
  const meta = lit(def);
  const params = new Set();
  const required = new Set(Array.isArray(meta.required) ? meta.required : []);
  const actions = new Set(meta.options?.action ?? []);
  const aliases = new Set();
  const addPattern = pat => {
    for (const p of pat.properties) {
      if (p.type === "RestElement") aliases.add(p.argument.name);
      else if (p.key.type === "Identifier") params.add(p.key.name);
    }
  };
  const first = handler.params[0];
  if (first?.type === "ObjectPattern") addPattern(first);
  else if (first) aliases.add(first.name);
  const body = handler.body;
  walk.simple(body, {
    VariableDeclarator: d => {
      if (!d.init) return;
      const fromAlias = d.init.type === "Identifier" && aliases.has(d.init.name);
      // const params = parseParams(req)
      const fromReq =
        d.init.type === "CallExpression" && d.init.arguments.some(a => src(a) === "req");
      if (!fromAlias && !fromReq && !containsReqSrc(d.init)) return;
      if (d.id.type === "Identifier") aliases.add(d.id.name);
      if (d.id.type === "ObjectPattern") addPattern(d.id);
    }
  });
  walk.simple(body, {
    MemberExpression: m => {
      if (m.computed) return;
      if (isReqSrc(m.object) || (m.object.type === "Identifier" && aliases.has(m.object.name)))
        params.add(src(m.property));
    },
    SwitchStatement: s => {
      const d = s.discriminant;
      const name = d.type === "Identifier" ? d.name : src(d.property ?? {});
      if (name !== "action") return;
      for (const c of s.cases) if (typeof c.test?.value === "string") actions.add(c.test.value);
    }
  });
  params.delete("req");
  params.delete("res");
  params.delete("method");
  required.forEach(r => params.add(r));
  // Jenis media yang dikirim langsung oleh route (Content-Type biner).
  const binary = code.match(/Content-Type["'`]\s*,\s*["'`](image|video|audio)\//i)?.[1]?.toLowerCase();
  const m = meta.methods ?? [];
  return {
    respKeys: responseKeys(ast, handler),
    params: [...params].filter(Boolean),
    required: [...required],
    actions: params.has("action") ? [...actions] : [],
    methods: m.length === 1 ? m[0].toLowerCase() : "any",
    binary
  };
}

const fam = new Map();
let skipped = 0;
for (const file of files()) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/").replace(/\.js$/, "");
  const parts = rel.split("/");
  if (parts.length < 2 || SKIP_DIRS.has(parts[0]) || /[[\]]/.test(rel) || BLOCK.test(rel)) {
    skipped++;
    continue;
  }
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
    specs: new Map()
  };
  f.specs.set(m ? Number(m[2]) : 0, info);
  fam.set(id, f);
}

const spec = i => ({
  params: i.params,
  required: i.required,
  ...(i.actions.length ? { actions: i.actions } : {}),
  ...(i.methods !== "any" ? { method: i.methods } : {}),
  ...(i.binary ? { kind: i.binary } : kindOf(i.respKeys) ? { kind: kindOf(i.respKeys) } : {}),
  ...(i.respKeys.length ? { resp: i.respKeys.slice(0, 12) } : {})
});

const RESULT_KEY =
  /^(result|results|url|urls|image|images|imageUrl|video|videoUrl|audio|audioUrl|text|answer|output|data|download|downloadUrl|link|lyrics|translation|transcript)$/i;
const pluginSrc = fs.existsSync(pluginsArg)
  ? fs
      .readdirSync(pluginsArg, { recursive: true })
      .filter(f => f.endsWith(".js"))
      .map(f => fs.readFileSync(path.join(pluginsArg, f), "utf8"))
      .filter(code => !code.includes("@generated wudysoft-api"))
      .join("\n")
  : "";
const covered = id =>
  new RegExp(`/api/${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(pluginSrc);
const out = [...fam.values()]
  .map(f => {
    const versions = [...f.specs.keys()].sort((a, b) => a - b);
    const latest = spec(f.specs.get(versions.at(-1)));
    const multi = versions.length > 1 || versions[0] !== 0;
    const resp = latest.resp ?? [];
    return {
      id: f.id,
      cat: f.cat,
      name: f.name,
      ...latest,
      ...(multi
        ? { versions, v: Object.fromEntries(versions.map(n => [n, spec(f.specs.get(n))])) }
        : {}),
      known: Boolean(f.specs.get(versions.at(-1)).binary) || resp.some(k => RESULT_KEY.test(k)),
      covered: covered(f.id)
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));
fs.mkdirSync(path.dirname(path.resolve(outArg)), { recursive: true });
fs.writeFileSync(outArg, JSON.stringify(out));
console.log(
  `${out.length} keluarga, ${out.reduce((n, f) => n + (f.versions?.length || 1), 0)} endpoint, ${skipped} dilewati → ${outArg}`
);
