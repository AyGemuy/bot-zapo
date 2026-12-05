// Uji sPR (Private Relay): mode include (kirim privat hanya ke target) & exclude (kirim ke semua anggota lain).
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const root = new URL("../", import.meta.url);
const { sPR } = await import(new URL("src/core/spr.js", root));

const G = "1203@g.us";
const T1 = "6285550001111@s.whatsapp.net",
  T2 = "6285550002222@s.whatsapp.net";
const OTHER = "6285550003333@s.whatsapp.net",
  BOT = "6280@s.whatsapp.net";

function mkSock({ failTarget } = {}) {
  const calls = { relay: [], sendMessage: [] };
  return {
    calls,
    user: { id: BOT },
    client: {},
    groupMetadata: async () => ({
      participants: [{ id: BOT }, { id: T1 }, { id: T2 }, { id: OTHER }]
    }),
    relayMessage: async (jid, content) => {
      if (jid === failTarget) throw new Error("boom");
      calls.relay.push({ jid, content });
      return "MSG" + calls.relay.length;
    },
    sendMessage: async (jid, content) => {
      calls.sendMessage.push({ jid, content });
      return { id: "N" };
    }
  };
}

console.log("== mode include ==");
{
  const sock = mkSock();
  const res = await sPR(sock, G, { extendedTextMessage: { text: "rahasia" } }, { target: [T1] });
  ok(
    res.mode === "include" && res.targets.length === 1 && res.targets[0] === T1,
    "hanya mengirim ke target yg diminta"
  );
  ok(
    sock.calls.relay.length === 1 && sock.calls.relay[0].jid === T1,
    "relayMessage dipanggil 1x ke target"
  );
  ok(
    sock.calls.sendMessage.length === 1 && sock.calls.sendMessage[0].jid === G,
    "notice tanpa isi dikirim ke grup"
  );
  ok(
    !JSON.stringify(sock.calls.sendMessage[0].content).includes("rahasia"),
    "notice ke grup tidak mengandung isi pesan rahasia"
  );
}

console.log("== mode exclude ==");
{
  const sock = mkSock();
  const res = await sPR(
    sock,
    G,
    { text: "buat semua kecuali dia" },
    { target: [T1], mode: "exclude" }
  );
  ok(res.mode === "exclude", "mode exclude tercatat");
  ok(
    res.targets.includes(T2) &&
      res.targets.includes(OTHER) &&
      !res.targets.includes(T1) &&
      !res.targets.includes(BOT),
    "target = semua anggota grup kecuali yg disembunyikan & bot sendiri"
  );
  ok(
    sock.calls.relay.length === res.targets.length,
    "relayMessage dipanggil sebanyak jumlah target"
  );
}

console.log("== validasi & kegagalan ==");
{
  const sock = mkSock();
  let threw = false;
  try {
    await sPR(sock, G, { text: "x" }, { target: [] });
  } catch {
    threw = true;
  }
  ok(threw, "tanpa target → error jelas");

  let threw2 = false;
  try {
    await sPR(sock, "bukan-grup@s.whatsapp.net", { text: "x" }, { target: [T1], mode: "exclude" });
  } catch {
    threw2 = true;
  }
  ok(threw2, "mode exclude di luar grup → ditolak");

  const sock2 = mkSock({ failTarget: T1 });
  const res = await sPR(sock2, G, { text: "x" }, { target: [T1, T2] });
  ok(
    res.sent.find(s => s.jid === T1)?.error && res.sent.find(s => s.jid === T2)?.id,
    "satu target gagal tidak menghentikan target lain (hasil per-target)"
  );
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
