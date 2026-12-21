// @generated wudysoft-api — /api/ai/school-hub
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/school-hub","name":"schoolhub","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"School Hub","kind":"data","resp":["result","sessionId","anonymousUserId","model","status"]};

export default {
  name: "schoolhub",
  aliases: ["school-hub"],
  description: "School Hub (API ai)",
  example: "schoolhub <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
