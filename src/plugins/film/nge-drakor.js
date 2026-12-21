// @generated wudysoft-api — /api/film/nge-drakor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/nge-drakor","name":"nge-drakor","params":["action","keyword","query","content_id"],"required":["action"],"actions":["auth","settings","home","search","detail"],"options":{"action":["auth","settings","home","search","detail"]},"primary":"query","image":null,"title":"Nge Drakor"};

export default {
  name: "nge-drakor",
  aliases: ["ngedrakor"],
  description: "Nge Drakor (API film)",
  example: "nge-drakor <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
