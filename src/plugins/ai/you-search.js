// @generated wudysoft-api — /api/ai/you-search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/you-search","name":"you-search","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"You Search"};

export default {
  name: "you-search",
  aliases: ["yousearch"],
  description: "You Search (API ai)",
  example: "you-search <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
