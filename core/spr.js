// sPR (Private Relay) bergantung pada internal Signal Baileys (createParticipantNodes, assertSessions,
// sender-key manual). zapo-js tidak mengekspos lapisan tersebut, jadi fitur ini tidak tersedia.
export function encodeVarint(value) {
  const out = [];
  let v = Number(value);
  while (v > 127) { out.push((v & 127) | 128); v = Math.floor(v / 128); }
  out.push(v);
  return Buffer.from(out);
}
export async function sPR() {
  throw new Error("Private Relay (sPR) tidak didukung oleh zapo-js (membutuhkan internal Signal Baileys).");
}
export default sPR;
