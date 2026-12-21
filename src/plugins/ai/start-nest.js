// @generated wudysoft-api — /api/ai/start-nest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/start-nest","name":"start-nest","params":["action","prompt"],"required":["action"],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"prompt","image":null,"title":"Start Nest"};

export default {
  name: "start-nest",
  aliases: ["startnest"],
  description: "Start Nest (API ai)",
  example: "start-nest <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
