// @generated wudysoft-api — /api/ai/kieai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/kieai","name":"kieai","params":["action","prompt","task_id"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Kieai"};

export default {
  name: "kieai",
  aliases: [],
  description: "Kieai (API ai)",
  example: "kieai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
