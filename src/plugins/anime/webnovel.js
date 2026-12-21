// @generated wudysoft-api — /api/anime/web-novel
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/web-novel","name":"webnovel","params":["action","query","bid","cid"],"required":["action"],"actions":["hot","rank","search","detail","chapter"],"primary":"query","image":null,"title":"Web Novel","kind":"data","resp":["status","action","result"]};

export default {
  name: "webnovel",
  aliases: ["web-novel"],
  description: "Web Novel (API anime)",
  example: "webnovel <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
