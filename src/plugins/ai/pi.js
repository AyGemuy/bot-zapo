// @generated wudysoft-api — /api/ai/pi
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pi","name":"pi","params":["prompt","conversation","text"],"required":["text"],"primary":"text","image":null,"title":"Pi","kind":"data","resp":["result"]};

export default {
  name: "pi",
  aliases: [],
  description: "Pi (API ai)",
  example: "pi <text>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
