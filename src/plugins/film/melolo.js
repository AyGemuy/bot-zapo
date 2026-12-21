// @generated wudysoft-api — /api/film/melolo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/melolo","name":"melolo","params":["action","query","seriesId","videoId"],"required":[],"actions":["search","detail","model","recommend"],"primary":"query","image":null,"title":"Melolo"};

export default {
  name: "melolo",
  aliases: [],
  description: "Melolo (API film)",
  example: "melolo <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
