// @generated wudysoft-api — /api/ai/gizai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gizai","name":"gizai","params":["action","prompt","task_id"],"required":["action"],"actions":["models","create","status"],"options":{"action":["models","create","status"]},"primary":"prompt","image":null,"title":"Gizai"};

export default {
  name: "gizai",
  aliases: [],
  description: "Gizai (API ai)",
  example: "gizai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
