// @generated wudysoft-api — /api/ai/flowgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/flowgpt","name":"flowgpt","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Flowgpt"};

export default {
  name: "flowgpt",
  aliases: [],
  description: "Flowgpt (API ai)",
  example: "flowgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
