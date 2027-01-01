// @generated wudysoft-api — /api/ai/pokecut (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pokecut","name":"ai-pokecut","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pokecut"};

export default {
  name: "ai-pokecut",
  aliases: ["aipokecut"],
  description: "Pokecut (API ai)",
  example: "ai-pokecut <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
