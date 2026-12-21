// @generated wudysoft-api — /api/film/zona-film (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/zona-film","name":"zonafilm","params":["action","url","query"],"required":["action"],"actions":["detail","search"],"primary":"query","image":null,"title":"Zona Film"};

export default {
  name: "zonafilm",
  aliases: ["zona-film"],
  description: "Zona Film (API film)",
  example: "zonafilm <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
