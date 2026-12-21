// @generated wudysoft-api — /api/ai/pxpic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pxpic","name":"pxpic","params":["action","url","key"],"required":["action","url"],"actions":["hdimage","removebg","filter"],"options":{"action":["hdimage","removebg","filter"]},"primary":"url","image":null,"title":"Pxpic","resp":["resultImageUrl"]};

export default {
  name: "pxpic",
  aliases: [],
  description: "Pxpic (API ai)",
  example: "pxpic <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
