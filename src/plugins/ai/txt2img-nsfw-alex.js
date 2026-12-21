// @generated wudysoft-api — /api/ai/txt2img/nsfw-alex (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/nsfw-alex","name":"txt2img-nsfw-alex","params":["_"],"required":[],"primary":null,"image":null,"title":"Txt2img Nsfw Alex"};

export default {
  name: "txt2img-nsfw-alex",
  aliases: ["txt2imgnsfwalex"],
  description: "Txt2img Nsfw Alex (API ai)",
  example: "txt2img-nsfw-alex",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
