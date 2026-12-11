// @generated wudysoft-api — /api/ai/ai-hat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-hat",
  name: "ai-hat",
  params: ["question"],
  required: ["question"],
  primary: "question",
  image: null,
  title: "Ai Hat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "ai-hat",
  aliases: ["aihat"],
  description: "Ai Hat (API ai)",
  example: "ai-hat <question>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
