// @generated wudysoft-api — /api/film/drama-bay (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-bay","name":"drama-bay","params":["action","query","srlId","epId"],"required":["action"],"actions":["auth","home","search","detail","stream","mark"],"options":{"action":["auth","home","search","detail","stream","mark"]},"primary":"query","image":null,"title":"Drama Bay"};

export default {
  name: "drama-bay",
  aliases: ["dramabay"],
  description: "Drama Bay (API film)",
  example: "drama-bay <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
