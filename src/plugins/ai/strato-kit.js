// @generated wudysoft-api — /api/ai/strato-kit
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/strato-kit","name":"strato-kit","params":["action","prompt"],"required":[],"primary":"prompt","image":null,"title":"Strato Kit","kind":"data","resp":["result"]};

export default {
  name: "strato-kit",
  aliases: ["stratokit"],
  description: "Strato Kit (API ai)",
  example: "strato-kit <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
