// @generated wudysoft-api — /api/anime/soul-scans (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/soul-scans","name":"soul-scans","params":["action","query","url"],"required":["action"],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Soul Scans"};

export default {
  name: "soul-scans",
  aliases: ["soulscans"],
  description: "Soul Scans (API anime)",
  example: "soul-scans <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
