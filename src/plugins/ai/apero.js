// @generated wudysoft-api — /api/ai/apero (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/apero","name":"apero","params":["action"],"required":["action"],"actions":["generate","styles"],"options":{"action":["generate","styles"]},"primary":null,"image":null,"title":"Apero","resp":["action","status"]};

export default {
  name: "apero",
  aliases: [],
  description: "Apero (API ai)",
  example: "apero",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
