St.nav("");
St.$("#sf").addEventListener("submit", e => {
  e.preventDefault();
  const q = St.$("#sq").value.trim();
  location.href = q ? `/docs?q=${encodeURIComponent(q)}` : "/docs";
});
