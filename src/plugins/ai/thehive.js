// @generated wudysoft-api — /api/ai/thehive (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/thehive","name":"thehive","params":["action","prompt","key"],"required":["action"],"actions":["register","generate","list_key","profile","del_key"],"options":{"action":["register","generate","list_key","profile","del_key"]},"primary":"prompt","image":null,"title":"Thehive"};

export default {
  name: "thehive",
  aliases: [],
  description: "Thehive (API ai)",
  example: "thehive <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
