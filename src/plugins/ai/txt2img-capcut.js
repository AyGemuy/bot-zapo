// @generated wudysoft-api — /api/ai/txt2img/capcut
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/capcut",
  name: "txt2img-capcut",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Capcut",
  kind: "data",
  resp: ["status", "result", "error"]
};

export default {
  name: "txt2img-capcut",
  aliases: ["txt2imgcapcut"],
  description: "Txt2img Capcut (API ai)",
  example: "txt2img-capcut <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
