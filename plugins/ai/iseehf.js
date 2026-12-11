// @generated wudysoft-api — /api/ai/iseehf
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/iseehf",
  name: "iseehf",
  params: [
    "action",
    "prompt",
    "model",
    "temperature",
    "top_p",
    "max_tokens",
    "use_cache",
    "stream"
  ],
  required: [],
  primary: "prompt",
  image: null,
  title: "Iseehf",
  kind: "data",
  resp: ["result", "models"]
};

export default {
  name: "iseehf",
  aliases: [],
  description: "Iseehf (API ai)",
  example: "iseehf <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
