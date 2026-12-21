// @generated wudysoft-api — /api/ai/wiseoel (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wiseoel","name":"wiseoel","params":["action","image"],"required":["action"],"actions":["template","generate"],"options":{"action":["template","generate"]},"primary":null,"image":"image","title":"Wiseoel","resp":["action"]};

export default {
  name: "wiseoel",
  aliases: [],
  description: "Wiseoel (API ai)",
  example: "wiseoel",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
