// @generated wudysoft-api — /api/ai/ooai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ooai","name":"ooai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ooai","kind":"data","resp":["result"]};

export default {
  name: "ooai",
  aliases: [],
  description: "Ooai (API ai)",
  example: "ooai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
