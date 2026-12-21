// @generated wudysoft-api — /api/ai/poly-buzz
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/poly-buzz","name":"poly-buzz","params":["action","prompt"],"required":[],"primary":"prompt","image":null,"title":"Poly Buzz","kind":"data","resp":["success","result"]};

export default {
  name: "poly-buzz",
  aliases: ["polybuzz"],
  description: "Poly Buzz (API ai)",
  example: "poly-buzz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
