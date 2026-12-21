// @generated wudysoft-api — /api/ai/ai-art-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-art-gen","name":"aiartgen","params":["action","prompt","state"],"required":["action"],"actions":["generate","status"],"primary":"prompt","image":null,"title":"Ai Art Gen","resp":["status","action"]};

export default {
  name: "aiartgen",
  aliases: ["ai-art-gen"],
  description: "Ai Art Gen (API ai)",
  example: "aiartgen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
