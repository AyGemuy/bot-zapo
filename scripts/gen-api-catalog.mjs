// Membangun scripts/api-catalog.json dari kode sumber pages/api milik bot-zapo (analisis statis AST).
// Format route baru: `export default { name, category, required, optional, options, methods, path, async execute({req,res,...params}) }`
// → metadata dibaca dari literal objek; bentuk respons dari res.status(200).json(...) di dalam execute.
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

const lit = n => {
  switch (n?.type) {
    case "Literal":
      return n.value;
    case "TemplateLiteral":
      return n.expressions.length ? undefined : n.quasis.map(q => q.value.cooked).join("");
    case "ArrayExpression":
      return n.elements.map(lit);
    case "ObjectExpression": {
      const o = {};
      for (const p of n.properties) {
        if (p.type !== "Property" || p.computed || p.kind !== "init") continue;
        if (/Function/.test(p.value.type)) continue;
        const v = lit(p.value);
        if (v !== undefined) o[p.key.name ?? p.key.value] = v;
      }
      return o;
    }
    default:
      return undefined;
  }
};

function analyze(code) {
  let ast;
  try {
    ast = acorn.parse(code, { ecmaVersion: 2023, sourceType: "module" });
  } catch {
    return null;
  }
  const def = ast.body.find(n => n.type === "ExportDefaultDeclaration")?.declaration;
  if (def?.type !== "ObjectExpression") return null;
  const meta = lit(def) ?? {};
  const exec = def.properties.find(p => p.type === "Property" && src(p.key) === "execute")?.value;
  if (!exec?.body) return null;
  const params = new Set([
    ...(meta.required ?? []),
    ...(meta.optional ?? []),
    ...Object.keys(meta.options ?? {})
  ]);
  // contoh pemakaian menyebut parameter yang dibaca lewat `...params` (tidak terlihat di daftar arg)
  if (typeof meta.example === "string")
    for (const [, k] of meta.example.matchAll(/[?&]([A-Za-z_][\w]*)=/g)) params.add(k);
  // execute({ req, res, prompt, ...rest }) → nama langsung + rest.<x>
  let rest = null;
  const arg = exec.params[0];
  if (arg?.type === "ObjectPattern")
    for (const p of arg.properties) {
      if (p.type === "RestElement") rest = src(p.argument);
      else if (
        p.type === "Property" &&
        p.key.type === "Identifier" &&
        !["req", "res"].includes(p.key.name)
      )
        params.add(p.key.name);
    }
  // alias: const params = req.method === "GET" ? req.query : req.body;  (juga `|| {}` / `?? {}`)
  const alias = new Set(rest ? [rest] : []);
  const isReq = n =>
    !!n &&
    (isReqSrc(n) ||
      (n.type === "ConditionalExpression" && isReq(n.consequent) && isReq(n.alternate)) ||
      (n.type === "LogicalExpression" && (isReq(n.left) || isReq(n.right))) ||
      (n.type === "ChainExpression" && isReq(n.expression)) ||
      (n.type === "Identifier" && alias.has(n.name)));
  for (let pass = 0; pass < 2; pass++)
    walk.simple(exec.body, {
      VariableDeclarator: d => {
        if (d.id.type === "Identifier" && isReq(d.init)) alias.add(d.id.name);
      }
    });
  const inferred = new Set();
  const nameOf = n => {
    if (n?.type === "ChainExpression") n = n.expression;
    if (n?.type === "MemberExpression" && !n.computed && isReq(n.object)) return src(n.property);
    if (n?.type === "Identifier" && localFromReq.has(n.name)) return n.name;
    return "";
  };
  const localFromReq = new Set();
  walk.simple(exec.body, {
    MemberExpression: m => {
      if (m.computed) return;
      if (isReq(m.object)) params.add(src(m.property));
    },
    VariableDeclarator: d => {
      if (d.id.type !== "ObjectPattern" || !isReq(d.init)) return;
      for (const p of d.id.properties)
        if (p.type === "Property" && p.key.type === "Identifier") {
          params.add(p.key.name);
          if (p.value.type === "Identifier" || (p.value.type === "AssignmentPattern" && false))
            localFromReq.add(p.value.name);
        }
    }
  });
  // wajib = pemeriksaan 400 di tingkat atas fungsi (bukan di dalam switch/case action tertentu)
  const top = [
    ...exec.body.body,
    ...exec.body.body.filter(x => x.type === "TryStatement").flatMap(x => x.block.body)
  ];
  for (const st of top) {
    if (
      st.type !== "IfStatement" ||
      !/status\(\s*400/.test(code.slice(st.consequent.start, st.consequent.end))
    )
      continue;
    const terms = [];
    const flat = n =>
      n.type === "LogicalExpression" && n.operator === "||"
        ? (flat(n.left), flat(n.right))
        : terms.push(n);
    flat(st.test);
    for (const t of terms)
      if (t.type === "UnaryExpression" && t.operator === "!") {
        const nme = nameOf(t.argument);
        if (nme) inferred.add(nme);
      }
  }
  const m = (meta.methods ?? ["GET", "POST"]).map(x => String(x).toLowerCase());
  const methods = m.length === 1 ? m[0] : "any";
  const opt = meta.options ?? {};
  return {
    meta,
    respKeys: responseKeys(ast, exec),
    params: [
      ...params,
      ...(Array.isArray(opt.targetAction) && !params.has("action") ? ["action"] : [])
    ].filter(
      p =>
        p &&
        !(Array.isArray(opt.targetAction) && p === "targetAction") &&
        (!["method", "req", "res", "path"].includes(p) || (meta.required ?? []).includes(p))
    ),
    required: [...new Set([...(meta.required ?? []), ...inferred])],
    options: opt,
    actions: Array.isArray(opt.action)
      ? opt.action
      : Array.isArray(opt.targetAction)
        ? opt.targetAction
        : [],
    methods,
    auth: !!meta.auth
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
    methods: new Set(),
    options: {},
    auth: false
  };
  if (m) f.versions.push(Number(m[2]));
  info.params.forEach(p => f.params.add(p));
  info.actions.forEach(a => f.actions.add(a));
  if (info.auth) f.auth = true;
  for (const [k, v] of Object.entries(info.options))
    if (Array.isArray(v)) f.options[k] = [...new Set([...(f.options[k] ?? []), ...v])];
  f.desc ||= info.meta.description;
  f.aliases = [...new Set([...(f.aliases ?? []), ...(info.meta.aliases ?? [])])];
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
            : e.name.endsWith(".js") &&
                !path.join(d, e.name).includes(`${path.sep}api${path.sep}`) &&
                !fs.readFileSync(path.join(d, e.name), "utf8").includes("@generated wudysoft-api")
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
    ...(Object.keys(f.options).length ? { options: f.options } : {}),
    ...(f.auth ? { auth: true } : {}),
    ...(f.desc ? { desc: f.desc } : {}),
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
