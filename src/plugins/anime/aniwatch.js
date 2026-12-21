// @generated wudysoft-api — /api/anime/aniwatch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/aniwatch","name":"aniwatch","versions":[1,2],"v":{"1":{"params":["action","query","page","genre","date","id","epId","srcId"],"required":[]},"2":{"params":["action","query","url"],"required":["action"],"actions":["search","detail","download"]}},"params":["action","query","url"],"required":["action"],"actions":["search","detail","download"],"primary":"query","image":null,"title":"Aniwatch"};

export default {
  name: "aniwatch",
  aliases: [],
  description: "Aniwatch (API anime) · 2 versi",
  example: "aniwatch <query> --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
