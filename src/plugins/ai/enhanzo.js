// @generated wudysoft-api — /api/ai/enhanzo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/enhanzo","name":"enhanzo","params":["action","url","scale","app_key","device_id","image","img","raw"],"required":["action"],"actions":["enhance","upscale","removebg","upload","predict","status","cancel"],"options":{"action":["enhance","upscale","removebg","upload","predict","status","cancel"]},"primary":"url","image":"image","title":"Enhanzo","resp":["action"]};

export default {
  name: "enhanzo",
  aliases: [],
  description: "Enhanzo (API ai)",
  example: "enhanzo <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
