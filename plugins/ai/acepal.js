// @generated wudysoft-api — /api/ai/acepal
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/acepal",
  name: "acepal",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Acepal",
  kind: "data",
  resp: ["result", "sessionId", "usage", "reason"]
};

export default {
  name: "acepal",
  aliases: [],
  description: "Acepal (API ai)",
  example: "acepal <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
