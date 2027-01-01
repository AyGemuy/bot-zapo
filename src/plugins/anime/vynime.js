// @generated wudysoft-api — /api/anime/vynime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/vynime","name":"vynime","params":["action","q"],"required":["action"],"actions":["home","search","catalog","genres","latest","popular","detail","episodes"],"options":{"action":["home","search","catalog","genres","latest","popular","detail","episodes"]},"primary":"q","image":null,"title":"Vynime","resp":["action"]};

export default {
  name: "vynime",
  aliases: [],
  description: "Vynime (API anime)",
  example: "vynime <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
