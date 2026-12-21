// @generated wudysoft-api — /api/ai/get-voila
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/get-voila","name":"get-voila","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Get Voila","kind":"data","resp":["result"]};

export default {
  name: "get-voila",
  aliases: ["getvoila"],
  description: "Get Voila (API ai)",
  example: "get-voila <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
