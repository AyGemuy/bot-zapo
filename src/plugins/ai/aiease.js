// @generated wudysoft-api — /api/ai/aiease
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aiease","name":"aiease","params":["prompt","mode"],"required":["prompt"],"primary":"prompt","image":null,"title":"Aiease","kind":"data","resp":["status","result","token","mode"],"defaults":{"mode":"ai-gen"}};

export default {
  name: "aiease",
  aliases: [],
  description: "Aiease (API ai)",
  example: "aiease",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
