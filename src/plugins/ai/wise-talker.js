// @generated wudysoft-api — /api/ai/wise-talker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wise-talker","name":"wise-talker","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Wise Talker"};

export default {
  name: "wise-talker",
  aliases: ["wisetalker"],
  description: "Wise Talker (API ai)",
  example: "wise-talker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
