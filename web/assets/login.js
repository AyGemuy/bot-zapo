$("#f").addEventListener("submit", async e => {
  e.preventDefault();
  await run(async () => { await api("/api/login", { method: "POST", body: { token: $("#t").value } }); location.href = "/"; });
});
