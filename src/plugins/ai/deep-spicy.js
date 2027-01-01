// @generated wudysoft-api — /api/ai/deep-spicy
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-spicy","name":"deep-spicy","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Spicy","kind":"data","resp":["status","result","token"]};

export default {
  name: "deep-spicy",
  aliases: [],
  description: "Deep Spicy (API ai)",
  example: "deep-spicy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
