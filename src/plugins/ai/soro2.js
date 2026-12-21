// @generated wudysoft-api — /api/ai/soro2 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/soro2","name":"soro2","params":["action","prompt","taskId","key"],"required":["action"],"actions":["register","video","status","userInfo","list_key","del_key"],"options":{"action":["register","video","status","userInfo","list_key","del_key"]},"primary":"prompt","image":null,"title":"Soro2"};

export default {
  name: "soro2",
  aliases: [],
  description: "Soro2 (API ai)",
  example: "soro2 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
