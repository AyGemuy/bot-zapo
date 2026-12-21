// @generated wudysoft-api — /api/ai/deloris (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deloris","name":"deloris","params":["action","prompt"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Deloris"};

export default {
  name: "deloris",
  aliases: [],
  description: "Deloris (API ai)",
  example: "deloris <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
