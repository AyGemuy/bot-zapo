// @generated wudysoft-api — /api/ai/caapis (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/caapis","name":"ai-caapis","params":[],"required":[],"primary":null,"image":null,"title":"Caapis","resp":["status","buffer","contentType","error"]};

export default {
  name: "ai-caapis",
  aliases: ["aicaapis"],
  description: "Caapis (API ai)",
  example: "ai-caapis",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
