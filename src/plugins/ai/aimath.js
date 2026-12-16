// @generated wudysoft-api — /api/ai/aimath
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aimath",
  name: "aimath",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aimath",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "aimath",
  aliases: [],
  description: "Aimath (API ai)",
  example: "aimath <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
