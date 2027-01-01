// @generated wudysoft-api — /api/ai/muselab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/muselab","name":"ai-muselab","params":["action"],"required":["action"],"actions":["generate","image_to_image","image_to_video","template_to_image","claim","status","templates","template_detail","profile"],"options":{"action":["generate","image_to_image","image_to_video","template_to_image","claim","status","templates","template_detail","profile"]},"primary":null,"image":null,"title":"Muselab","resp":["status","action"]};

export default {
  name: "ai-muselab",
  aliases: ["aimuselab"],
  description: "Muselab (API ai)",
  example: "ai-muselab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
