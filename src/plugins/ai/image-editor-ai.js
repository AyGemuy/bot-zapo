// @generated wudysoft-api — /api/ai/image-editor-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/image-editor-ai",
  name: "image-editor-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Image Editor Ai",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "image-editor-ai",
  aliases: ["imageeditorai"],
  description: "Image Editor Ai (API ai)",
  example: "image-editor-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
