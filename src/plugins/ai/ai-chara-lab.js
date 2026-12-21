// @generated wudysoft-api — /api/ai/ai-chara-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chara-lab","name":"ai-chara-lab","params":["action","prompt","image_url","task_id","key"],"required":["action"],"actions":["register","txt2img","img2img","txt2vid","img2vid","character","clothes","status","credits","list_key","del_key"],"options":{"action":["register","txt2img","img2img","txt2vid","img2vid","character","clothes","status","credits","list_key","del_key"]},"primary":"prompt","image":null,"title":"Ai Chara Lab"};

export default {
  name: "ai-chara-lab",
  aliases: ["aicharalab"],
  description: "Ai Chara Lab (API ai)",
  example: "ai-chara-lab <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
