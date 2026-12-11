// @generated wudysoft-api — /api/ai/pixwith
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixwith",
  name: "pixwith",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Pixwith",
  kind: "data",
  resp: ["success", "model_name", "model_id", "urls", "credits_left", "error"]
};

export default {
  name: "pixwith",
  aliases: [],
  description: "Pixwith (API ai)",
  example: "pixwith <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
