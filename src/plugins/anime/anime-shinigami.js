// @generated wudysoft-api — /api/anime/shinigami (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/shinigami","name":"anime-shinigami","params":["action"],"required":["action"],"actions":["top","list","search","detail","chapters","read","announcements","ann_detail","notices","reactions"],"options":{"action":["top","list","search","detail","chapters","read","announcements","ann_detail","notices","reactions"]},"primary":null,"image":null,"title":"Shinigami","resp":["action"]};

export default {
  name: "anime-shinigami",
  aliases: ["animeshinigami"],
  description: "Shinigami (API anime)",
  example: "anime-shinigami",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
