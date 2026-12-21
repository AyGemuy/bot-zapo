// @generated wudysoft-api — /api/ai/surf-sense
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/surf-sense","name":"surfsense","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Surf Sense","kind":"data","resp":["status","result","chunks","state","messages"]};

export default {
  name: "surfsense",
  aliases: ["surf-sense"],
  description: "Surf Sense (API ai)",
  example: "surfsense <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
