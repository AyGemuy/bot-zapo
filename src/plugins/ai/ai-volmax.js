// @generated wudysoft-api — /api/ai/volmax
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/volmax","name":"ai-volmax","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Volmax","kind":"data","resp":["status","result","chunks"]};

export default {
  name: "ai-volmax",
  aliases: ["aivolmax"],
  description: "Volmax (API ai)",
  example: "ai-volmax <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
