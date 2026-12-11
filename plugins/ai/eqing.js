// @generated wudysoft-api — /api/ai/eqing
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/eqing",
  name: "eqing",
  params: [
    "model",
    "temp",
    "top",
    "presence",
    "frequency",
    "token",
    "captcha",
    "prompt",
    "stream",
    "system",
    "id"
  ],
  required: [],
  primary: "prompt",
  image: null,
  title: "Eqing",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "eqing",
  aliases: [],
  description: "Eqing (API ai)",
  example: "eqing <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
