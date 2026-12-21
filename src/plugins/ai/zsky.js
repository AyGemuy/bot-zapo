// @generated wudysoft-api — /api/ai/zsky (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/zsky","name":"zsky","params":["action"],"required":["action"],"actions":["generate","status","list","init"],"options":{"action":["generate","status","list","init"]},"primary":null,"image":null,"title":"Zsky","resp":["action"]};

export default {
  name: "zsky",
  aliases: [],
  description: "Zsky (API ai)",
  example: "zsky",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
