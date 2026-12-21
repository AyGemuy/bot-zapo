// @generated wudysoft-api — /api/ai/think-any (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/think-any","name":"think-any","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Think Any","kind":"text","resp":["content","other"]};

export default {
  name: "think-any",
  aliases: ["thinkany"],
  description: "Think Any (API ai)",
  example: "think-any <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
