// @generated wudysoft-api — /api/ai/clothes-change (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/clothes-change","name":"clothes-change","params":["prompt","action","url","image","img","raw"],"required":["prompt"],"actions":["edit","models","quota"],"options":{"action":["edit","models","quota"]},"primary":"prompt","image":"image","title":"Clothes Change","resp":["action"]};

export default {
  name: "clothes-change",
  aliases: [],
  description: "Clothes Change (API ai)",
  example: "clothes-change <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
