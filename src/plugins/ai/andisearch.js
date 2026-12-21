// @generated wudysoft-api — /api/ai/andi-search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/andi-search","name":"andisearch","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Andi Search"};

export default {
  name: "andisearch",
  aliases: ["andi-search"],
  description: "Andi Search (API ai)",
  example: "andisearch <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
