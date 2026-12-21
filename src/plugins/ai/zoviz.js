// @generated wudysoft-api — /api/ai/zoviz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/zoviz","name":"zoviz","params":["action","prompt","imageUrl","key"],"required":["action"],"actions":["register","me","txt2img","upscale","removebg","list_key","del_key"],"options":{"action":["register","me","txt2img","upscale","removebg","list_key","del_key"]},"primary":"prompt","image":"imageUrl","title":"Zoviz"};

export default {
  name: "zoviz",
  aliases: [],
  description: "Zoviz (API ai)",
  example: "zoviz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
