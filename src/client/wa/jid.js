// Helper JID zapo-native (murni, tanpa dependensi).
export const S_WHATSAPP_NET = "@s.whatsapp.net";
export const STORIES_JID = "status@broadcast";
export const OFFICIAL_BIZ_JID = "16505361212@c.us";
export const SERVER_JID = "server@c.us";
export const PSA_WID = "0@c.us";
export const META_AI_JID = "13135550002@c.us";

export function jidEncode(user, server, device, agent) {
  return `${user || ""}${agent ? `_${agent}` : ""}${device ? `:${device}` : ""}@${server || "s.whatsapp.net"}`;
}

export function jidDecode(jid) {
  if (typeof jid !== "string") return undefined;
  const sep = jid.indexOf("@");
  if (sep < 0) return undefined;
  const server = jid.slice(sep + 1);
  const [userAgent, device] = jid.slice(0, sep).split(":");
  const user = userAgent.split("_")[0];
  const domainType =
    server === "lid" ? 1 : server === "hosted" ? 128 : server === "hosted.lid" ? 129 : 0;
  return { server, user, domainType, device: device ? +device : undefined };
}
export function areJidsSameUser(a, b) {
  return jidDecode(a)?.user === jidDecode(b)?.user;
}
export function jidNormalizedUser(jid) {
  const r = jidDecode(jid);
  if (!r) return "";
  return jidEncode(r.user, r.server === "c.us" ? "s.whatsapp.net" : r.server);
}
function srv(jid) {
  return jidDecode(jid)?.server;
}
export function isJidGroup(jid) {
  return typeof jid === "string" && jid.endsWith("@g.us");
}
export function isJidBroadcast(jid) {
  return typeof jid === "string" && jid.endsWith("@broadcast");
}
export function isJidStatusBroadcast(jid) {
  return jid === STORIES_JID;
}
export function isJidNewsletter(jid) {
  return typeof jid === "string" && jid.endsWith("@newsletter");
}
export function isJidBot(jid) {
  return typeof jid === "string" && jid.endsWith("@bot");
}
export function isLidUser(jid) {
  return typeof jid === "string" && jid.endsWith("@lid");
}
export function isPnUser(jid) {
  const s = srv(jid);
  return s === "s.whatsapp.net" || s === "c.us";
}
export const isJidUser = isPnUser;
export function isHostedPnUser(jid) {
  return typeof jid === "string" && jid.endsWith("@hosted");
}
export function isHostedLidUser(jid) {
  return typeof jid === "string" && jid.endsWith("@hosted.lid");
}
export function transferDevice(from, to) {
  const d = jidDecode(from)?.device;
  const t = jidDecode(to);
  return jidEncode(t?.user, t?.server, d);
}
