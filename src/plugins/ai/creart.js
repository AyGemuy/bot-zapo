// @generated wudysoft-api — /api/ai/creart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/creart","name":"creart","params":["action","version"],"required":["action"],"actions":["txt2img","img2img","translate"],"options":{"action":["txt2img","img2img","translate"]},"primary":null,"image":null,"title":"Creart"};

export default {
  name: "creart",
  aliases: [],
  description: "Creart (API ai)",
  example: "creart",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
