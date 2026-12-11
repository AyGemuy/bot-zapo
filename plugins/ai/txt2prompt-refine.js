// @generated wudysoft-api — /api/ai/txt2prompt/refine
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2prompt/refine",
  name: "txt2prompt-refine",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2prompt Refine",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "txt2prompt-refine",
  aliases: ["txt2promptrefine"],
  description: "Txt2prompt Refine (API ai)",
  example: "txt2prompt-refine <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
