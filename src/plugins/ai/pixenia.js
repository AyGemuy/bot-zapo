// @generated wudysoft-api — /api/ai/pixenia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixenia","name":"pixenia","params":["action","image"],"required":["action"],"actions":["styles","generate"],"options":{"action":["styles","generate"]},"primary":null,"image":"image","title":"Pixenia"};

export default {
  name: "pixenia",
  aliases: [],
  description: "Pixenia (API ai)",
  example: "pixenia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
