// @generated wudysoft-api — /api/ai/school-hub
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/school-hub","name":"school-hub","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"School Hub","kind":"data","resp":["result","sessionId","anonymousUserId","model","status"]};

export default {
  name: "school-hub",
  aliases: ["schoolhub"],
  description: "School Hub (API ai)",
  example: "school-hub <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
