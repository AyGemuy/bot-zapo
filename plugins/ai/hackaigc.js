// @generated wudysoft-api — /api/ai/hackaigc
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hackaigc",
  name: "hackaigc",
  params: ["prompt", "mode"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Hackaigc",
  kind: "data",
  resp: ["status", "result", "state", "buffer", "contentType", "error"]
};

export default {
  name: "hackaigc",
  aliases: [],
  description: "Hackaigc (API ai)",
  example: "hackaigc <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
