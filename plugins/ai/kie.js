// @generated wudysoft-api — /api/ai/kie
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/kie",
  name: "kie",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kie",
  kind: "text",
  resp: ["status", "message", "data", "models"]
};

export default {
  name: "kie",
  aliases: [],
  description: "Kie (API ai)",
  example: "kie",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
