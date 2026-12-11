// @generated wudysoft-api — /api/ai/gemini/veo3-prompt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gemini/veo3-prompt",
  name: "gemini-veo3-prompt",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Gemini Veo3 Prompt",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "gemini-veo3-prompt",
  aliases: ["geminiveo3prompt"],
  description: "Gemini Veo3 Prompt (API ai)",
  example: "gemini-veo3-prompt",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
