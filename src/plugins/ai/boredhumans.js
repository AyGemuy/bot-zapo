// @generated wudysoft-api — /api/ai/bored-humans
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bored-humans","name":"boredhumans","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Bored Humans","kind":"data","resp":["result"]};

export default {
  name: "boredhumans",
  aliases: ["bored-humans"],
  description: "Bored Humans (API ai)",
  example: "boredhumans",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
