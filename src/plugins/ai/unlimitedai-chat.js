// @generated wudysoft-api — /api/ai/unlimitedai-chat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/unlimitedai-chat",
  name: "unlimitedai-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Unlimitedai Chat",
  kind: "data",
  resp: ["chat_id", "model", "result", "info", "error"]
};

export default {
  name: "unlimitedai-chat",
  aliases: ["unlimitedaichat"],
  description: "Unlimitedai Chat (API ai)",
  example: "unlimitedai-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
