// @generated wudysoft-api — /api/ai/scira
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/scira","name":"scira","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Scira","kind":"data","resp":["result"]};

export default {
  name: "scira",
  aliases: [],
  description: "Scira (API ai)",
  example: "scira <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
