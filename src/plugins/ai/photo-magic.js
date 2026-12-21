// @generated wudysoft-api — /api/ai/photo-magic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-magic","name":"photo-magic","params":["action","imageUrl","target","source"],"required":["action"],"actions":["img2vid","enhance","bgremove","faceswap"],"options":{"action":["img2vid","enhance","bgremove","faceswap"]},"primary":null,"image":"imageUrl","title":"Photo Magic"};

export default {
  name: "photo-magic",
  aliases: ["photomagic"],
  description: "Photo Magic (API ai)",
  example: "photo-magic",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
