// @generated wudysoft-api — /api/ai/muslim-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/muslim-ai","name":"muslimai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Muslim Ai","kind":"data","resp":["result"]};

export default {
  name: "muslimai",
  aliases: ["muslim-ai"],
  description: "Muslim Ai (API ai)",
  example: "muslimai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
