// @generated wudysoft-api — /api/nsfw/javsub-id (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/javsub-id","name":"javsub-id","params":["action","slug","keyword","url"],"required":["action"],"actions":["home","category_list","category_detail","search","detail","actor_list","actor_detail","tag_list","tag_detail","studio_list","studio_detail"],"options":{"action":["home","category_list","category_detail","search","detail","actor_list","actor_detail","tag_list","tag_detail","studio_list","studio_detail"]},"primary":"url","image":null,"title":"Javsub Id","resp":["status","action"]};

export default {
  name: "javsub-id",
  aliases: ["javsubid"],
  description: "Javsub Id (API nsfw)",
  example: "javsub-id <url>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
