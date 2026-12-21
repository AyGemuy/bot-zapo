// @generated wudysoft-api — /api/anime/hari-manga
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/hari-manga","name":"hari-manga","params":["action","query","url"],"required":[],"actions":["latest","search","detail","chapters"],"options":{"action":["latest","search","detail","chapters"]},"primary":"query","image":null,"title":"Hari Manga","kind":"data","resp":["success","data"]};

export default {
  name: "hari-manga",
  aliases: ["harimanga"],
  description: "Hari Manga (API anime)",
  example: "hari-manga <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
