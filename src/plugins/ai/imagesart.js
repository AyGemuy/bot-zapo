// @generated wudysoft-api — /api/ai/imagesart
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagesart",
  name: "imagesart",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Imagesart",
  kind: "data",
  resp: ["status", "result", "token"]
};

export default {
  name: "imagesart",
  aliases: [],
  description: "Imagesart (API ai)",
  example: "imagesart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
