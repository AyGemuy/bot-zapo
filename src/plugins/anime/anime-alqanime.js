// @generated wudysoft-api — /api/anime/alqanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/alqanime","name":"anime-alqanime","params":["action","page","query","q","title","s","url","link","slug","genre","season","studio","type","status","order","range","period"],"required":["action"],"actions":["home","latest","search","detail","filter","completed","movies","popular"],"options":{"action":["home","latest","search","detail","filter","completed","movies","popular"]},"primary":"query","image":null,"title":"Alqanime","resp":["action"]};

export default {
  name: "anime-alqanime",
  aliases: ["animealqanime"],
  description: "Alqanime (API anime)",
  example: "anime-alqanime <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
