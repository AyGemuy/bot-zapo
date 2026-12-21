// @generated wudysoft-api — /api/ai/digen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/digen","name":"digen","params":["action","prompt","jobId","key"],"required":["action"],"actions":["register","image","video","status_image","status_video","list_videos","list_key","del_key"],"options":{"action":["register","image","video","status_image","status_video","list_videos","list_key","del_key"]},"primary":"prompt","image":null,"title":"Digen"};

export default {
  name: "digen",
  aliases: [],
  description: "Digen (API ai)",
  example: "digen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
