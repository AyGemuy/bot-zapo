// @generated wudysoft-api — /api/anime/doronime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/doronime","name":"doronime","versions":[1,2],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["home","anime_list","search","detail","batch","movie","ost","genre","season","schedule"],"resp":["action"]},"2":{"params":["action"],"required":["action"],"actions":["home","search","detail","download"],"resp":["action"]}},"params":["action"],"required":["action"],"actions":["home","search","detail","download"],"primary":null,"image":null,"title":"Doronime","resp":["action"]};

export default {
  name: "doronime",
  aliases: [],
  description: "Doronime (API anime) · 2 versi",
  example: "doronime --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
