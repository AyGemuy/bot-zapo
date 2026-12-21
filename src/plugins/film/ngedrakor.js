// @generated wudysoft-api — /api/film/nge-drakor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/nge-drakor","name":"ngedrakor","params":["action","keyword","query","content_id"],"required":["action"],"actions":["auth","settings","home","search","detail"],"primary":"query","image":null,"title":"Nge Drakor"};

export default {
  name: "ngedrakor",
  aliases: ["nge-drakor"],
  description: "Nge Drakor (API film)",
  example: "ngedrakor <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
