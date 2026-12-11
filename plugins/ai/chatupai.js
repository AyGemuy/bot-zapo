// @generated wudysoft-api — /api/ai/chatupai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatupai",
  name: "chatupai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Chatupai",
  kind: "text",
  resp: ["status", "message", "availableModes", "error"]
};

export default {
  name: "chatupai",
  aliases: [],
  description: "Chatupai (API ai)",
  example: "chatupai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
