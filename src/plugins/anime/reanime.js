// @generated wudysoft-api — /api/anime/reanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/reanime","name":"reanime","params":["action","q"],"required":["action"],"actions":["search","detail","servers"],"options":{"action":["search","detail","servers"]},"primary":"q","image":null,"title":"Reanime","resp":["action"]};

export default {
  name: "reanime",
  aliases: [],
  description: "Reanime (API anime)",
  example: "reanime <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
