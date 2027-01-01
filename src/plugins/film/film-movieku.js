// @generated wudysoft-api — /api/film/movieku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/movieku","name":"film-movieku","params":["action","query","url"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Movieku","resp":["action","status"]};

export default {
  name: "film-movieku",
  aliases: ["filmmovieku"],
  description: "Movieku (API film)",
  example: "film-movieku <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
