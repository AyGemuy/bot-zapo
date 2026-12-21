// @generated wudysoft-api — /api/ai/fixo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/fixo","name":"fixo","params":["action","prompt"],"required":["action"],"actions":["config","generate"],"options":{"action":["config","generate"]},"primary":"prompt","image":null,"title":"Fixo","resp":["action"]};

export default {
  name: "fixo",
  aliases: [],
  description: "Fixo (API ai)",
  example: "fixo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
