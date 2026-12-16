// @generated wudysoft-api — /api/ai/txt2img/artimator
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/artimator",
  name: "txt2img-artimator",
  params: ["action"],
  required: [],
  actions: ["create", "style"],
  primary: null,
  image: null,
  title: "Txt2img Artimator",
  kind: "data",
  resp: ["url", "styles"]
};

export default {
  name: "txt2img-artimator",
  aliases: ["txt2imgartimator"],
  description: "Txt2img Artimator (API ai)",
  example: "txt2img-artimator",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
