// @generated wudysoft-api — /api/ai/muapi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/muapi","name":"muapi","params":["action","tools","task_id"],"required":["action"],"actions":["tools","detail","generate","status"],"options":{"action":["tools","detail","generate","status"]},"primary":null,"image":null,"title":"Muapi","kind":"text","resp":["message","tip","example","tools"]};

export default {
  name: "muapi",
  aliases: [],
  description: "Muapi (API ai)",
  example: "muapi",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
