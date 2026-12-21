// @generated wudysoft-api — /api/ai/surf-sense
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/surf-sense","name":"surf-sense","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Surf Sense","kind":"data","resp":["status","result","chunks","state","messages"]};

export default {
  name: "surf-sense",
  aliases: ["surfsense"],
  description: "Surf Sense (API ai)",
  example: "surf-sense <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
