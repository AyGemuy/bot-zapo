// @generated wudysoft-api — /api/ai/creart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/creart","name":"creart","params":["action","version","prompt","style","imageUrl","text"],"required":["action"],"actions":["txt2img","img2img","translate"],"primary":"prompt","image":"imageUrl","title":"Creart"};

export default {
  name: "creart",
  aliases: [],
  description: "Creart (API ai)",
  example: "creart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
