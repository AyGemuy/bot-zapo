// @generated wudysoft-api — /api/ai/myanima
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/myanima",
  name: "myanima",
  params: ["prompt", "uid"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Myanima",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "myanima",
  aliases: [],
  description: "Myanima (API ai)",
  example: "myanima <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
