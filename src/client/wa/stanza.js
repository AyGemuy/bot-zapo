// Node tambahan pada stanza <message> (mis. <bot biz_bot="1"/> untuk pesan rich). zapo tidak punya opsi
// `additionalNodes` pada send, jadi WaMessageClient.publishNode (kelas asli zapo, diekspor lewat "zapo-js/message")
// dibungkus sekali: node yang diminta lewat withStanzaNodes() ditambahkan ke <message> yang sedang dipublish.
import { AsyncLocalStorage } from "node:async_hooks";
import { WaMessageClient } from "zapo-js/message";

const als = new AsyncLocalStorage();
let installed = false;

// buang atribut stanza: "edit" di <message>, "decrypt-fail" di semua <enc> (mengikuti relay acuan yang tidak menandai edit bersarang)
function dropAttrs(node, names) {
  const walk = n => {
    if (!n || typeof n !== "object") return n;
    let attrs = n.attrs;
    if (attrs && names.some(k => k in attrs)) {
      attrs = { ...attrs };
      for (const k of names) delete attrs[k];
    }
    const content = Array.isArray(n.content) ? n.content.map(walk) : n.content;
    return { ...n, attrs, content };
  };
  return walk(node);
}

function installStanzaHook() {
  if (installed || typeof WaMessageClient?.prototype?.publishNode !== "function") return installed;
  const orig = WaMessageClient.prototype.publishNode;
  WaMessageClient.prototype.publishNode = function (node, options) {
    const store = als.getStore();
    const extra = store?.nodes;
    if (store?.drop?.length && node?.tag === "message") node = dropAttrs(node, store.drop);
    if (store?.patch && node?.tag === "message") node = store.patch(node);
    if (extra?.length && node?.tag === "message") {
      const content = Array.isArray(node.content) ? node.content : [];
      const add = extra.filter(n => n?.tag && !content.some(c => c?.tag === n.tag));
      if (add.length) node = { ...node, content: [...content, ...add] };
    }
    return orig.call(this, node, options);
  };
  installed = true;
  return true;
}

/** Jalankan fn; semua <message> yang dipublish di dalamnya (termasuk retry) membawa `nodes` ekstra. */
function withStanzaNodes(nodes, fn, drop, patch) {
  const list = (Array.isArray(nodes) ? nodes : []).filter(n => n?.tag);
  if (!list.length && !drop?.length && !patch) return fn();
  installStanzaHook();
  return als.run({ nodes: list, drop, patch }, fn);
}

export { installStanzaHook, withStanzaNodes };
