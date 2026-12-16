// @generated wudysoft-api — /api/ai/txt2img/gen
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/gen",
  name: "txt2img-gen",
  versions: [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26,
    27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
    51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74,
    75, 76
  ],
  params: ["prompt", "style", "model", "action"],
  required: [],
  actions: ["create", "status", "list", "chat", "image"],
  primary: "prompt",
  image: null,
  title: "Txt2img Gen",
  kind: "image",
  resp: [
    "success",
    "data",
    "remaining",
    "error",
    "status",
    "generation_info",
    "details",
    "message",
    "imageUrl",
    "result",
    "generatedImageUrl",
    "thumbnailUrl"
  ]
};

export default {
  name: "txt2img-gen",
  aliases: ["txt2imggen"],
  description: "Txt2img Gen (API ai) · 76 versi",
  example: "txt2img-gen <prompt> --v 76",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
