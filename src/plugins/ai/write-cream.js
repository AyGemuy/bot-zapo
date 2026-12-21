// @generated wudysoft-api — /api/ai/write-cream (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/write-cream","name":"write-cream","params":["prompt","system","messages"],"required":[],"primary":"prompt","image":null,"title":"Write Cream"};

export default {
  name: "write-cream",
  aliases: ["writecream"],
  description: "Write Cream (API ai)",
  example: "write-cream <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
