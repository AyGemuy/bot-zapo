// @generated wudysoft-api — /api/film/drama-bay (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-bay","name":"dramabay","params":["action","query","srlId","epId"],"required":["action"],"actions":["auth","home","search","detail","stream","mark"],"primary":"query","image":null,"title":"Drama Bay"};

export default {
  name: "dramabay",
  aliases: ["drama-bay"],
  description: "Drama Bay (API film)",
  example: "dramabay <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
