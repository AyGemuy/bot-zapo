// @generated wudysoft-api — /api/ai/image-to-video-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image-to-video-ai","name":"image-to-video-ai","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","status"],"options":{"action":["img2vid","txt2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Image To Video Ai","resp":["task_id"]};

export default {
  name: "image-to-video-ai",
  aliases: ["imagetovideoai"],
  description: "Image To Video Ai (API ai)",
  example: "image-to-video-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
