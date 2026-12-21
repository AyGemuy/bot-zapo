// @generated wudysoft-api — /api/ai/pro-profs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pro-profs","name":"pro-profs","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pro Profs"};

export default {
  name: "pro-profs",
  aliases: ["proprofs"],
  description: "Pro Profs (API ai)",
  example: "pro-profs <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
