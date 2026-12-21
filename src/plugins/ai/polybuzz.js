// @generated wudysoft-api — /api/ai/poly-buzz
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/poly-buzz","name":"polybuzz","params":["action","prompt","query","speechText"],"required":[],"actions":["search","chat"],"primary":"prompt","image":null,"title":"Poly Buzz","kind":"data","resp":["success","result"]};

export default {
  name: "polybuzz",
  aliases: ["poly-buzz"],
  description: "Poly Buzz (API ai)",
  example: "polybuzz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
