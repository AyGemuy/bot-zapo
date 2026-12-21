// @generated wudysoft-api — /api/ai/stable-horde (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/stable-horde","name":"stable-horde","params":["action","prompt","id"],"required":["action"],"actions":["image","chat","models","styles","image_models","text_models","status"],"options":{"action":["image","chat","models","styles","image_models","text_models","status"]},"primary":"prompt","image":null,"title":"Stable Horde"};

export default {
  name: "stable-horde",
  aliases: ["stablehorde"],
  description: "Stable Horde (API ai)",
  example: "stable-horde <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
