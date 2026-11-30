// Muat modul berat hanya saat pertama dipakai (RSS lebih kecil saat boot): proxy ke require() yang ditunda.
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
export function lazyRequire(name, pick) {
  let mod;
  const load = () => (mod ??= pick ? req(name)[pick] : req(name));
  return new Proxy(function () {}, {
    get: (_, k) => (k === "__esModule" ? false : Reflect.get(Object(load()), k)),
    apply: (_, t, a) => Reflect.apply(load(), t, a),
    construct: (_, a) => Reflect.construct(load(), a),
    has: (_, k) => k in Object(load())
  });
}
