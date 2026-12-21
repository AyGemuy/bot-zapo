// @generated wudysoft-api — /api/ai/simi
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/simi","name":"ai-simi","params":["action","message","msg","prompt","text","targetAction"],"required":["targetAction"],"primary":"targetAction","image":null,"title":"Simi","kind":"data","resp":["action","status","result","state","State"]};

export default {
  name: "ai-simi",
  aliases: ["aisimi","simi"],
  description: "Simi (API ai)",
  example: "ai-simi <targetAction>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
