// @generated wudysoft-api — /api/ai/cartoona
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cartoona","name":"cartoona","params":["action","image"],"required":["action"],"actions":["styles","generate"],"options":{"action":["styles","generate"]},"primary":null,"image":"image","title":"Cartoona","kind":"data","resp":["status","action","result"]};

export default {
  name: "cartoona",
  aliases: [],
  description: "Cartoona (API ai)",
  example: "cartoona",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
