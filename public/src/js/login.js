const go = async () => {
  let dest = "/";
  const nx = new URLSearchParams(location.search).get("next");
  const safeNext = nx && /^\/[\w\-./?=&%]*$/.test(nx) && !nx.startsWith("//") ? nx : null;
  try {
    const ss = await api("/api/session");
    if (!ss.registered && ss.connection.status !== "open") dest = "/start";
    else if (safeNext) dest = safeNext;
  } catch {
    if (safeNext) dest = safeNext;
  }
  const card = $("#authcard");
  if (window.gsap && card && !/jsdom/i.test(navigator.userAgent) && !LITE)
    gsap.to(card, {
      scale: 0.96,
      opacity: 0,
      y: -20,
      duration: 0.4,
      ease: "power2.in",
      onComplete: () => {
        location.href = dest;
      }
    });
  else location.href = dest;
};
// Auto-login: bila sesi/nomor bot sudah dikenal dan klien diizinkan server (lokal/jaringan privat atau web.autoLogin=true)
(async () => {
  try {
    const info = await api("/api/login-info");
    if (info.hint) $("#hint").textContent = `Nomor bot terdaftar: ${info.hint}`;
    else
      $("#hint").textContent =
        "Nomor bot belum diatur — isi pairing.number di core/config.js (atau masukkan token lama).";
    if (info.auto && !new URLSearchParams(location.search).has("manual")) {
      const btn = $("#go");
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>Masuk otomatis…';
      await api("/api/auto-login", { method: "POST" });
      btn.innerHTML = ico("check") + "Berhasil";
      return go();
    }
  } catch {}
})();
$("#f").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = $("#go");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>Memeriksa…';
  try {
    await api("/api/login", { method: "POST", body: { number: $("#t").value } });
    btn.innerHTML = ico("check") + "Berhasil";
    go();
  } catch (err) {
    toast(err.message, "err");
    btn.disabled = false;
    btn.innerHTML = ico("zap") + "Masuk";
    const c = $("#authcard");
    c.classList.remove("shake");
    void c.offsetWidth;
    c.classList.add("shake");
    $("#t").select();
  }
});
