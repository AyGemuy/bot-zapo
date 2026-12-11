// Pintu masuk lapisan zapo-native: API socket ringkas di atas WaClient (zapo-js).
export * from "@/client/wa/utils.js";
export * from "@/client/wa/utils.js";
export { proto } from "@/client/wa/utils.js";
export {
  prepMedia,
  buildMsg,
  mkMsg,
  fwdContent,
  dlContent,
  downloadMediaMessage,
  setActiveClient,
  getActiveClient,
  mediaSrc
} from "@/client/wa/messages.js";
export { makeWASocket, createZapoStore, WaSocket, mapGroup } from "@/client/wa/socket.js";
export { toWebMessage } from "@/client/wa/events.js";
export { sendMessage, relayMessage, buildRaw, setQuoter, setTextStyler } from "@/client/wa/send.js";
