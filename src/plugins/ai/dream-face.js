// @generated wudysoft-api — /api/ai/dream-face (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dream-face","name":"dream-face","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Dream Face","resp":["error","msg"]};

export default {
  name: "dream-face",
  aliases: ["dreamface"],
  description: "Dream Face (API ai)",
  example: "dream-face <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
