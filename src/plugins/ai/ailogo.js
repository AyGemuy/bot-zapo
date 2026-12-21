// @generated wudysoft-api — /api/ai/ailogo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ailogo","name":"ailogo","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ailogo","kind":"image"};

export default {
  name: "ailogo",
  aliases: [],
  description: "Ailogo (API ai)",
  example: "ailogo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
