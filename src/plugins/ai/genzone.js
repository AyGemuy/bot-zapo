// @generated wudysoft-api — /api/ai/genzone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/genzone","name":"genzone","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","talk2vid","txt2img","status"],"options":{"action":["img2vid","txt2vid","talk2vid","txt2img","status"]},"primary":"prompt","image":"imageUrl","title":"Genzone"};

export default {
  name: "genzone",
  aliases: [],
  description: "Genzone (API ai)",
  example: "genzone <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
