// @generated wudysoft-api — /api/ai/aitryon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aitryon","name":"aitryon","params":["action","prompt","image","imageEnd","task_id"],"required":["action"],"actions":["img2vid","status"],"options":{"action":["img2vid","status"]},"primary":"prompt","image":"image","title":"Aitryon","resp":["task_id"]};

export default {
  name: "aitryon",
  aliases: [],
  description: "Aitryon (API ai)",
  example: "aitryon <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
