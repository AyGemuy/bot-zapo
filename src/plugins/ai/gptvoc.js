// @generated wudysoft-api — /api/gpt/gptvoc
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"gpt/gptvoc","name":"gptvoc","params":["prompt","text"],"required":["text"],"primary":"text","image":null,"title":"Gptvoc","kind":"data","resp":["result"]};

export default {
  name: "gptvoc",
  aliases: [],
  description: "Gptvoc (API gpt)",
  example: "gptvoc <text>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
