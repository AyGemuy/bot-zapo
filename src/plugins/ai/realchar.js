// @generated wudysoft-api — /api/ai/real-char (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/real-char","name":"realchar","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Real Char"};

export default {
  name: "realchar",
  aliases: ["real-char"],
  description: "Real Char (API ai)",
  example: "realchar <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
