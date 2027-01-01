// @generated wudysoft-api — /api/ai/video/trytorial (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video/trytorial","name":"video-trytorial","params":["action","prompt","task_id"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Video Trytorial"};

export default {
  name: "video-trytorial",
  aliases: ["videotrytorial"],
  description: "Video Trytorial (API ai)",
  example: "video-trytorial <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
