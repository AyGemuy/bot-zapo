// Membaca kode server API (folder pages/api) secara statis → src/api/api-spec.json.
// Per endpoint (termasuk tiap versi): nama parameter yang BENAR-BENAR dibaca kode, parameter wajib,
// wajib per action, dan kunci respons sukses. Kode server tidak dijalankan.
//   node scripts/gen-api-spec.mjs <folder pages/api> [keluaran=src/api/api-spec.json]
import fs from "node:fs";
import path from "node:path";

import * as acorn from "acorn";

const [, , dirArg, outArg = "src/api/api-spec.json"] = process.argv;
if (!dirArg)
  throw new Error("pemakaian: node scripts/gen-api-spec.mjs <folder pages/api> [keluaran]");
const ROOT = path.resolve(dirArg);
const SKIP = new Set([
  "auth",
  "stats",
  "avatar",
  "playground",
  "hook",
  "system",
  "general",
  "user",
  "top-up"
]);
const HIDDEN = new Set(["req", "res", "method"]);

function* walk(node, stop) {
  if (!node || typeof node.type !== "string") return;
  yield node;
  for (const key of Object.keys(node)) {
    const v = node[key];
    for (const child of Array.isArray(v) ? v : [v])
      if (child && typeof child.type === "string" && !stop?.(child)) yield* walk(child, stop);
  }
}
const files = d =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? files(p) : e.name.endsWith(".js") ? [p] : [];
  });
const idName = n => (n?.type === "Identifier" ? n.name : null);
const keyName = p => idName(p.key) ?? (typeof p.key?.value === "string" ? p.key.value : null);
const literal = n => {
  if (!n) return undefined;
  if (n.type === "Literal") return n.value;
  if (n.type === "ArrayExpression") return n.elements.map(literal).filter(x => x !== undefined);
  if (n.type === "ObjectExpression")
    return Object.fromEntries(
      n.properties
        .filter(p => p.type === "Property")
        .map(p => [keyName(p), literal(p.value)])
        .filter(([, v]) => v !== undefined)
    );
  return undefined;
};
const isReqBag = n =>
  n?.type === "MemberExpression" &&
  idName(n.object) === "req" &&
  ["query", "body"].includes(idName(n.property));
/** Ekspresi yang nilainya seluruh query/body: req.query, params, a ? query : body, { ...req.body }, … */
function isBag(n, bags) {
  if (!n) return false;
  if (isReqBag(n)) return true;
  if (n.type === "Identifier") return bags.has(n.name);
  if (n.type === "ConditionalExpression")
    return isBag(n.consequent, bags) || isBag(n.alternate, bags);
  if (n.type === "LogicalExpression") return isBag(n.left, bags) || isBag(n.right, bags);
  if (n.type === "AssignmentExpression") return isBag(n.right, bags);
  if (n.type === "ObjectExpression")
    return n.properties.some(p => p.type === "SpreadElement" && isBag(p.argument, bags));
  return false;
}

function findRoute(ast) {
  const decls = new Map();
  for (const st of ast.body)
    if (st.type === "VariableDeclaration")
      for (const d of st.declarations) decls.set(idName(d.id), d.init);
  for (const st of ast.body) {
    if (st.type !== "ExportDefaultDeclaration") continue;
    let d = st.declaration;
    if (d.type === "Identifier") d = decls.get(d.name);
    if (d?.type === "CallExpression") d = d.arguments.find(a => a.type === "ObjectExpression");
    if (d?.type !== "ObjectExpression") return null;
    const exec = d.properties.find(p => keyName(p) === "execute")?.value;
    if (!exec?.body) return null;
    const meta = {};
    for (const p of d.properties)
      if (
        p.type === "Property" &&
        ["required", "optional", "options", "methods", "example", "auth"].includes(keyName(p))
      )
        meta[keyName(p)] = literal(p.value);
    return { exec, meta };
  }
  return null;
}

/** Nama parameter yang dibaca kode + pemetaan variabel lokal → nama parameter. */
function inputs(exec) {
  const read = new Set();
  const local = new Map(); // variabel lokal → nama parameter
  const defaults = new Set();
  const bags = new Set(); // identifier yang memuat seluruh query/body
  let open = false; // parameter lain diteruskan apa adanya
  const take = pattern => {
    for (const p of pattern.properties) {
      if (p.type === "RestElement") {
        bags.add(idName(p.argument));
        continue;
      }
      const key = keyName(p);
      if (!key || HIDDEN.has(key)) continue;
      read.add(key);
      const v = p.value.type === "AssignmentPattern" ? p.value.left : p.value;
      if (p.value.type === "AssignmentPattern") defaults.add(key);
      if (idName(v)) local.set(v.name, key);
    }
  };
  if (exec.params[0]?.type === "ObjectPattern") take(exec.params[0]);
  const nodes = [...walk(exec.body)];
  for (const n of nodes) {
    if (n.type !== "VariableDeclarator" || !n.init) continue;
    if (idName(n.init) === "req" && n.id.type === "ObjectPattern") {
      // const { query, body } = req
      for (const p of n.id.properties)
        if (["query", "body"].includes(keyName(p)) && idName(p.value)) bags.add(p.value.name);
      continue;
    }
    if (!isBag(n.init, bags)) continue;
    if (n.id.type === "ObjectPattern") take(n.id);
    else if (idName(n.id)) bags.add(n.id.name);
  }
  for (const n of nodes) {
    if (
      n.type === "MemberExpression" &&
      !n.computed &&
      (isReqBag(n.object) || bags.has(idName(n.object)))
    ) {
      const key = idName(n.property);
      if (key && !HIDDEN.has(key)) read.add(key);
    }
    // { ...params } / api.x(params) → parameter tambahan diteruskan
    if (n.type === "SpreadElement" && bags.has(idName(n.argument))) open = true;
    if (n.type === "CallExpression" && n.arguments.some(a => bags.has(idName(a)) || isReqBag(a)))
      open = true;
  }
  return { read, local, bags, defaults, open };
}

/** Nama parameter yang dirujuk sebuah ekspresi (variabel lokal / params.x / req.query.x). */
function paramOf(n, info) {
  if (idName(n)) return info.local.get(n.name) ?? null;
  if (
    n?.type === "MemberExpression" &&
    !n.computed &&
    (isReqBag(n.object) || info.bags.has(idName(n.object)))
  )
    return idName(n.property);
  return null;
}
const flat = (n, op) =>
  n.type === "LogicalExpression" && n.operator === op
    ? [...flat(n.left, op), ...flat(n.right, op)]
    : [n];
const fails = node => {
  for (const x of walk(node))
    if (
      x.type === "CallExpression" &&
      idName(x.callee?.property) === "status" &&
      x.arguments[0]?.value === 400
    )
      return true;
  return false;
};
/** Syarat `if (!a || !b) return 400` → wajib; `if (!a && !b)` → salah satu wajib. */
function guard(st, info, need, anyOf) {
  if (st.type !== "IfStatement" || !fails(st.consequent)) return;
  const neg = t =>
    t.type === "UnaryExpression" && t.operator === "!" ? paramOf(t.argument, info) : null;
  for (const term of flat(st.test, "||")) {
    const one = neg(term);
    if (one) need.add(one);
    else if (term.type === "LogicalExpression" && term.operator === "&&") {
      const group = flat(term, "&&").map(neg);
      if (group.every(Boolean)) anyOf.push([...new Set(group)]);
    }
  }
}
const statements = list =>
  list.flatMap(s =>
    s.type === "TryStatement"
      ? statements(s.block.body)
      : s.type === "BlockStatement"
        ? statements(s.body)
        : [s]
  );

function requirements(exec, meta, info) {
  const need = new Set();
  const anyOf = [];
  const top = statements(exec.body.body ?? []);
  for (const st of top) guard(st, info, need, anyOf);
  const perAction = {};
  for (const n of walk(exec.body)) {
    if (n.type !== "SwitchStatement" || paramOf(n.discriminant, info) !== "action") continue;
    let labels = [];
    for (const c of n.cases) {
      if (typeof c.test?.value === "string") labels.push(c.test.value);
      if (!c.consequent.length) continue;
      const set = new Set();
      for (const st of statements(c.consequent)) guard(st, info, set, []);
      for (const label of labels) perAction[label] = [...set];
      labels = [];
    }
  }
  // nama pada metadata bisa berupa nama variabel lokal (mis. required "userMessage" padahal dibaca `prompt`)
  for (const name of Array.isArray(meta.required) ? meta.required : []) {
    if (typeof name !== "string") continue;
    const real = info.read.has(name) ? name : info.local.get(name);
    if (real) need.add(real); // nama yang tidak dibaca kode diabaikan di sini (ditangani pemanggil)
  }
  for (const key of info.defaults) need.delete(key);
  return { need: [...need], anyOf, perAction };
}

const SKIP_KEY = /^(status|success|ok|code|error|errors|creator|author|timestamp|statusCode)$/i;
/** Kunci objek pada respons sukses, plus jenis konten bila server mengirim biner. */
function responses(ast, exec) {
  const methods = new Map();
  const funcs = new Map();
  for (const n of walk(ast)) {
    if (n.type === "MethodDefinition" || (n.type === "Property" && n.method))
      methods.set(idName(n.key), n.value);
    if (n.type === "FunctionDeclaration") funcs.set(n.id.name, n);
  }
  const keys = new Set();
  let binary = null;
  const isFn = n => /Function/.test(n.type);
  const returnsOf = fn =>
    [...walk(fn.body, isFn)]
      .filter(n => n.type === "ReturnStatement" && n.argument)
      .map(n => n.argument);
  const lookup = (fn, name) => {
    for (const n of walk(fn.body))
      if (n.type === "VariableDeclarator" && idName(n.id) === name && n.init) return n.init;
    return null;
  };
  const resolve = (node, scope, depth = 0) => {
    if (!node || depth > 5) return;
    if (node.type === "AwaitExpression") return resolve(node.argument, scope, depth);
    if (node.type === "ObjectExpression") {
      for (const p of node.properties) {
        if (p.type === "SpreadElement") resolve(p.argument, scope, depth + 1);
        else if (keyName(p)) keys.add(keyName(p));
      }
      return;
    }
    if (node.type === "Identifier") return resolve(lookup(scope, node.name), scope, depth + 1);
    if (node.type === "ConditionalExpression") {
      resolve(node.consequent, scope, depth + 1);
      resolve(node.alternate, scope, depth + 1);
      return;
    }
    if (node.type === "CallExpression") {
      const fn =
        node.callee.type === "MemberExpression"
          ? methods.get(idName(node.callee.property))
          : funcs.get(idName(node.callee));
      if (fn?.body) for (const r of returnsOf(fn)) resolve(r, fn, depth + 1);
    }
  };
  for (const n of walk(exec.body)) {
    if (n.type === "CallExpression" && n.callee.type === "MemberExpression") {
      const name = idName(n.callee.property);
      const target = n.callee.object;
      const status =
        target.type === "CallExpression" && idName(target.callee.property) === "status"
          ? target.arguments[0]?.value
          : undefined;
      if (
        name === "json" &&
        (idName(target) === "res" || status !== undefined) &&
        (status === undefined || (status >= 200 && status < 300))
      )
        resolve(n.arguments[0], exec);
      if (name === "setHeader" && /^content-type$/i.test(String(n.arguments[0]?.value ?? ""))) {
        const m = /^(image|video|audio)\//.exec(String(n.arguments[1]?.value ?? ""));
        if (m) binary = m[1];
      }
    }
  }
  for (const r of returnsOf(exec)) if (r.type === "ObjectExpression") resolve(r, exec);
  return { resp: [...keys].filter(k => !SKIP_KEY.test(k)).slice(0, 16), binary };
}

const out = {};
let total = 0,
  failed = 0;
for (const file of files(ROOT)) {
  const rel = path
    .relative(ROOT, file)
    .replace(/\\/g, "/")
    .replace(/\.js$/, "")
    .replace(/\/index$/, "");
  const parts = rel.split("/");
  if (parts.length < 2 || SKIP.has(parts[0]) || rel.includes("[")) continue;
  let route, ast;
  try {
    ast = acorn.parse(fs.readFileSync(file, "utf8"), {
      ecmaVersion: "latest",
      sourceType: "module"
    });
    route = findRoute(ast);
  } catch {
    failed++;
    continue;
  }
  if (!route) {
    failed++;
    continue;
  }
  const info = inputs(route.exec);
  const { need, anyOf, perAction } = requirements(route.exec, route.meta, info);
  const { resp, binary } = responses(ast, route.exec);
  // nama metadata yang berbeda dari nama yang dibaca: userMessage → prompt
  const alias = {};
  for (const name of [...(route.meta.required ?? []), ...(route.meta.optional ?? [])])
    if (typeof name === "string" && !info.read.has(name) && info.local.has(name))
      alias[name] = info.local.get(name);
  const versioned = /^(.*)\/v(\d+)$/.exec(rel);
  const id = versioned ? versioned[1] : rel;
  const ver = versioned ? Number(versioned[2]) : 0;
  // parameter yang hanya muncul di contoh/opsi tetap dicatat (mis. url pada handler ber-action)
  const shown = new Set();
  if (typeof route.meta.example === "string")
    for (const [, k] of route.meta.example.matchAll(/[?&]([A-Za-z_][\w]*)=/g)) shown.add(k);
  for (const k of Object.keys(route.meta.options ?? {})) shown.add(k);
  const entry = {
    p: [
      ...new Set([
        ...[...info.read].filter(
          k => !["query", "body"].includes(k) || (route.meta.required ?? []).includes(k)
        ),
        ...shown
      ])
    ],
    ...(info.open ? { o: 1 } : {}),
    ...(need.length ? { r: need } : {}),
    ...(anyOf.length ? { any: anyOf } : {}),
    ...(Object.values(perAction).some(v => v.length) ? { a: perAction } : {}),
    ...(Object.keys(alias).length ? { al: alias } : {}),
    ...(resp.length ? { resp } : {}),
    ...(binary ? { bin: binary } : {})
  };
  (out[id] ??= {})[ver] = entry;
  total++;
}
fs.writeFileSync(outArg, JSON.stringify(out));
console.log(
  `${Object.keys(out).length} endpoint, ${total} versi, ${failed} tidak terbaca → ${outArg}`
);
