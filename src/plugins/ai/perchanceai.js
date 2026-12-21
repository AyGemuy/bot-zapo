// @generated wudysoft-api — /api/ai/perchance-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/perchance-ai","name":"perchanceai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Perchance Ai","kind":"data","resp":["result"]};

export default {
  name: "perchanceai",
  aliases: ["perchance-ai"],
  description: "Perchance Ai (API ai)",
  example: "perchanceai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
