// @generated wudysoft-api — /api/ai/perchance-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/perchance-ai","name":"perchance-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Perchance Ai","kind":"data","resp":["result"]};

export default {
  name: "perchance-ai",
  aliases: ["perchanceai"],
  description: "Perchance Ai (API ai)",
  example: "perchance-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
