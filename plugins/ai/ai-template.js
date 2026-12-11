// @generated wudysoft-api — /api/ai/template (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/template",
  name: "ai-template",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Template",
  resp: ["status", "error_message"]
};

export default {
  name: "ai-template",
  aliases: ["aitemplate"],
  description: "Template (API ai)",
  example: "ai-template <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
