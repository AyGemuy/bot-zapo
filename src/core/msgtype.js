// Label tipe pesan otomatis dari nama proto (tanpa daftar manual):
//   conversation / extendedTextMessage → "Text Message", imageMessage → "Image Message",
//   videoMessage → "Video Message", pollCreationMessageV3 → "Poll Creation Message", ptvMessage → "PTV Message"
const DROP = /^(extended|v\d+|extension|with|caption)$/i;
const ALIAS = { conversation: "text" };

function words(type) {
  const t = ALIAS[type] || type;
  return String(t)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_-]+/)
    .filter(w => w && !DROP.test(w));
}

function msgTypeLabel(type, { upper = false } = {}) {
  const raw = String(type || "").trim();
  if (!raw || raw === "unknown") return upper ? "MESSAGE" : "Message";
  const ws = words(raw).map(w =>
    w.length <= 3 && !/[aeiou]/i.test(w)
      ? w.toUpperCase()
      : w[0].toUpperCase() + w.slice(1).toLowerCase()
  );
  if (!/^message$/i.test(ws[ws.length - 1] || "")) ws.push("Message");
  const out = ws.join(" ");
  return upper ? out.toUpperCase() : out;
}

export { msgTypeLabel };
