// @generated wudysoft-api — /api/anime/vora-toon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/vora-toon","name":"voratoon","params":["action","title","query","q","slug","id","genre","index","chapter","seriesId","series_id","chapterId","chapter_id"],"required":["action"],"actions":["series","search","detail","seriesById","banners","presets","animeAdaptations","bestManga","bestManhua","bestManhwa","mostBookmarked","mostRead","recommendations","trending","popular","popularGenre","genres","genre","chapters","chapter","chapterById","comments","announcements"],"primary":"query","image":null,"title":"Vora Toon","resp":["action"]};

export default {
  name: "voratoon",
  aliases: ["vora-toon"],
  description: "Vora Toon (API anime)",
  example: "voratoon <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
