// @generated wudysoft-api — /api/ai/img2prompt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/img2prompt",
  name: "img2prompt",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  params: ["url", "prompt", "imageUrl", "model", "language", "resize"],
  required: [],
  primary: "prompt",
  image: "imageUrl",
  title: "Img2prompt",
  kind: "text",
  resp: ["success", "error", "errorDetails", "result", "description", "rawParsedObjects"]
};

export default {
  name: "img2prompt",
  aliases: [],
  description: "Img2prompt (API ai) · 11 versi",
  example: "img2prompt <prompt> --v 11",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
