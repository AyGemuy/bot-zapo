// Kulit tampilan kartu Game/RPG (hasil API wudysoft, mis. tebak-lagu, slot, trivia, rank, level).
// Tema warna, bingkai, dan gaya huruf diatur di .kartugame / dashboard › Tampilan › Kartu Game/RPG,
// lalu disuntikkan ke SEMUA kartu HTML game/RPG dari satu titik ini (src/render/index.js → renderHtml).
import { currentStyle } from "@/ui/style.js";
import { getGameCard, applyGameCard, cleanGameCard } from "@/ui/game-card.js";

const GAME_CATS = ["rpg", "game", "games"];

/** true bila kartu ini termasuk lingkup yang diatur (.kartugame lingkup). */
function inScope(cfg = getGameCard()) {
  if (cfg.scope === "all") return true;
  return GAME_CATS.includes(String(currentStyle().category || "").toLowerCase());
}

/** Sisipkan tema+bingkai+gaya kartu; HTML yang sudah berkulit dibiarkan. */
function skinHtml(html = "", card = null) {
  const cfg = card ? cleanGameCard(card) : getGameCard();
  // kartu eksplisit (uji/pratinjau) selalu dikuliti; selain itu ikut lingkup setelan
  if (!card && !inScope(cfg)) return html;
  const h = String(html);
  if (h.includes("data-gc-skin")) return h;
  return applyGameCard(h, cfg);
}

export { skinHtml, inScope, GAME_CATS };
