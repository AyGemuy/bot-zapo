// @generated wudysoft-api — /api/ai/paluma (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/paluma","name":"paluma","params":["action"],"required":["action"],"actions":["init","feed","search","chat"],"options":{"action":["init","feed","search","chat"]},"primary":null,"image":null,"title":"Paluma","resp":["action"]};

export default {
  name: "paluma",
  aliases: [],
  description: "Paluma (API ai)",
  example: "paluma",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
