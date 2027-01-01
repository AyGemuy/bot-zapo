// @generated wudysoft-api — /api/ai/porn-works
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/porn-works","name":"porn-works","params":[],"required":[],"primary":null,"image":null,"title":"Porn Works","kind":"data","resp":["status","result","token"]};

export default {
  name: "porn-works",
  aliases: [],
  description: "Porn Works (API ai)",
  example: "porn-works",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
