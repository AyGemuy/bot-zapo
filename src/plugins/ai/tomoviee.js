// @generated wudysoft-api — /api/ai/tomoviee (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/tomoviee","name":"tomoviee","params":["action","prompt","token"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Tomoviee"};

export default {
  name: "tomoviee",
  aliases: [],
  description: "Tomoviee (API ai)",
  example: "tomoviee <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
