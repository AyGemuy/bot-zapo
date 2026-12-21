// @generated wudysoft-api — /api/ai/bored-humans
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bored-humans","name":"bored-humans","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Bored Humans","kind":"data","resp":["result"]};

export default {
  name: "bored-humans",
  aliases: ["boredhumans"],
  description: "Bored Humans (API ai)",
  example: "bored-humans",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
