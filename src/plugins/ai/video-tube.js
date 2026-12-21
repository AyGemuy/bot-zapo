// @generated wudysoft-api — /api/ai/video-tube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video-tube","name":"video-tube","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","status"],"options":{"action":["img2vid","txt2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Video Tube","resp":["task_id"]};

export default {
  name: "video-tube",
  aliases: ["videotube"],
  description: "Video Tube (API ai)",
  example: "video-tube <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
