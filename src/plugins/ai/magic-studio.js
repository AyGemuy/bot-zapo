// @generated wudysoft-api — /api/ai/magic-studio (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/magic-studio","name":"magic-studio","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Magic Studio"};

export default {
  name: "magic-studio",
  aliases: ["magicstudio"],
  description: "Magic Studio (API ai)",
  example: "magic-studio",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
