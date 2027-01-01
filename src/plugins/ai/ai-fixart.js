// @generated wudysoft-api — /api/ai/fixart
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/fixart","name":"ai-fixart","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Fixart","kind":"data","resp":["status","result","state"]};

export default {
  name: "ai-fixart",
  aliases: ["aifixart"],
  description: "Fixart (API ai)",
  example: "ai-fixart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
