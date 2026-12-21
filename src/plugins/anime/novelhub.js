// @generated wudysoft-api — /api/anime/novel-hub (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/novel-hub","name":"novelhub","params":["action","novel_id","chapter_id","page_name","keyword"],"required":["action"],"actions":["download","chap_list","chap_detail","novel_detail","group_list","trending","push_list","for_you","search","search_suggest","home_tab","reel"],"primary":null,"image":null,"title":"Novel Hub","resp":["action"]};

export default {
  name: "novelhub",
  aliases: ["novel-hub"],
  description: "Novel Hub (API anime)",
  example: "novelhub",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
