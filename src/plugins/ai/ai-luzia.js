// @generated wudysoft-api — /api/ai/luzia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/luzia","name":"ai-luzia","params":["action"],"required":["action"],"actions":["chat","characters","character","guest","upload"],"options":{"action":["chat","characters","character","guest","upload"]},"primary":null,"image":null,"title":"Luzia","resp":["action"]};

export default {
  name: "ai-luzia",
  aliases: ["ailuzia"],
  description: "Luzia (API ai)",
  example: "ai-luzia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
