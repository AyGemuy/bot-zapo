// @generated wudysoft-api — /api/ai/rabbit-holes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/rabbit-holes","name":"rabbit-holes","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Rabbit Holes"};

export default {
  name: "rabbit-holes",
  aliases: ["rabbitholes"],
  description: "Rabbit Holes (API ai)",
  example: "rabbit-holes <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
