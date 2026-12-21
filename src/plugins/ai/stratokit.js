// @generated wudysoft-api — /api/ai/strato-kit
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/strato-kit","name":"stratokit","params":["action","prompt"],"required":[],"primary":"prompt","image":null,"title":"Strato Kit","kind":"image","resp":["result"]};

export default {
  name: "stratokit",
  aliases: ["strato-kit"],
  description: "Strato Kit (API ai)",
  example: "stratokit <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
