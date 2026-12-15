// Helper JID zapo-native (murni, tanpa dependensi).
export const S_WHATSAPP_NET = "@s.whatsapp.net";
export const STORIES_JID = "status@broadcast";
export const OFFICIAL_BIZ_JID = "16505361212@c.us";
export const SERVER_JID = "server@c.us";
export const PSA_WID = "0@c.us";
export const META_AI_JID = "13135550002@c.us";

export const jidEncode = (user, server, device, agent) =>
  `${user || ""}${agent ? `_${agent}` : ""}${device ? `:${device}` : ""}@${server || "s.whatsapp.net"}`;

export const jidDecode = jid => {
  if (typeof jid !== "string") return undefined;
  const sep = jid.indexOf("@");
  if (sep < 0) return undefined;
  const server = jid.slice(sep + 1);
  const [userAgent, device] = jid.slice(0, sep).split(":");
  const user = userAgent.split("_")[0];
  const domainType =
    server === "lid" ? 1 : server === "hosted" ? 128 : server === "hosted.lid" ? 129 : 0;
  return { server, user, domainType, device: device ? +device : undefined };
};
export const areJidsSameUser = (a, b) => jidDecode(a)?.user === jidDecode(b)?.user;
export const jidNormalizedUser = jid => {
  const r = jidDecode(jid);
  if (!r) return "";
  return jidEncode(r.user, r.server === "c.us" ? "s.whatsapp.net" : r.server);
};
const srv = jid => jidDecode(jid)?.server;
export const isJidGroup = jid => typeof jid === "string" && jid.endsWith("@g.us");
export const isJidBroadcast = jid => typeof jid === "string" && jid.endsWith("@broadcast");
export const isJidStatusBroadcast = jid => jid === STORIES_JID;
export const isJidNewsletter = jid => typeof jid === "string" && jid.endsWith("@newsletter");
export const isJidBot = jid => typeof jid === "string" && jid.endsWith("@bot");
export const isLidUser = jid => typeof jid === "string" && jid.endsWith("@lid");
export const isPnUser = jid => {
  const s = srv(jid);
  return s === "s.whatsapp.net" || s === "c.us";
};
export const isJidUser = isPnUser;
export const isHostedPnUser = jid => typeof jid === "string" && jid.endsWith("@hosted");
export const isHostedLidUser = jid => typeof jid === "string" && jid.endsWith("@hosted.lid");
export const transferDevice = (from, to) => {
  const d = jidDecode(from)?.device;
  const t = jidDecode(to);
  return jidEncode(t?.user, t?.server, d);
};
