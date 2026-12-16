// @generated wudysoft-api — /api/ai/allyfy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/allyfy",
  name: "allyfy",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Allyfy",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "allyfy",
  aliases: [],
  description: "Allyfy (API ai)",
  example: "allyfy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
