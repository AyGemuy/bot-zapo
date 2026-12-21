// @generated wudysoft-api — /api/ai/open-journey
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/open-journey","name":"openjourney","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Open Journey","kind":"image"};

export default {
  name: "openjourney",
  aliases: ["open-journey"],
  description: "Open Journey (API ai)",
  example: "openjourney <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
