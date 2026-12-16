// @generated wudysoft-api — /api/ai/mistral
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mistral",
  name: "mistral",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mistral",
  kind: "data",
  resp: ["status", "result", "chat_id", "state", "chunks"]
};

export default {
  name: "mistral",
  aliases: [],
  description: "Mistral (API ai)",
  example: "mistral <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
