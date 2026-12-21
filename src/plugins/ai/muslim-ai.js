// @generated wudysoft-api — /api/ai/muslim-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/muslim-ai","name":"muslim-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Muslim Ai","kind":"data","resp":["result"]};

export default {
  name: "muslim-ai",
  aliases: ["muslimai"],
  description: "Muslim Ai (API ai)",
  example: "muslim-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
