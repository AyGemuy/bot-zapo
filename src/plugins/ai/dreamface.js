// @generated wudysoft-api — /api/ai/dream-face (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dream-face","name":"dreamface","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Dream Face","resp":["error","msg"]};

export default {
  name: "dreamface",
  aliases: ["dream-face"],
  description: "Dream Face (API ai)",
  example: "dreamface <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
