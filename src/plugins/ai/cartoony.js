// @generated wudysoft-api — /api/ai/cartoony
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cartoony","name":"cartoony","params":["action","prompt"],"required":["action"],"actions":["generate","styles"],"primary":"prompt","image":null,"title":"Cartoony","kind":"image"};

export default {
  name: "cartoony",
  aliases: [],
  description: "Cartoony (API ai)",
  example: "cartoony <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
