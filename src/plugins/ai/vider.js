// @generated wudysoft-api — /api/ai/vider (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vider","name":"vider","params":["action","prompt","task_id"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Vider"};

export default {
  name: "vider",
  aliases: [],
  description: "Vider (API ai)",
  example: "vider <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
