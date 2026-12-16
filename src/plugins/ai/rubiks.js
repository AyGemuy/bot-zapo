// @generated wudysoft-api — /api/ai/rubiks
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/rubiks",
  name: "rubiks",
  params: ["prompt", "model"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Rubiks",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "rubiks",
  aliases: [],
  description: "Rubiks (API ai)",
  example: "rubiks <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
