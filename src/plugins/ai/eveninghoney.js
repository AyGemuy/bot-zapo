// @generated wudysoft-api — /api/ai/evening-honey (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/evening-honey","name":"eveninghoney","params":["action","slug","chatId","message","key"],"required":["action"],"actions":["register","characters","detail","chats","send","message","list_key","del_key"],"primary":"message","image":null,"title":"Evening Honey"};

export default {
  name: "eveninghoney",
  aliases: ["evening-honey"],
  description: "Evening Honey (API ai)",
  example: "eveninghoney <message>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
