// @generated wudysoft-api — /api/ai/pocket-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pocket-ai","name":"pocket-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pocket Ai","kind":"text","resp":["success","error","message","available","result","status","data"]};

export default {
  name: "pocket-ai",
  aliases: ["pocketai"],
  description: "Pocket Ai (API ai)",
  example: "pocket-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
