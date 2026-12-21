// @generated wudysoft-api — /api/ai/wise-talker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wise-talker","name":"wisetalker","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Wise Talker"};

export default {
  name: "wisetalker",
  aliases: ["wise-talker"],
  description: "Wise Talker (API ai)",
  example: "wisetalker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
