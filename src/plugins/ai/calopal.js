// @generated wudysoft-api — /api/ai/calopal
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/calopal",
  name: "calopal",
  params: ["prompt", "assistant"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Calopal",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "calopal",
  aliases: [],
  description: "Calopal (API ai)",
  example: "calopal <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
