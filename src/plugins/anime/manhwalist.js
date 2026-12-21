// @generated wudysoft-api — /api/anime/manhwa-list (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/manhwa-list","name":"manhwalist","params":["action"],"required":["action"],"actions":["home","search","detail","chapter","download"],"primary":null,"image":null,"title":"Manhwa List","resp":["action"]};

export default {
  name: "manhwalist",
  aliases: ["manhwa-list"],
  description: "Manhwa List (API anime)",
  example: "manhwalist",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
