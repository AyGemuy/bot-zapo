// @generated wudysoft-api — /api/ai/photo-magic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-magic","name":"photomagic","params":["action","imageUrl","target","source"],"required":["action"],"actions":["img2vid","enhance","bgremove","faceswap"],"primary":null,"image":"imageUrl","title":"Photo Magic"};

export default {
  name: "photomagic",
  aliases: ["photo-magic"],
  description: "Photo Magic (API ai)",
  example: "photomagic",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
