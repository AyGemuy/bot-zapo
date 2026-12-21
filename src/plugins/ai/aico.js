// @generated wudysoft-api — /api/ai/aico (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aico","name":"aico","params":["action","email","password","prompt","messages","key"],"required":["action"],"actions":["register","login","chat","writer","user_info","list_key","del_key"],"options":{"action":["register","login","chat","writer","user_info","list_key","del_key"]},"primary":"prompt","image":null,"title":"Aico"};

export default {
  name: "aico",
  aliases: [],
  description: "Aico (API ai)",
  example: "aico <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
