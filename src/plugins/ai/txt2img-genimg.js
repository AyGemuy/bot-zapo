// @generated wudysoft-api — /api/ai/txt2img/genimg
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/genimg",
  name: "txt2img-genimg",
  params: ["prompt", "aspect_ratio", "ver"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Genimg",
  kind: "image",
  resp: ["imageUrl"]
};

export default {
  name: "txt2img-genimg",
  aliases: ["txt2imggenimg"],
  description: "Txt2img Genimg (API ai)",
  example: "txt2img-genimg <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
