// @generated wudysoft-api — /api/ai/you-search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/you-search","name":"yousearch","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"You Search"};

export default {
  name: "yousearch",
  aliases: ["you-search"],
  description: "You Search (API ai)",
  example: "yousearch <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
