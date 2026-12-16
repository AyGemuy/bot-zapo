// @generated wudysoft-api — /api/ai/segmind
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/segmind",
  name: "segmind",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Segmind",
  kind: "text",
  resp: ["status", "message", "data", "models"]
};

export default {
  name: "segmind",
  aliases: [],
  description: "Segmind (API ai)",
  example: "segmind",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
