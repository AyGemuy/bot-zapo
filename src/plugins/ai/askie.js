// @generated wudysoft-api — /api/ai/askie
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/askie","name":"askie","params":["prompt","mode"],"required":["prompt"],"primary":"prompt","image":null,"title":"Askie","kind":"data","resp":["status","result","available_modes","state","chunks"],"defaults":{"mode":"chat"}};

export default {
  name: "askie",
  aliases: [],
  description: "Askie (API ai)",
  example: "askie",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
