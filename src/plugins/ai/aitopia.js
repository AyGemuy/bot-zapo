// @generated wudysoft-api — /api/ai/aitopia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aitopia","name":"aitopia","params":["action","prompt","state"],"required":["action"],"actions":["models","generate","status"],"options":{"action":["models","generate","status"]},"primary":"prompt","image":null,"title":"Aitopia","resp":["status","action"]};

export default {
  name: "aitopia",
  aliases: [],
  description: "Aitopia (API ai)",
  example: "aitopia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
