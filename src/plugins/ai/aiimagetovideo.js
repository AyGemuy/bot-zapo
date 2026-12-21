// @generated wudysoft-api — /api/ai/ai-image-to-video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-image-to-video","name":"aiimagetovideo","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","txt2img","status"],"primary":"prompt","image":"imageUrl","title":"Ai Image To Video","resp":["task_id"]};

export default {
  name: "aiimagetovideo",
  aliases: ["ai-image-to-video"],
  description: "Ai Image To Video (API ai)",
  example: "aiimagetovideo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
