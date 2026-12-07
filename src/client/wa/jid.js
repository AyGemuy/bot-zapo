// Helper JID zapo-native (murni, tanpa dependensi).
const S_WHATSAPP_NET = "@s.whatsapp.net";
const STORIES_JID = "status@broadcast";
const OFFICIAL_BIZ_JID = "16505361212@c.us";
const SERVER_JID = "server@c.us";
const PSA_WID = "0@c.us";
const META_AI_JID = "13135550002@c.us";

function jidEncode(user, server, device, agent) {
  return `${user || ""}${agent ? `_${agent}` : ""}${device ? `:${device}` : ""}@${server || "s.whatsapp.net"}`;
}

function jidDecode(jid) {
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
function areJidsSameUser(a, b) {
  return jidDecode(a)?.user === jidDecode(b)?.user;
}
function jidNormalizedUser(jid) {
  const r = jidDecode(jid);
  if (!r) return "";
  return jidEncode(r.user, r.server === "c.us" ? "s.whatsapp.net" : r.server);
}
function srv(jid) {
  return jidDecode(jid)?.server;
}
function isJidGroup(jid) {
  return typeof jid === "string" && jid.endsWith("@g.us");
}
function isJidBroadcast(jid) {
  return typeof jid === "string" && jid.endsWith("@broadcast");
}
function isJidStatusBroadcast(jid) {
  return jid === STORIES_JID;
}
function isJidNewsletter(jid) {
  return typeof jid === "string" && jid.endsWith("@newsletter");
}
function isJidBot(jid) {
  return typeof jid === "string" && jid.endsWith("@bot");
}
function isLidUser(jid) {
  return typeof jid === "string" && jid.endsWith("@lid");
}
function isPnUser(jid) {
  const s = srv(jid);
  return s === "s.whatsapp.net" || s === "c.us";
}
const isJidUser = isPnUser;
function isHostedPnUser(jid) {
  return typeof jid === "string" && jid.endsWith("@hosted");
}
function isHostedLidUser(jid) {
  return typeof jid === "string" && jid.endsWith("@hosted.lid");
}
function transferDevice(from, to) {
  const d = jidDecode(from)?.device;
  const t = jidDecode(to);
  return jidEncode(t?.user, t?.server, d);
}

export {
  S_WHATSAPP_NET,
  STORIES_JID,
  OFFICIAL_BIZ_JID,
  SERVER_JID,
  PSA_WID,
  META_AI_JID,
  jidEncode,
  jidDecode,
  areJidsSameUser,
  jidNormalizedUser,
  isJidGroup,
  isJidBroadcast,
  isJidStatusBroadcast,
  isJidNewsletter,
  isJidBot,
  isLidUser,
  isPnUser,
  isJidUser,
  isHostedPnUser,
  isHostedLidUser,
  transferDevice
};
