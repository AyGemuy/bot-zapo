// @generated wudysoft-api — /api/ai/gempix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gempix","name":"gempix","params":["action","prompt","session","task_id","model"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Gempix"};

export default {
  name: "gempix",
  aliases: [],
  description: "Gempix (API ai)",
  example: "gempix <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
