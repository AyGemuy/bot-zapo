// @generated wudysoft-api — /api/ai/deep-query (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-query","name":"deep-query","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Query","resp":["error","msg"]};

export default {
  name: "deep-query",
  aliases: ["deepquery"],
  description: "Deep Query (API ai)",
  example: "deep-query <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
