// @generated wudysoft-api — /api/ai/pix-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pix-craft","name":"pixcraft","params":["action","prompt"],"required":["action"],"actions":["models","generate"],"primary":"prompt","image":null,"title":"Pix Craft","resp":["status","action"]};

export default {
  name: "pixcraft",
  aliases: ["pix-craft"],
  description: "Pix Craft (API ai)",
  example: "pixcraft <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
