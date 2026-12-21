// @generated wudysoft-api — /api/ai/photo-ready
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-ready","name":"photo-ready","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Photo Ready","kind":"data","resp":["result","status","model","id","provider","created","usage","timestamp"]};

export default {
  name: "photo-ready",
  aliases: ["photoready"],
  description: "Photo Ready (API ai)",
  example: "photo-ready <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
