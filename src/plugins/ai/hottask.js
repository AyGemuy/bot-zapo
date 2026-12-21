// @generated wudysoft-api — /api/ai/hottask (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/hottask","name":"hottask","params":["action","imageUrl","filename","prompt","projectId","question","questionId","key"],"required":["action"],"actions":["register","upload","pre_upload","image","ratio","chat","chat_status","list_key","del_key"],"options":{"action":["register","upload","pre_upload","image","ratio","chat","chat_status","list_key","del_key"]},"primary":"prompt","image":"imageUrl","title":"Hottask"};

export default {
  name: "hottask",
  aliases: [],
  description: "Hottask (API ai)",
  example: "hottask <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
