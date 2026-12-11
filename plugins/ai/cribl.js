// @generated wudysoft-api — /api/ai/cribl
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cribl",
  name: "cribl",
  params: ["prompt", "messages", "apiKey", "type"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Cribl",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "cribl",
  aliases: [],
  description: "Cribl (API ai)",
  example: "cribl <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
