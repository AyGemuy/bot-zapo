// @generated wudysoft-api — /api/film/dracinema (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/dracinema","name":"film-dracinema","params":["action","query","url"],"required":["action"],"actions":["home","search","detail","chapter","category"],"options":{"action":["home","search","detail","chapter","category"]},"primary":"query","image":null,"title":"Dracinema","resp":["status","action"]};

export default {
  name: "film-dracinema",
  aliases: ["filmdracinema"],
  description: "Dracinema (API film)",
  example: "film-dracinema <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
