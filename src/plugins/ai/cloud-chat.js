// @generated wudysoft-api — /api/ai/cloud-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cloud-chat","name":"cloud-chat","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Cloud Chat"};

export default {
  name: "cloud-chat",
  aliases: ["cloudchat"],
  description: "Cloud Chat (API ai)",
  example: "cloud-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
