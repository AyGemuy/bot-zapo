// @generated wudysoft-api — /api/ai/airforce
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/airforce",
  name: "airforce",
  params: [
    "action",
    "prompt",
    "model",
    "text",
    "voice",
    "size",
    "seed",
    "system",
    "messages",
    "apiKey"
  ],
  required: [],
  actions: ["chat", "imagine", "imaginev2", "audio"],
  primary: "prompt",
  image: null,
  title: "Airforce",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "airforce",
  aliases: [],
  description: "Airforce (API ai)",
  example: "airforce <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
