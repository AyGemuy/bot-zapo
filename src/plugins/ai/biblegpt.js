// @generated wudysoft-api — /api/ai/biblegpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/biblegpt",
  name: "biblegpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Biblegpt",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "biblegpt",
  aliases: [],
  description: "Biblegpt (API ai)",
  example: "biblegpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
