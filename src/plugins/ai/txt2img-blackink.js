// @generated wudysoft-api — /api/ai/txt2img/black-ink (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/black-ink","name":"txt2img-blackink","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Black Ink"};

export default {
  name: "txt2img-blackink",
  aliases: ["txt2imgblackink","txt2img-black-ink"],
  description: "Txt2img Black Ink (API ai)",
  example: "txt2img-blackink <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
