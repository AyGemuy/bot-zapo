// @generated wudysoft-api — /api/ai/deep-infra
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-infra","name":"deep-infra","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Infra","kind":"data","resp":["result","error","availableModels","array_stream","details"]};

export default {
  name: "deep-infra",
  aliases: ["deepinfra"],
  description: "Deep Infra (API ai)",
  example: "deep-infra <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
