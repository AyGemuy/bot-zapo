// @generated wudysoft-api — /api/nsfw/kangen-jav (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/kangen-jav","name":"kangen-jav","params":["action","keyword","url"],"required":["action"],"actions":["home","popular","search","detail","actor_list","actor_detail","genre_list","year_list","list_jav"],"options":{"action":["home","popular","search","detail","actor_list","actor_detail","genre_list","year_list","list_jav"]},"primary":"url","image":null,"title":"Kangen Jav","resp":["status","action"]};

export default {
  name: "kangen-jav",
  aliases: ["kangenjav"],
  description: "Kangen Jav (API nsfw)",
  example: "kangen-jav <url>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
