// @generated wudysoft-api — /api/ai/pix-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pix-craft","name":"pix-craft","params":["action"],"required":["action"],"actions":["models","generate"],"options":{"action":["models","generate"]},"primary":null,"image":null,"title":"Pix Craft","resp":["status","action"]};

export default {
  name: "pix-craft",
  aliases: ["pixcraft"],
  description: "Pix Craft (API ai)",
  example: "pix-craft",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
