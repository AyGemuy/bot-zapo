// @generated wudysoft-api — /api/ai/flowith
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/flowith",
  name: "flowith",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Flowith",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "flowith",
  aliases: [],
  description: "Flowith (API ai)",
  example: "flowith <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
