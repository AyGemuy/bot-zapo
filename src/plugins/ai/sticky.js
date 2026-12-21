// @generated wudysoft-api — /api/ai/sticky (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/sticky","name":"sticky","params":["action","url","imgList","prompt","num"],"required":[],"actions":["generate","sticky"],"options":{"action":["generate","sticky"]},"primary":"prompt","image":null,"title":"Sticky"};

export default {
  name: "sticky",
  aliases: [],
  description: "Sticky (API ai)",
  example: "sticky <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
