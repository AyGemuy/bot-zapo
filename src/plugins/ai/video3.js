// @generated wudysoft-api — /api/ai/video3 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video3","name":"video3","params":["action","prompt","token","id"],"required":["action"],"actions":["models","templates","generate","status"],"options":{"action":["models","templates","generate","status"]},"primary":"prompt","image":null,"title":"Video3"};

export default {
  name: "video3",
  aliases: [],
  description: "Video3 (API ai)",
  example: "video3 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
