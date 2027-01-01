// @generated wudysoft-api — /api/ai/image/facewow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/facewow","name":"image-facewow","params":["action","imageUrl","filter","task_id"],"required":["action"],"actions":["create","status","templates"],"options":{"action":["create","status","templates"]},"primary":null,"image":"imageUrl","title":"Image Facewow","kind":"text","resp":["success","taskId","template","message","error","templates"]};

export default {
  name: "image-facewow",
  aliases: ["imagefacewow"],
  description: "Image Facewow (API ai)",
  example: "image-facewow",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
