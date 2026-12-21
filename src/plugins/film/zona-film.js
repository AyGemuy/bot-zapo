// @generated wudysoft-api — /api/film/zona-film (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/zona-film","name":"zona-film","params":["action","url","query"],"required":["action"],"actions":["detail","search"],"options":{"action":["detail","search"]},"primary":"query","image":null,"title":"Zona Film"};

export default {
  name: "zona-film",
  aliases: ["zonafilm"],
  description: "Zona Film (API film)",
  example: "zona-film <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
