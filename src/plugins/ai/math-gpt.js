// @generated wudysoft-api — /api/ai/math-gpt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/math-gpt","name":"math-gpt","versions":[1,2],"v":{"1":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["status","result","metadata","msg"]},"2":{"params":["action","prompt"],"required":["action","prompt"],"kind":"data","resp":["result"]}},"params":["action","prompt"],"required":["action","prompt"],"primary":"prompt","image":null,"title":"Math Gpt","kind":"data","resp":["result"]};

export default {
  name: "math-gpt",
  aliases: ["mathgpt"],
  description: "Math Gpt (API ai) · 2 versi",
  example: "math-gpt <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
