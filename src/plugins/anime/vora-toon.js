// @generated wudysoft-api — /api/anime/vora-toon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/vora-toon","name":"vora-toon","params":["action","title","query","q","slug","id","genre","index","chapter","seriesId","series_id","chapterId","chapter_id"],"required":["action"],"actions":["series","search","detail","seriesById","banners","presets","animeAdaptations","bestManga","bestManhua","bestManhwa","mostBookmarked","mostRead","recommendations","trending","popular","popularGenre","genres","genre","chapters","chapter"],"options":{"action":["series","search","detail","seriesById","banners","presets","animeAdaptations","bestManga","bestManhua","bestManhwa","mostBookmarked","mostRead","recommendations","trending","popular","popularGenre","genres","genre","chapters","chapter"]},"primary":"query","image":null,"title":"Vora Toon","resp":["action"]};

export default {
  name: "vora-toon",
  aliases: ["voratoon"],
  description: "Vora Toon (API anime)",
  example: "vora-toon <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
