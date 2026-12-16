// @generated wudysoft-api — /api/ai/txt2img/hypic
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/hypic",
  name: "txt2img-hypic",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Hypic",
  kind: "data",
  resp: ["url"]
};

export default {
  name: "txt2img-hypic",
  aliases: ["txt2imghypic"],
  description: "Txt2img Hypic (API ai)",
  example: "txt2img-hypic <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
