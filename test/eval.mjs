// Uji `.eval`: `app`/`db` (state aplikasi nyata) harus langsung terjangkau di dalam kode yang dieval.
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};

const { app } = await import(new URL("../src/core/state.js", import.meta.url));
const plug = (await import(new URL("../plugins/owner/eval.js", import.meta.url))).default;

function mk(query) {
  const sent = [];
  const sock = { sendMessage: async (jid, content) => (sent.push(content), { key: { id: "X" } }) };
  const ctx = {
    chat: "123@s.whatsapp.net",
    id: "123@s.whatsapp.net",
    query,
    args: query.split(" "),
    react: async () => {},
    reply: async text => sent.push({ text })
  };
  return { sock, ctx, sent };
}

console.log("== app/db terjangkau di eval ==");
{
  app.config = app.config || {};
  app.config.__evalProbe = "nilai-asli-123";
  const { sock, ctx, sent } = mk("app.config.__evalProbe");
  await plug.execute(sock, ctx, {});
  ok(
    sent.some(s => String(s.text || "").includes("nilai-asli-123")),
    "`app` di dalam eval menunjuk ke state aplikasi yang sama (bukan undefined/kosong)"
  );
}
{
  app.db.__evalProbe2 = "lewat-db-456";
  const { sock, ctx, sent } = mk("db.__evalProbe2 === app.db.__evalProbe2");
  await plug.execute(sock, ctx, {});
  ok(
    sent.some(s => String(s.text || "").includes("true")),
    "`db` adalah alias identik ke `app.db` (referensi sama, bukan salinan)"
  );
}
{
  // Mutasi dari dalam eval harus benar-benar mengubah state aplikasi (bukan kopi lokal).
  const { sock, ctx } = mk('app.db.__evalProbe3 = "diubah-dari-eval"; "ok"');
  await plug.execute(sock, ctx, {});
  ok(
    app.db.__evalProbe3 === "diubah-dari-eval",
    "perubahan lewat eval benar-benar menulis ke app.db asli"
  );
}

delete app.config.__evalProbe;
delete app.db.__evalProbe2;
delete app.db.__evalProbe3;

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
