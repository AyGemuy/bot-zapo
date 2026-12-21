// @generated wudysoft-api — /api/ai/unlimited
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/unlimited","name":"unlimited","params":["model","action","prompt","system","assistant","word","list"],"required":[],"primary":"prompt","image":null,"title":"Unlimited","kind":"data","resp":["result"]};

export default {
  name: "unlimited",
  aliases: [],
  description: "Unlimited (API ai)",
  example: "unlimited <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
