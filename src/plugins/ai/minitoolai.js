// @generated wudysoft-api — /api/ai/mini-tool-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/mini-tool-ai","name":"minitoolai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Mini Tool Ai","resp":["error"]};

export default {
  name: "minitoolai",
  aliases: ["mini-tool-ai"],
  description: "Mini Tool Ai (API ai)",
  example: "minitoolai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
