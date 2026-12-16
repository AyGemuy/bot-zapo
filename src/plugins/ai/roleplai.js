// @generated wudysoft-api — /api/ai/roleplai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/roleplai",
  name: "roleplai",
  params: ["prompt", "uid"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Roleplai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "roleplai",
  aliases: [],
  description: "Roleplai (API ai)",
  example: "roleplai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
