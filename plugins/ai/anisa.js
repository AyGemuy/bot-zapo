// @generated wudysoft-api — /api/ai/anisa
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/anisa",
  name: "anisa",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Anisa",
  kind: "text",
  resp: ["success", "message", "result"]
};

export default {
  name: "anisa",
  aliases: [],
  description: "Anisa (API ai)",
  example: "anisa <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
