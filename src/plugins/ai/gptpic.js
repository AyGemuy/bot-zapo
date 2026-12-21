// @generated wudysoft-api — /api/gpt/gptpic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"gpt/gptpic","name":"gptpic","params":["prompt","captionModel","captionInput"],"required":["captionInput"],"primary":"captionInput","image":null,"title":"Gptpic"};

export default {
  name: "gptpic",
  aliases: [],
  description: "Gptpic (API gpt)",
  example: "gptpic <captionInput>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
