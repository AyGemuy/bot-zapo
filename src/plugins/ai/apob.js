// @generated wudysoft-api — /api/ai/apob (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/apob","name":"apob","params":["action","name","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":"name","image":null,"title":"Apob","resp":["task_id"]};

export default {
  name: "apob",
  aliases: [],
  description: "Apob (API ai)",
  example: "apob <name>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
