// @generated wudysoft-api — /api/ai/calopal
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/calopal","name":"calopal","params":["text","prompt","assistant"],"required":["text"],"primary":"text","image":null,"title":"Calopal","kind":"data","resp":["result"]};

export default {
  name: "calopal",
  aliases: [],
  description: "Calopal (API ai)",
  example: "calopal <text>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
