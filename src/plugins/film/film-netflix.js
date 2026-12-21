// @generated wudysoft-api — /api/film/netflix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/netflix","name":"film-netflix","params":["action","query","id"],"required":["action"],"actions":["search","detail","season","episode","download"],"options":{"action":["search","detail","season","episode","download"]},"primary":"query","image":null,"title":"Netflix"};

export default {
  name: "film-netflix",
  aliases: ["filmnetflix"],
  description: "Netflix (API film)",
  example: "film-netflix <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
