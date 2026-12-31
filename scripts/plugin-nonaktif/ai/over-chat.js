// @generated wudysoft-api — /api/ai/over-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/over-chat","name":"over-chat","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Over Chat"};

export default {
  name: "over-chat",
  aliases: ["overchat"],
  description: "Over Chat (API ai)",
  example: "over-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
