// @generated wudysoft-api — /api/ai/imagine-maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/imagine-maker","name":"imaginemaker","params":["action","prompt","imageUrl","templateId","task_id"],"required":["action"],"actions":["txt2vid","img2vid","img2img","template2video","template","templateDetail","status","styles"],"primary":"prompt","image":"imageUrl","title":"Imagine Maker"};

export default {
  name: "imaginemaker",
  aliases: ["imagine-maker"],
  description: "Imagine Maker (API ai)",
  example: "imaginemaker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
