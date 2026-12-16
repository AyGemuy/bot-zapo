// @generated wudysoft-api — /api/ai/aiperson
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiperson",
  name: "aiperson",
  params: ["system", "assistant", "prompt", "id"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Aiperson",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "aiperson",
  aliases: [],
  description: "Aiperson (API ai)",
  example: "aiperson <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
