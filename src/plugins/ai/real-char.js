// @generated wudysoft-api — /api/ai/real-char (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/real-char","name":"real-char","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Real Char"};

export default {
  name: "real-char",
  aliases: ["realchar"],
  description: "Real Char (API ai)",
  example: "real-char <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
