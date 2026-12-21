// @generated wudysoft-api — /api/ai/over-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/over-chat","name":"overchat","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Over Chat"};

export default {
  name: "overchat",
  aliases: ["over-chat"],
  description: "Over Chat (API ai)",
  example: "overchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
