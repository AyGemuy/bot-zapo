// @generated wudysoft-api — /api/ai/deep-arena
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-arena","name":"deep-arena","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Arena","kind":"data","resp":["status","result","reasoning","chunks","state"]};

export default {
  name: "deep-arena",
  aliases: [],
  description: "Deep Arena (API ai)",
  example: "deep-arena <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
