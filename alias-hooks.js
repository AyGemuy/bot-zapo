// Hook resolusi ESM: alias `@/` → folder src/  (mis. "@/core/state.js" = src/core/state.js).
// Didaftarkan oleh alias.js; paket npm ber-scope seperti "@zapo-js/voip" tidak terpengaruh (hanya awalan "@/").
const SRC = new URL("./src/", import.meta.url);

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/"))
    return nextResolve(new URL(specifier.slice(2), SRC).href, context);
  return nextResolve(specifier, context);
}
