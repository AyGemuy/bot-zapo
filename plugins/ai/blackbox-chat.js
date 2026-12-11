// @generated wudysoft-api — /api/ai/blackbox/chat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/blackbox/chat",
  name: "blackbox-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Blackbox Chat",
  kind: "data",
  resp: ["result", "uid", "history"]
};

export default {
  name: "blackbox-chat",
  aliases: ["blackboxchat"],
  description: "Blackbox Chat (API ai)",
  example: "blackbox-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
