// @generated wudysoft-api — /api/ai/playground-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/playground-ai","name":"playground-ai","params":["action"],"required":["action"],"actions":["models","generate"],"options":{"action":["models","generate"]},"primary":null,"image":null,"title":"Playground Ai","resp":["status","action"]};

export default {
  name: "playground-ai",
  aliases: ["playgroundai"],
  description: "Playground Ai (API ai)",
  example: "playground-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
