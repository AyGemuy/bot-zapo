// @generated wudysoft-api — /api/anime/web-novel
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/web-novel","name":"web-novel","params":["action","query","bid","cid"],"required":["action"],"actions":["hot","rank","search","detail","chapter"],"options":{"action":["hot","rank","search","detail","chapter"]},"primary":"query","image":null,"title":"Web Novel","kind":"data","resp":["status","action","result"]};

export default {
  name: "web-novel",
  aliases: ["webnovel"],
  description: "Web Novel (API anime)",
  example: "web-novel <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
