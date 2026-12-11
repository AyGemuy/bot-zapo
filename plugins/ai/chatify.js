// @generated wudysoft-api — /api/ai/chatify
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatify",
  name: "chatify",
  params: ["content"],
  required: ["content"],
  primary: "content",
  image: null,
  title: "Chatify",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chatify",
  aliases: [],
  description: "Chatify (API ai)",
  example: "chatify <content>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
