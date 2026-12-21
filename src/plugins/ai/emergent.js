// @generated wudysoft-api — /api/ai/emergent (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/emergent","name":"emergent","params":["action","prompt","key","task_id"],"required":["action"],"actions":["register","chat","list_key","del_key","status"],"options":{"action":["register","chat","list_key","del_key","status"]},"primary":"prompt","image":null,"title":"Emergent"};

export default {
  name: "emergent",
  aliases: [],
  description: "Emergent (API ai)",
  example: "emergent <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
