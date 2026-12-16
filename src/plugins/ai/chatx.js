// @generated wudysoft-api — /api/ai/chatx (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatx",
  name: "chatx",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatx",
  kind: "text",
  resp: ["ok", "reply", "chunks", "quota", "state", "error"]
};

export default {
  name: "chatx",
  aliases: [],
  description: "Chatx (API ai)",
  example: "chatx <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
