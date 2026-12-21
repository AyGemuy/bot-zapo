// @generated wudysoft-api — /api/ai/ease-mate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ease-mate","name":"ease-mate","params":["action","prompt"],"required":["action"],"actions":["models","chat","generate"],"options":{"action":["models","chat","generate"]},"primary":"prompt","image":null,"title":"Ease Mate","resp":["status","action"]};

export default {
  name: "ease-mate",
  aliases: ["easemate"],
  description: "Ease Mate (API ai)",
  example: "ease-mate <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
