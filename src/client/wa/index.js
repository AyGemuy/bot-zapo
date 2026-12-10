// Pintu masuk lapisan zapo-native: API socket ringkas di atas WaClient (zapo-js).
export * from "@/client/wa/utils.js";
export * from "@/client/wa/utils.js";
export { proto } from "@/client/wa/utils.js";
export {
  prepareWAMessageMedia,
  generateWAMessageFromContent,
  generateWAMessage,
  generateForwardMessageContent,
  downloadContentFromMessage,
  downloadMediaMessage,
  setActiveClient,
  getActiveClient,
  resolveMediaSource
} from "@/client/wa/messages.js";
export { makeWASocket, createZapoStore, WaSocket, mapGroupMetadata } from "@/client/wa/socket.js";
export { toWebMessage } from "@/client/wa/events.js";
export {
  sendMessage,
  relayMessage,
  buildRaw,
  setQuoteResolver,
  setTextStyler
} from "@/client/wa/send.js";
