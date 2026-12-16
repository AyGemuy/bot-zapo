// @generated wudysoft-api — /api/ai/chatglm (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatglm",
  name: "chatglm",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "search", "info", "register"],
  primary: null,
  image: null,
  title: "Chatglm",
  resp: ["action"]
};

export default {
  name: "chatglm",
  aliases: [],
  description: "Chatglm (API ai)",
  example: "chatglm",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
