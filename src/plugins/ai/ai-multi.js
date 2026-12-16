// @generated wudysoft-api — /api/ai/ai-multi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-multi",
  name: "ai-multi",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ai Multi",
  kind: "text",
  resp: ["status", "message", "token"]
};

export default {
  name: "ai-multi",
  aliases: ["aimulti"],
  description: "Ai Multi (API ai)",
  example: "ai-multi <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
