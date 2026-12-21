// @generated wudysoft-api — /api/ai/gening
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gening","name":"gening","params":["action"],"required":[],"actions":["chat","text","image","character","approve","status","tag"],"options":{"action":["chat","text","image","character","approve","status","tag"]},"primary":null,"image":null,"title":"Gening","kind":"data","resp":["result"]};

export default {
  name: "gening",
  aliases: [],
  description: "Gening (API ai)",
  example: "gening",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
