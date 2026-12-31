// View Once: server WhatsApp menahan media sekali-lihat dari perangkat tertaut yang login sebagai "web"
// (lihat github.com/vinikjkkj/zapo/issues/404). Bila browser = "Android", HANYA payload LOGIN yang diganti:
// platform ANDROID tanpa webInfo. Pairing tetap web (pairing sebagai Android ditolak server).
// zapo-js tidak diubah: hasil buildCommsConfig milik instance ini saja yang dilengkapi. Matikan = login web biasa.
import { createRequire } from "node:module";
import path from "node:path";

import { proto } from "zapo-js";

const require = createRequire(import.meta.url);
const { buildLoginPayload } = require(
  path.join(path.dirname(require.resolve("zapo-js")), "transport", "noise", "WaClientPayload.js")
);

export function androidPayload(config) {
  const payload = proto.ClientPayload.decode(buildLoginPayload(config));
  Object.assign(payload.userAgent, {
    platform: proto.ClientPayload.UserAgent.Platform.ANDROID,
    device: "Android",
    osVersion: "13",
    osBuildNumber: "13"
  });
  payload.webInfo = null;
  return proto.ClientPayload.encode(payload).finish();
}

export function useAndroidLogin(client) {
  const auth = client.auth;
  const original = auth.buildCommsConfig.bind(auth);
  auth.buildCommsConfig = async (...args) => {
    const comms = await original(...args);
    const noise = comms?.noise;
    // hanya sesi yang sudah tertaut; mobileTransport punya payload sendiri
    if (noise?.isRegistered && noise.loginPayloadConfig) noise.loginPayload = androidPayload(noise.loginPayloadConfig);
    return comms;
  };
}
