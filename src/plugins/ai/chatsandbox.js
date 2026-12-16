// @generated wudysoft-api — /api/ai/chatsandbox
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatsandbox",
  name: "chatsandbox",
  params: ["action", "model", "prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Chatsandbox",
  kind: "image",
  resp: ["result", "imageUrl"]
};

export default {
  name: "chatsandbox",
  aliases: [],
  description: "Chatsandbox (API ai)",
  example: "chatsandbox <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
