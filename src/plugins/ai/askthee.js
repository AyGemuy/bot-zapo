// @generated wudysoft-api — /api/ai/askthee
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/askthee",
  name: "askthee",
  params: ["prompt", "type"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Askthee",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "askthee",
  aliases: [],
  description: "Askthee (API ai)",
  example: "askthee <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
