// `proto` zapo-js hasil codegen berbeda dari protobufjs: tidak punya
// fromObject/create/toObject. Bot memakainya di banyak tempat, jadi ditambal di sini.
import { proto as zproto } from "zapo-js";

const cache = new WeakMap();
const isType = v =>
  v && (typeof v === "function" || typeof v === "object") && typeof v.encode === "function";
const clone = o => (o && typeof o === "object" ? o : o);

function wrap(v) {
  if (!v || (typeof v !== "object" && typeof v !== "function")) return v;
  if (cache.has(v)) return cache.get(v);
  const extras = isType(v)
    ? {
        fromObject: o => o,
        create: (o = {}) => ({ ...o }),
        toObject: o => o,
        fromJSON: o => o,
        toJSON: o => o,
        verify: () => null
      }
    : null;
  const p = new Proxy(v, {
    get(t, k, r) {
      if (extras && k in extras && !(k in t)) return extras[k];
      const val = Reflect.get(t, k, r);
      return typeof k === "string" &&
        val &&
        (typeof val === "object" || typeof val === "function") &&
        !Array.isArray(val) &&
        /^[A-Z]/.test(k)
        ? wrap(val)
        : val;
    }
  });
  cache.set(v, p);
  return p;
}
export const proto = wrap(zproto);
export { clone };
