$("#eye").onclick = () => { const t = $("#t"); const show = t.type === "password"; t.type = show ? "text" : "password"; $("#eye").innerHTML = ico(show ? "eye" : "eye"); $("#eye").setAttribute("aria-label", show ? "Sembunyikan token" : "Tampilkan token"); $("#eye").style.color = show ? "var(--a2)" : ""; };
$("#f").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = $("#go"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Memeriksa…';
  try {
    await api("/api/login", { method: "POST", body: { token: $("#t").value } });
    btn.innerHTML = ico("check") + "Berhasil";
    let dest = "/"; try { const ss = await api("/api/session"); if (!ss.registered && ss.connection.status !== "open") dest = "/start"; } catch {}
    if (window.gsap && !/jsdom/i.test(navigator.userAgent)) gsap.to("#authcard", { scale: 0.96, opacity: 0, y: -20, duration: 0.4, ease: "power2.in", onComplete: () => { location.href = dest; } }); else location.href = dest;
  } catch (err) {
    toast(err.message, "err"); btn.disabled = false; btn.innerHTML = ico("zap") + "Masuk";
    const c = $("#authcard"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); $("#t").select();
  }
});
