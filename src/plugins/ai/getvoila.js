// @generated wudysoft-api — /api/ai/get-voila
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/get-voila","name":"getvoila","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Get Voila","kind":"data","resp":["result"]};

export default {
  name: "getvoila",
  aliases: ["get-voila"],
  description: "Get Voila (API ai)",
  example: "getvoila <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
