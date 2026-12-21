// @generated wudysoft-api — /api/ai/pro-profs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pro-profs","name":"proprofs","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pro Profs"};

export default {
  name: "proprofs",
  aliases: ["pro-profs"],
  description: "Pro Profs (API ai)",
  example: "proprofs <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
