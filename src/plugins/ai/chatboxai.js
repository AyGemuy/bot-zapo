// @generated wudysoft-api — /api/ai/chatboxai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatboxai",
  name: "chatboxai",
  params: ["prompt", "uid"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Chatboxai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chatboxai",
  aliases: [],
  description: "Chatboxai (API ai)",
  example: "chatboxai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
