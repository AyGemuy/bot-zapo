// @generated wudysoft-api — /api/ai/pocket-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pocket-ai","name":"pocketai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pocket Ai","kind":"text","resp":["success","error","message","available","result","status","data"]};

export default {
  name: "pocketai",
  aliases: ["pocket-ai"],
  description: "Pocket Ai (API ai)",
  example: "pocketai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
