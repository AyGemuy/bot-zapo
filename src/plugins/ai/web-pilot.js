// @generated wudysoft-api — /api/ai/web-pilot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/web-pilot","name":"web-pilot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Web Pilot","kind":"data","resp":["result"]};

export default {
  name: "web-pilot",
  aliases: ["webpilot"],
  description: "Web Pilot (API ai)",
  example: "web-pilot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
