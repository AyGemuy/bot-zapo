// @generated wudysoft-api — /api/ai/open-index
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/open-index","name":"open-index","params":["q"],"required":["q"],"primary":"q","image":null,"title":"Open Index","kind":"data","resp":["result"]};

export default {
  name: "open-index",
  aliases: ["openindex"],
  description: "Open Index (API ai)",
  example: "open-index <q>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
