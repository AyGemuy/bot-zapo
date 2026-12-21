// @generated wudysoft-api — /api/ai/udesire (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/udesire","name":"udesire","params":["action","type","prompt"],"required":["action"],"actions":["model","chat","image"],"options":{"action":["model","chat","image"]},"primary":"prompt","image":null,"title":"Udesire"};

export default {
  name: "udesire",
  aliases: [],
  description: "Udesire (API ai)",
  example: "udesire <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
