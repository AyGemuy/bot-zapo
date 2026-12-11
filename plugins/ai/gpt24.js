// @generated wudysoft-api — /api/gpt/gpt24
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/gpt24",
  name: "gpt24",
  params: ["action", "prompt", "question", "imageUrl", "model"],
  required: ["action", "prompt", "question"],
  primary: "prompt",
  image: "imageUrl",
  title: "Gpt24",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gpt24",
  aliases: [],
  description: "Gpt24 (API gpt)",
  example: "gpt24 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
