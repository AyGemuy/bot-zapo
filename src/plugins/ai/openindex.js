// @generated wudysoft-api — /api/ai/open-index
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/open-index","name":"openindex","params":["q"],"required":["q"],"primary":"q","image":null,"title":"Open Index","kind":"data","resp":["result"]};

export default {
  name: "openindex",
  aliases: ["open-index"],
  description: "Open Index (API ai)",
  example: "openindex <q>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
