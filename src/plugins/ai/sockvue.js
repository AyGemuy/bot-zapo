// @generated wudysoft-api — /api/ai/sockvue (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/sockvue","name":"sockvue","params":["action","prompt","key"],"required":["action"],"actions":["register","generate","list_key","del_key"],"options":{"action":["register","generate","list_key","del_key"]},"primary":"prompt","image":null,"title":"Sockvue"};

export default {
  name: "sockvue",
  aliases: [],
  description: "Sockvue (API ai)",
  example: "sockvue <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
