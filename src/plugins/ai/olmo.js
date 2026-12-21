// @generated wudysoft-api — /api/ai/olmo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/olmo","name":"olmo","params":["action"],"required":["action"],"actions":["chat","whoami","models"],"options":{"action":["chat","whoami","models"]},"primary":null,"image":null,"title":"Olmo","kind":"data","resp":["result"]};

export default {
  name: "olmo",
  aliases: [],
  description: "Olmo (API ai)",
  example: "olmo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
